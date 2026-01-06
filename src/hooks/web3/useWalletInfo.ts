/**
 * 钱包信息 Hook (Promise 方式)
 * 单一职责：提供获取当前用户钱包信息的 Promise 方法
 * 
 * 使用 wagmi 的 usePublicClient 和 useAccount
 * 同步方式调用（使用 Promise）
 */
import { useCallback, useMemo } from 'react'
import { usePublicClient, useAccount, useChainId } from 'wagmi'
import { formatEther } from 'viem'
import { CONTRACT_ADDRESSES, ERC20_ABI } from '@/utils/contracts'

/**
 * 钱包信息类型
 */
export type WalletInfo = {
  // 基础信息
  address: `0x${string}` | undefined
  chainId: number | undefined
  isConnected: boolean

  // 原生代币余额
  nativeBalance: bigint
  nativeBalanceFormatted: string
  nativeSymbol: string

  // GBC 代币余额
  gbcBalance: bigint
  gbcBalanceFormatted: string

  // USDT 代币余额
  usdtBalance: bigint
  usdtBalanceFormatted: string

  // 授权信息
  gbcAllowanceForStaking: bigint
  gbcAllowanceForRedEnvelope: bigint
  usdtAllowanceForRedEnvelope: bigint
}

/**
 * 钱包信息 Hook
 * 提供获取钱包信息的 Promise 方法
 */
export const useWalletInfo = () => {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const publicClient = usePublicClient()

  /**
   * 获取原生代币余额
   */
  const getNativeBalance = useCallback(async (targetAddress?: `0x${string}`): Promise<{
    balance: bigint
    formatted: string
    symbol: string
  }> => {
    if (!publicClient) {
      return { balance: 0n, formatted: '0.0', symbol: 'BNB' }
    }

    const target = targetAddress || address
    if (!target) {
      return { balance: 0n, formatted: '0.0', symbol: 'BNB' }
    }

    try {
      const balance = await publicClient.getBalance({ address: target })
      const formatted = parseFloat(formatEther(balance)).toFixed(4)
      // BSC 使用 BNB
      const symbol = chainId === 97 || chainId === 56 ? 'BNB' : 'ETH'
      return { balance, formatted, symbol }
    } catch (error) {
      console.error('获取原生代币余额失败:', error)
      return { balance: 0n, formatted: '0.0', symbol: 'BNB' }
    }
  }, [publicClient, address, chainId])

  /**
   * 获取 ERC20 代币余额
   */
  const getTokenBalance = useCallback(async (
    tokenAddress: `0x${string}`,
    targetAddress?: `0x${string}`
  ): Promise<bigint> => {
    if (!publicClient) return 0n

    const target = targetAddress || address
    if (!target) return 0n

    try {
      return await publicClient.readContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'balanceOf',
        args: [target],
      })
    } catch (error) {
      console.error(`获取代币余额失败 (${tokenAddress}):`, error)
      return 0n
    }
  }, [publicClient, address])

  /**
   * 获取 ERC20 代币授权额度
   */
  const getTokenAllowance = useCallback(async (
    tokenAddress: `0x${string}`,
    spenderAddress: `0x${string}`,
    targetAddress?: `0x${string}`
  ): Promise<bigint> => {
    if (!publicClient) return 0n

    const target = targetAddress || address
    if (!target) return 0n

    try {
      return await publicClient.readContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'allowance',
        args: [target, spenderAddress],
      })
    } catch (error) {
      console.error(`获取代币授权失败 (${tokenAddress} -> ${spenderAddress}):`, error)
      return 0n
    }
  }, [publicClient, address])

  /**
   * 默认钱包信息对象（memoized）
   */
  const defaultWalletInfo = useMemo((): WalletInfo => ({
    address: undefined,
    chainId: undefined,
    isConnected: false,
    nativeBalance: 0n,
    nativeBalanceFormatted: '0.0',
    nativeSymbol: 'BNB',
    gbcBalance: 0n,
    gbcBalanceFormatted: '0.0',
    usdtBalance: 0n,
    usdtBalanceFormatted: '0.0',
    gbcAllowanceForStaking: 0n,
    gbcAllowanceForRedEnvelope: 0n,
    usdtAllowanceForRedEnvelope: 0n,
  }), [])

  /**
   * 获取完整的钱包信息
   */
  const getWalletInfo = useCallback(async (targetAddress?: `0x${string}`): Promise<WalletInfo> => {
    const target = targetAddress || address

    if (!target || !isConnected) {
      return defaultWalletInfo
    }

    try {
      // 并行获取所有信息
      const [
        nativeBalanceInfo,
        gbcBalance,
        usdtBalance,
        gbcAllowanceForStaking,
        gbcAllowanceForRedEnvelope,
        usdtAllowanceForRedEnvelope,
      ] = await Promise.all([
        getNativeBalance(target),
        getTokenBalance(CONTRACT_ADDRESSES.GBC, target),
        getTokenBalance(CONTRACT_ADDRESSES.USDT, target),
        getTokenAllowance(
          CONTRACT_ADDRESSES.GBC,
          CONTRACT_ADDRESSES.STAKING,
          target
        ),
        getTokenAllowance(
          CONTRACT_ADDRESSES.GBC,
          CONTRACT_ADDRESSES.RED_ENVELOPE,
          target
        ),
        getTokenAllowance(
          CONTRACT_ADDRESSES.USDT,
          CONTRACT_ADDRESSES.RED_ENVELOPE,
          target
        ),
      ])

      return {
        address: target,
        chainId,
        isConnected: true,
        nativeBalance: nativeBalanceInfo.balance,
        nativeBalanceFormatted: nativeBalanceInfo.formatted,
        nativeSymbol: nativeBalanceInfo.symbol,
        gbcBalance,
        gbcBalanceFormatted: parseFloat(formatEther(gbcBalance)).toFixed(4),
        usdtBalance,
        usdtBalanceFormatted: parseFloat(formatEther(usdtBalance)).toFixed(4),
        gbcAllowanceForStaking,
        gbcAllowanceForRedEnvelope,
        usdtAllowanceForRedEnvelope,
      }
    } catch (error) {
      console.error('获取钱包信息失败:', error)
      // 返回默认值
      return {
        address: target,
        chainId,
        isConnected: true,
        nativeBalance: 0n,
        nativeBalanceFormatted: '0.0',
        nativeSymbol: 'BNB',
        gbcBalance: 0n,
        gbcBalanceFormatted: '0.0',
        usdtBalance: 0n,
        usdtBalanceFormatted: '0.0',
        gbcAllowanceForStaking: 0n,
        gbcAllowanceForRedEnvelope: 0n,
        usdtAllowanceForRedEnvelope: 0n,
      }
    }
  }, [address, isConnected, chainId, defaultWalletInfo, getNativeBalance, getTokenBalance, getTokenAllowance])

  /**
   * 获取 GBC 余额
   */
  const getGBCBalance = useCallback(async (targetAddress?: `0x${string}`): Promise<{
    balance: bigint
    formatted: string
  }> => {
    const balance = await getTokenBalance(CONTRACT_ADDRESSES.GBC, targetAddress)
    return {
      balance,
      formatted: parseFloat(formatEther(balance)).toFixed(4),
    }
  }, [getTokenBalance])

  /**
   * 获取 USDT 余额
   */
  const getUSDTBalance = useCallback(async (targetAddress?: `0x${string}`): Promise<{
    balance: bigint
    formatted: string
  }> => {
    const balance = await getTokenBalance(CONTRACT_ADDRESSES.USDT, targetAddress)
    return {
      balance,
      formatted: parseFloat(formatEther(balance)).toFixed(4),
    }
  }, [getTokenBalance])

  /**
   * 默认授权状态对象（memoized）
   */
  const defaultAllowances = useMemo(() => ({
    gbcForStaking: 0n,
    gbcForRedEnvelope: 0n,
    usdtForRedEnvelope: 0n,
  }), [])

  /**
   * 检查授权状态
   */
  const checkAllowances = useCallback(async (targetAddress?: `0x${string}`): Promise<{
    gbcForStaking: bigint
    gbcForRedEnvelope: bigint
    usdtForRedEnvelope: bigint
  }> => {
    const target = targetAddress || address
    if (!target) {
      return defaultAllowances
    }

    const [gbcForStaking, gbcForRedEnvelope, usdtForRedEnvelope] = await Promise.all([
      getTokenAllowance(CONTRACT_ADDRESSES.GBC, CONTRACT_ADDRESSES.STAKING, target),
      getTokenAllowance(
        CONTRACT_ADDRESSES.GBC,
        CONTRACT_ADDRESSES.RED_ENVELOPE,
        target
      ),
      getTokenAllowance(
        CONTRACT_ADDRESSES.USDT,
        CONTRACT_ADDRESSES.RED_ENVELOPE,
        target
      ),
    ])

    return {
      gbcForStaking,
      gbcForRedEnvelope,
      usdtForRedEnvelope,
    }
  }, [address, defaultAllowances, getTokenAllowance])

  return useMemo(() => ({
    // 获取完整钱包信息
    getWalletInfo,

    // 获取单项信息
    getNativeBalance,
    getGBCBalance,
    getUSDTBalance,
    getTokenBalance,
    getTokenAllowance,

    // 检查授权
    checkAllowances,

    // 当前状态（只读）
    address,
    chainId,
    isConnected,
  }), [
    getWalletInfo,
    getNativeBalance,
    getGBCBalance,
    getUSDTBalance,
    getTokenBalance,
    getTokenAllowance,
    checkAllowances,
    address,
    chainId,
    isConnected,
  ])
}

