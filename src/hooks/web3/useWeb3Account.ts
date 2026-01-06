/**
 * Web3 账户状态 Hook
 * 单一职责：提供账户状态和连接功能
 * 
 * 使用官方 hooks：
 * - useAppKitAccount: 获取账户信息 (@reown/appkit/react)
 * - useDisconnect: 断开连接 (@reown/appkit/react)
 * - useAccount: 获取连接状态 (wagmi)
 * - useChainId: 获取链 ID (wagmi)
 */
import { useAppKitAccount } from '@reown/appkit/react'
import { useDisconnect } from '@reown/appkit/react'
import { useAccount, useChainId } from 'wagmi'
import { useClearStoreAll } from './useClearStoreAll'

/**
 * Web3 账户状态 Hook
 * 
 * 直接使用官方 hooks，简化实现
 */
export const useWeb3Account = () => {
  const account = useAppKitAccount()
  const { isConnecting } = useAccount()
  const chainId = useChainId()
  const { disconnect } = useDisconnect()
  const { clearStoreAll } = useClearStoreAll()

  return {
    address: account.address as `0x${string}` | undefined,
    isConnected: account.isConnected ?? false,
    isConnecting,
    chainId,
    disconnect: async () => {
      await disconnect()
      await clearStoreAll()
    },
  }
}

