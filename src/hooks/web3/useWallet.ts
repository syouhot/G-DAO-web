/**
 * 钱包综合 Hook
 * 单一职责：整合所有钱包相关的功能
 * 
 * 使用官方 hooks：
 * - useAppKitAccount: 账户信息
 * - useAccountBalance: 余额查询（使用 Wagmi）
 */
import { useWeb3Account } from './useWeb3Account'
import { useAccountBalance } from './useBalance'

/**
 * 钱包综合 Hook
 * 整合连接状态、账户信息和余额查询
 */
export const useWallet = () => {
  const account = useWeb3Account()
  const balance = useAccountBalance()

  return {
    // 连接状态
    ...account,
    
    // 余额信息
    ...balance,
  }
}

