/**
 * 支付前检查 Hook
 * 单一职责：提供支付前的余额和授权检查功能
 * 
 * 支持可选检查 USDT 或 GBC 或两者都检查
 * 自动检查余额是否足够、授权额度是否足够
 * 如果需要，可以自动申请授权
 */
import { useCallback } from 'react'
import { usePublicClient } from 'wagmi'
import { parseUnits, maxUint256 } from 'viem'
import { useWalletInfo } from './useWalletInfo'
import { useRedEnvelope } from './useRedEnvelope'
import { useStaking } from './useStaking'
import { CONTRACT_ADDRESSES } from '@/utils/contracts'
import { isUserCancelledTransaction, getTransactionErrorMessage } from '@/utils'

/**
 * 支付检查选项
 */
export interface PaymentCheckOptions {
  /**
   * 是否检查 USDT 余额和授权
   */
  checkUSDT?: boolean
  /**
   * 是否检查 GBC 余额和授权
   */
  checkGBC?: boolean
  /**
   * USDT 需要的金额（字符串，如 "100"）
   */
  usdtAmount?: string
  /**
   * GBC 需要的金额（字符串，如 "1000"）
   */
  gbcAmount?: string
  /**
   * USDT 授权目标合约地址（默认：红包合约）
   */
  usdtSpender?: `0x${string}`
  /**
   * GBC 授权目标合约地址（默认：红包合约）
   */
  gbcSpender?: `0x${string}`
  /**
   * 是否自动申请授权（如果授权不足）
   */
  autoApprove?: boolean
  /**
   * 是否等待授权交易确认（仅在 autoApprove 为 true 时有效）
   */
  waitForApproval?: boolean
}

/**
 * 支付检查结果
 */
export interface PaymentCheckResult {
  /**
   * 检查是否通过
   */
  success: boolean
  /**
   * 错误消息（如果检查失败）
   */
  error?: string
  /**
   * 余额信息
   */
  balances: {
    usdt: {
      balance: bigint
      balanceFormatted: string
      required: bigint
      requiredFormatted: string
      sufficient: boolean
    }
    gbc: {
      balance: bigint
      balanceFormatted: string
      required: bigint
      requiredFormatted: string
      sufficient: boolean
    }
  }
  /**
   * 授权信息
   */
  allowances: {
    usdt: {
      allowance: bigint
      required: bigint
      sufficient: boolean
      approved: boolean // 是否已申请授权
    }
    gbc: {
      allowance: bigint
      required: bigint
      sufficient: boolean
      approved: boolean // 是否已申请授权
    }
  }
}

/**
 * 支付前检查 Hook
 */
export const usePaymentCheck = () => {
  const { getWalletInfo, checkAllowances } = useWalletInfo()
  const { approveUSDT, approveGBC } = useRedEnvelope()
  const { approveGBC: approveGBCForStaking } = useStaking()
  const publicClient = usePublicClient()

  /**
   * 执行支付前检查
   * @param options 检查选项
   * @returns 检查结果
   */
  const checkPayment = useCallback(
    async (options: PaymentCheckOptions): Promise<PaymentCheckResult> => {
      const {
        checkUSDT = false,
        checkGBC = false,
        usdtAmount,
        gbcAmount,
        usdtSpender = options.usdtSpender,
        gbcSpender = options.gbcSpender,
        autoApprove = false,
        waitForApproval = true,
      } = options

      // 如果没有需要检查的项，直接返回成功
      if (!checkUSDT && !checkGBC) {
        return {
          success: true,
          balances: {
            usdt: {
              balance: 0n,
              balanceFormatted: '0.00',
              required: 0n,
              requiredFormatted: '0.00',
              sufficient: true,
            },
            gbc: {
              balance: 0n,
              balanceFormatted: '0.00',
              required: 0n,
              requiredFormatted: '0.00',
              sufficient: true,
            },
          },
          allowances: {
            usdt: {
              allowance: 0n,
              required: 0n,
              sufficient: true,
              approved: false,
            },
            gbc: {
              allowance: 0n,
              required: 0n,
              sufficient: true,
              approved: false,
            },
          },
        }
      }

      try {
        // 1. 获取钱包信息和授权信息
        const walletInfo = await getWalletInfo()
        const allowances = await checkAllowances()
        // 2. 解析需要的金额
        const usdtRequired = checkUSDT && usdtAmount ? parseUnits(usdtAmount, 18) : 0n
        const gbcRequired = checkGBC && gbcAmount ? parseUnits(gbcAmount, 18) : 0n
        // 3. 检查余额
        const usdtBalanceSufficient = !checkUSDT || walletInfo.usdtBalance >= usdtRequired
        const gbcBalanceSufficient = !checkGBC || walletInfo.gbcBalance >= gbcRequired

        // 4. 检查授权额度
        // 根据 spender 地址选择对应的授权额度
        let usdtAllowance = 0n
        let gbcAllowance = 0n
        if (checkUSDT && usdtSpender === CONTRACT_ADDRESSES.RED_ENVELOPE) {
          usdtAllowance = allowances.usdtForRedEnvelope

        }
        if (checkGBC) {
          if (gbcSpender === CONTRACT_ADDRESSES.RED_ENVELOPE) {
            gbcAllowance = allowances.gbcForRedEnvelope
          } else if (gbcSpender === CONTRACT_ADDRESSES.STAKING) {
            gbcAllowance = allowances.gbcForStaking
          }
        }

        // 判断授权是否足够
        // 对于无限授权，如果 allowance >= required 就足够，不需要再次授权
        // 为了更明确地判断无限授权，如果 allowance >= maxUint256 / 2n，认为已经是无限授权
        const isUnlimitedUSDT = usdtAllowance >= maxUint256 / 2n
        const isUnlimitedGBC = gbcAllowance >= maxUint256 / 2n

        const usdtAllowanceSufficient = !checkUSDT || usdtAllowance >= usdtRequired || isUnlimitedUSDT
        const gbcAllowanceSufficient = !checkGBC || gbcAllowance >= gbcRequired || isUnlimitedGBC

        // 5. 如果余额不足，返回错误
        if (!usdtBalanceSufficient) {
          return {
            success: false,
            error: `USDT 余额不足，当前余额: ${walletInfo.usdtBalanceFormatted} USDT，需要: ${usdtAmount} USDT`,
            balances: {
              usdt: {
                balance: walletInfo.usdtBalance,
                balanceFormatted: walletInfo.usdtBalanceFormatted,
                required: usdtRequired,
                requiredFormatted: usdtAmount || '0.00',
                sufficient: false,
              },
              gbc: {
                balance: walletInfo.gbcBalance,
                balanceFormatted: walletInfo.gbcBalanceFormatted,
                required: gbcRequired,
                requiredFormatted: gbcAmount || '0.00',
                sufficient: gbcBalanceSufficient,
              },
            },
            allowances: {
              usdt: {
                allowance: usdtAllowance,
                required: usdtRequired,
                sufficient: usdtAllowanceSufficient,
                approved: false,
              },
              gbc: {
                allowance: gbcAllowance,
                required: gbcRequired,
                sufficient: gbcAllowanceSufficient,
                approved: false,
              },
            },
          }
        }

        if (!gbcBalanceSufficient) {
          return {
            success: false,
            error: `GBC 余额不足，当前余额: ${walletInfo.gbcBalanceFormatted} GBC，需要: ${gbcAmount} GBC`,
            balances: {
              usdt: {
                balance: walletInfo.usdtBalance,
                balanceFormatted: walletInfo.usdtBalanceFormatted,
                required: usdtRequired,
                requiredFormatted: usdtAmount || '0.00',
                sufficient: usdtBalanceSufficient,
              },
              gbc: {
                balance: walletInfo.gbcBalance,
                balanceFormatted: walletInfo.gbcBalanceFormatted,
                required: gbcRequired,
                requiredFormatted: gbcAmount || '0.00',
                sufficient: false,
              },
            },
            allowances: {
              usdt: {
                allowance: usdtAllowance,
                required: usdtRequired,
                sufficient: usdtAllowanceSufficient,
                approved: false,
              },
              gbc: {
                allowance: gbcAllowance,
                required: gbcRequired,
                sufficient: gbcAllowanceSufficient,
                approved: false,
              },
            },
          }
        }

        // 6. 如果授权不足且需要自动授权，执行授权
        let usdtApproved = false
        let gbcApproved = false

        if (autoApprove) {
          // 授权 USDT（无限授权）
          // 注意：授权前已经检查了授权额度（第199-200行），如果授权足够则不会执行授权
          //20251230去掉了红包合约的判断条件，不知道这里逻辑有什么意义
          if (checkUSDT && !usdtAllowanceSufficient) {
          // if (checkUSDT && !usdtAllowanceSufficient && usdtSpender === CONTRACT_ADDRESSES.RED_ENVELOPE) {
            try {
              const hash = await approveUSDT() // 不传参数，使用无限授权（maxUint256）
              // 如果设置了 waitForApproval，等待链上确认
              if (waitForApproval && publicClient && hash) {
                await publicClient.waitForTransactionReceipt({ hash })
              }
              usdtApproved = true
            } catch (error) {
              if (isUserCancelledTransaction(error)) {
                return {
                  success: false,
                  error: '已取消 USDT 授权',
                  balances: {
                    usdt: {
                      balance: walletInfo.usdtBalance,
                      balanceFormatted: walletInfo.usdtBalanceFormatted,
                      required: usdtRequired,
                      requiredFormatted: usdtAmount || '0.00',
                      sufficient: usdtBalanceSufficient,
                    },
                    gbc: {
                      balance: walletInfo.gbcBalance,
                      balanceFormatted: walletInfo.gbcBalanceFormatted,
                      required: gbcRequired,
                      requiredFormatted: gbcAmount || '0.00',
                      sufficient: gbcBalanceSufficient,
                    },
                  },
                  allowances: {
                    usdt: {
                      allowance: usdtAllowance,
                      required: usdtRequired,
                      sufficient: false,
                      approved: false,
                    },
                    gbc: {
                      allowance: gbcAllowance,
                      required: gbcRequired,
                      sufficient: gbcAllowanceSufficient,
                      approved: false,
                    },
                  },
                }
              }
              throw new Error(`USDT 授权失败: ${getTransactionErrorMessage(error, '授权失败')}`)
            }
          }

          // 授权 GBC（无限授权）
          // 注意：授权前已经检查了授权额度（第199-200行），如果授权足够则不会执行授权
          if (checkGBC && !gbcAllowanceSufficient) {
            try {
              // 调用授权，writeContract 会等待用户确认后才返回 hash
              // 使用无限授权（maxUint256），无需传入金额参数
              let hash: `0x${string}` | undefined
              if (gbcSpender === CONTRACT_ADDRESSES.RED_ENVELOPE) {
                hash = await approveGBC() // 无限授权
              } else if (gbcSpender === CONTRACT_ADDRESSES.STAKING) {
                hash = await approveGBCForStaking() // 无限授权
              }

              // 如果设置了 waitForApproval，等待链上确认
              if (waitForApproval && publicClient && hash) {
                await publicClient.waitForTransactionReceipt({ hash })
              }
              gbcApproved = true
            } catch (error) {
              if (isUserCancelledTransaction(error)) {
                return {
                  success: false,
                  error: '已取消 GBC 授权',
                  balances: {
                    usdt: {
                      balance: walletInfo.usdtBalance,
                      balanceFormatted: walletInfo.usdtBalanceFormatted,
                      required: usdtRequired,
                      requiredFormatted: usdtAmount || '0.00',
                      sufficient: usdtBalanceSufficient,
                    },
                    gbc: {
                      balance: walletInfo.gbcBalance,
                      balanceFormatted: walletInfo.gbcBalanceFormatted,
                      required: gbcRequired,
                      requiredFormatted: gbcAmount || '0.00',
                      sufficient: gbcBalanceSufficient,
                    },
                  },
                  allowances: {
                    usdt: {
                      allowance: usdtAllowance,
                      required: usdtRequired,
                      sufficient: usdtAllowanceSufficient,
                      approved: usdtApproved,
                    },
                    gbc: {
                      allowance: gbcAllowance,
                      required: gbcRequired,
                      sufficient: false,
                      approved: false,
                    },
                  },
                }
              }
              throw new Error(`GBC 授权失败: ${getTransactionErrorMessage(error, '授权失败')}`)
            }
          }
        } else {
          // 如果不自动授权，但授权不足，返回错误
          if (!usdtAllowanceSufficient) {
            return {
              success: false,
              error: `USDT 授权不足，需要授权至少 ${usdtAmount} USDT`,
              balances: {
                usdt: {
                  balance: walletInfo.usdtBalance,
                  balanceFormatted: walletInfo.usdtBalanceFormatted,
                  required: usdtRequired,
                  requiredFormatted: usdtAmount || '0.00',
                  sufficient: usdtBalanceSufficient,
                },
                gbc: {
                  balance: walletInfo.gbcBalance,
                  balanceFormatted: walletInfo.gbcBalanceFormatted,
                  required: gbcRequired,
                  requiredFormatted: gbcAmount || '0.00',
                  sufficient: gbcBalanceSufficient,
                },
              },
              allowances: {
                usdt: {
                  allowance: usdtAllowance,
                  required: usdtRequired,
                  sufficient: false,
                  approved: false,
                },
                gbc: {
                  allowance: gbcAllowance,
                  required: gbcRequired,
                  sufficient: gbcAllowanceSufficient,
                  approved: false,
                },
              },
            }
          }

          if (!gbcAllowanceSufficient) {
            return {
              success: false,
              error: `GBC 授权不足，需要授权至少 ${gbcAmount} GBC`,
              balances: {
                usdt: {
                  balance: walletInfo.usdtBalance,
                  balanceFormatted: walletInfo.usdtBalanceFormatted,
                  required: usdtRequired,
                  requiredFormatted: usdtAmount || '0.00',
                  sufficient: usdtBalanceSufficient,
                },
                gbc: {
                  balance: walletInfo.gbcBalance,
                  balanceFormatted: walletInfo.gbcBalanceFormatted,
                  required: gbcRequired,
                  requiredFormatted: gbcAmount || '0.00',
                  sufficient: gbcBalanceSufficient,
                },
              },
              allowances: {
                usdt: {
                  allowance: usdtAllowance,
                  required: usdtRequired,
                  sufficient: usdtAllowanceSufficient,
                  approved: false,
                },
                gbc: {
                  allowance: gbcAllowance,
                  required: gbcRequired,
                  sufficient: false,
                  approved: false,
                },
              },
            }
          }
        }

        // 7. 所有检查通过
        return {
          success: true,
          balances: {
            usdt: {
              balance: walletInfo.usdtBalance,
              balanceFormatted: walletInfo.usdtBalanceFormatted,
              required: usdtRequired,
              requiredFormatted: usdtAmount || '0.00',
              sufficient: usdtBalanceSufficient,
            },
            gbc: {
              balance: walletInfo.gbcBalance,
              balanceFormatted: walletInfo.gbcBalanceFormatted,
              required: gbcRequired,
              requiredFormatted: gbcAmount || '0.00',
              sufficient: gbcBalanceSufficient,
            },
          },
          allowances: {
            usdt: {
              allowance: usdtAllowance,
              required: usdtRequired,
              sufficient: usdtAllowanceSufficient || usdtApproved,
              approved: usdtApproved,
            },
            gbc: {
              allowance: gbcAllowance,
              required: gbcRequired,
              sufficient: gbcAllowanceSufficient || gbcApproved,
              approved: gbcApproved,
            },
          },
        }
      } catch (error) {
        console.error('支付检查失败:', error)
        return {
          success: false,
          error: getTransactionErrorMessage(error, '支付检查失败，请重试'),
          balances: {
            usdt: {
              balance: 0n,
              balanceFormatted: '0.00',
              required: 0n,
              requiredFormatted: '0.00',
              sufficient: false,
            },
            gbc: {
              balance: 0n,
              balanceFormatted: '0.00',
              required: 0n,
              requiredFormatted: '0.00',
              sufficient: false,
            },
          },
          allowances: {
            usdt: {
              allowance: 0n,
              required: 0n,
              sufficient: false,
              approved: false,
            },
            gbc: {
              allowance: 0n,
              required: 0n,
              sufficient: false,
              approved: false,
            },
          },
        }
      }
    },
    [getWalletInfo, checkAllowances, approveUSDT, approveGBC, approveGBCForStaking, publicClient]
  )

  return {
    checkPayment,
  }
}

