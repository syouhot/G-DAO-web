/**
 * 余额查询 Hook
 * 单一职责：管理账户余额查询逻辑
 */
import { useBalance } from 'wagmi'
import { useAccount } from 'wagmi'
import { formatEther } from 'viem'

/**
 * 使用账户余额
 */
export const useAccountBalance = () => {
  const { address } = useAccount()
  
  const { data: balance, isLoading, error, refetch } = useBalance({
    address,
    query: {
      enabled: !!address,
      refetchInterval: 30000, // 每30秒刷新一次
    },
  })

  const formattedBalance = balance
    ? parseFloat(formatEther(balance.value)).toFixed(4)
    : '0.0'

  return {
    balance: balance?.value,
    formattedBalance,
    symbol: balance?.symbol,
    decimals: balance?.decimals,
    isLoading,
    error,
    refetch,
  }
}

