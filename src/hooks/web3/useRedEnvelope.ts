/**
 * 红包合约 Hook
 * 单一职责：提供红包合约的调用功能
 * 
 * 使用 wagmi 的 useWriteContract 和 usePublicClient
 * 同步方式调用合约（使用 writeContract 和 readContract 方法）
 */
import { useWriteContract, useWaitForTransactionReceipt, usePublicClient, useWalletClient } from 'wagmi'
import { useAccount } from 'wagmi'
import { parseUnits, maxUint256 } from 'viem'
import { CONTRACT_ADDRESSES, RED_ENVELOPE_ABI, ERC20_ABI } from '@/utils/contracts'

/**
 * 红包合约 Hook
 * 提供发送红包、领取红包等功能
 */
export const useRedEnvelope = () => {
  const { address } = useAccount()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  // 写入合约 hook（用于发送交易）
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset: resetWrite,
  } = useWriteContract()

  // 等待交易确认
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    error: receiptError,
  } = useWaitForTransactionReceipt({
    hash,
  })

  /**
   * 授权 USDT（使用同步方式，等待用户确认后才返回）
   * @param amount 授权金额，如果不传或传入 undefined 则使用最大授权（无限制）
   */
  const approveUSDT = async (amount?: bigint) => {
    if (!address) throw new Error('请先连接钱包')
    if (!walletClient) throw new Error('钱包客户端未初始化')

    // 使用 walletClient.writeContract 同步方式，会等待用户确认后才返回 hash
    // 如果不传 amount 或为 undefined，则使用最大授权（无限制）
    const approveAmount = amount ?? maxUint256
    return walletClient.writeContract({
      address: CONTRACT_ADDRESSES.USDT,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [CONTRACT_ADDRESSES.RED_ENVELOPE, approveAmount],
    })
  }

  /**
   * 授权 GBC（最大授权，使用同步方式，等待用户确认后才返回）
   */
  const approveGBC = async () => {
    if (!address) throw new Error('请先连接钱包')
    if (!walletClient) throw new Error('钱包客户端未初始化')

    // 使用 walletClient.writeContract 同步方式，会等待用户确认后才返回 hash
    return walletClient.writeContract({
      address: CONTRACT_ADDRESSES.GBC,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [CONTRACT_ADDRESSES.RED_ENVELOPE, maxUint256],
    })
  }

  /**
   * 发送积分红包
   * @param recipient 接收者地址
   * @param concessionBps 让利比例（基点，如 2000 表示 20%）
   * @param usdtAmount USDT 金额（字符串，如 "20"）
   */
  const sendPowerEnvelope = async (
    recipient: `0x${string}`,
    concessionBps: number,
    usdtAmount: string
  ) => {
    if (!address) throw new Error('请先连接钱包')
    const amount = parseUnits(usdtAmount, 18)

    // 检查授权额度是否足够（需要 USDT 和 GBC 授权）
    const { usdtSufficient, gbcSufficient } = await checkAllowance(amount)

    // 如果授权不足，执行授权并等待确认
    if (!usdtSufficient || !gbcSufficient) {
      let usdtHash: `0x${string}` | undefined
      let gbcHash: `0x${string}` | undefined

      // 授权 USDT（无限授权）
      if (!usdtSufficient) {
        usdtHash = await approveUSDT()
      }

      // 授权 GBC（无限授权）
      if (!gbcSufficient) {
        gbcHash = await approveGBC()
      }

      // 等待授权交易确认上链
      if (publicClient) {
        if (usdtHash) {
          await publicClient.waitForTransactionReceipt({ hash: usdtHash })
        }
        if (gbcHash) {
          await publicClient.waitForTransactionReceipt({ hash: gbcHash })
        }
      }
    }

    // 发送积分红包
    return writeContract({
      address: CONTRACT_ADDRESSES.RED_ENVELOPE,
      abi: RED_ENVELOPE_ABI,
      functionName: 'sendPowerEnvelope',
      args: [recipient, concessionBps, amount],
    })
  }

  /**
   * 检查授权额度是否足够（包括无限授权判断）
   * @param requiredUSDT 需要的 USDT 金额（可选）
   * @param requiredGBC 需要的 GBC 金额（可选）
   */
  const checkAllowance = async (requiredUSDT?: bigint, requiredGBC?: bigint): Promise<{
    usdtSufficient: boolean
    gbcSufficient: boolean
  }> => {
    if (!address) throw new Error('请先连接钱包')
    if (!publicClient) throw new Error('PublicClient 未初始化')

    // 读取当前地址对红包合约的 USDT 授权额度
    const usdtAllowance = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.USDT,
      abi: ERC20_ABI,
      functionName: 'allowance',
      args: [address, CONTRACT_ADDRESSES.RED_ENVELOPE],
    })

    // 读取当前地址对红包合约的 GBC 授权额度
    const gbcAllowance = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.GBC,
      abi: ERC20_ABI,
      functionName: 'allowance',
      args: [address, CONTRACT_ADDRESSES.RED_ENVELOPE],
    })

    // 判断是否足够：如果 allowance >= required 或者 allowance >= maxUint256 / 2n（无限授权）
    const isUnlimitedUSDT = usdtAllowance >= maxUint256 / 2n
    const isUnlimitedGBC = gbcAllowance >= maxUint256 / 2n

    const usdtSufficient = !requiredUSDT || usdtAllowance >= requiredUSDT || isUnlimitedUSDT
    const gbcSufficient = !requiredGBC || gbcAllowance >= requiredGBC || isUnlimitedGBC

    return { usdtSufficient, gbcSufficient }
  }

  /**
   * 检查是否已经授权（兼容旧代码，只检查是否 > 0n）
   * @deprecated 建议使用 checkAllowance 方法，可以检查授权是否足够
   */
  const isApprove = async () => {
    if (!address) throw new Error('请先连接钱包')
    if (!publicClient) throw new Error('PublicClient 未初始化')

    // 读取当前地址对红包合约的 USDT 授权额度
    const allowance = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.USDT,
      abi: ERC20_ABI,
      functionName: 'allowance',
      args: [address, CONTRACT_ADDRESSES.RED_ENVELOPE],
    })
    // console.log('当前usdt授权额度:', allowance);
    // 读取当前地址对红包合约的 GBC 授权额度
    const gbcAllowance = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.GBC,
      abi: ERC20_ABI,
      functionName: 'allowance',
      args: [address, CONTRACT_ADDRESSES.RED_ENVELOPE],
    })
    // console.log('当前gbc授权额度:', gbcAllowance);

    // 如果额度为 0，则认为未授权
    return allowance > 0n && gbcAllowance > 0n
  }

  /**
   * 发送正常红包
   * @param usdtAmount USDT 总金额（字符串，如 "100"）
   * @param concessionBps 让利比例（基点，如 2000 表示 20%）
   * @param recipient 接收者地址
   */
  const sendNormalEnvelope = async (
    usdtAmount: string,
    concessionBps: number,
    recipient: `0x${string}`
  ) => {
    if (!address) throw new Error('请先连接钱包')

    const amount = parseUnits(usdtAmount, 18)

    // 检查 USDT 授权额度是否足够
    const { usdtSufficient } = await checkAllowance(amount)

    // 如果授权不足，执行授权并等待确认
    if (!usdtSufficient) {
      const approveHash = await approveUSDT()

      // 等待授权交易确认上链
      if (publicClient && approveHash) {
        await publicClient.waitForTransactionReceipt({ hash: approveHash })
      }
    }

    // 发送正常红包
    return writeContract({
      address: CONTRACT_ADDRESSES.RED_ENVELOPE,
      abi: RED_ENVELOPE_ABI,
      functionName: 'sendNormalEnvelope',
      args: [amount, concessionBps, recipient],
    })
  }

  /**
   * 领取红包（链下签名）
   * @param amountUSDT USDT 金额
   * @param to 接收地址
   * @param expireAt 过期时间（时间戳）
   * @param claimType 领取类型
   * @param sig 签名
   */
  const claim = async (
    amountUSDT: bigint,
    to: `0x${string}`,
    expireAt: bigint,
    claimType: number,
    sig: `0x${string}`
  ) => {
    if (!address) throw new Error('请先连接钱包')

    return writeContract({
      address: CONTRACT_ADDRESSES.RED_ENVELOPE,
      abi: RED_ENVELOPE_ABI,
      functionName: 'claim',
      args: [amountUSDT, to, expireAt, claimType, sig],
    })
  }

  /**
   * 读取合约配置（Promise 方式）
   */
  const getPriceOracle = async (): Promise<`0x${string}` | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'priceOracle',
      })
    } catch (error) {
      console.error('读取 priceOracle 失败:', error)
      return undefined
    }
  }

  const getFeeBpsMaxEffective = async (): Promise<bigint | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'FeeBpsMaxEffective',
      })
    } catch (error) {
      console.error('读取 FeeBpsMaxEffective 失败:', error)
      return undefined
    }
  }

  const getFeeBpsMinEffective = async (): Promise<bigint | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'FeeBpsMinEffective',
      })
    } catch (error) {
      console.error('读取 FeeBpsMinEffective 失败:', error)
      return undefined
    }
  }

  const getReserveBps = async (): Promise<bigint | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'RESERVE_BPS',
      })
    } catch (error) {
      console.error('读取 RESERVE_BPS 失败:', error)
      return undefined
    }
  }

  const getMinSharing = async (): Promise<bigint | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'minSharing',
      })
    } catch (error) {
      console.error('读取 minSharing 失败:', error)
      return undefined
    }
  }

  const getMaxSharing = async (): Promise<bigint | undefined> => {
    if (!publicClient) return undefined
    try {
      return await publicClient.readContract({
        address: CONTRACT_ADDRESSES.RED_ENVELOPE,
        abi: RED_ENVELOPE_ABI,
        functionName: 'maxSharing',
      })
    } catch (error) {
      console.error('读取 maxSharing 失败:', error)
      return undefined
    }
  }

  return {
    // 写入方法
    sendPowerEnvelope,
    sendNormalEnvelope,
    claim,
    approveUSDT,
    approveGBC,

    // 状态
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error: writeError || receiptError,

    // 读取方法（Promise 方式）
    getPriceOracle,
    getFeeBpsMaxEffective,
    getFeeBpsMinEffective,
    getReserveBps,
    getMinSharing,
    getMaxSharing,

    // 重置
    reset: resetWrite,
  }
}

