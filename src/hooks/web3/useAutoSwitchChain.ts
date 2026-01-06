/**
 * 自动切换链 Hook
 * 单一职责：在钱包连接后自动切换到环境配置的默认链
 */
import { useEffect, useRef } from 'react'
import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { getCurrentConfig } from '@/config/environment'

/**
 * 自动切换链配置
 */
export interface AutoSwitchChainConfig {
  /** 是否启用自动切换 */
  enabled?: boolean
  /** 目标链 ID（默认使用环境配置的 defaultChainId） */
  targetChainId?: number
  /** 切换失败回调 */
  onSwitchError?: (error: Error) => void
  /** 切换成功回调 */
  onSwitchSuccess?: (chainId: number) => void
}

/**
 * 自动切换链 Hook
 * 在钱包连接后，如果当前链不是目标链，自动切换到目标链
 */
export const useAutoSwitchChain = (config: AutoSwitchChainConfig = {}) => {
  // 从环境配置获取默认链ID
  const defaultChainId = getCurrentConfig().defaultChainId
  
  const {
    enabled = true,
    targetChainId = defaultChainId, // 默认使用环境配置的链ID
    onSwitchError,
    onSwitchSuccess,
  } = config

  const { isConnected, address } = useAccount()
  const currentChainId = useChainId()
  const { switchChain, isPending, error } = useSwitchChain()
  const hasSwitchedRef = useRef(false)

  useEffect(() => {
    // 如果未启用或未连接，不执行
    if (!enabled || !isConnected || !address) {
      return
    }

    // 如果已经切换过，不重复切换
    if (hasSwitchedRef.current) {
      return
    }

    // 如果当前链已经是目标链，不需要切换
    if (currentChainId === targetChainId) {
      hasSwitchedRef.current = true
      return
    }

    // 如果正在切换中，等待完成
    if (isPending) {
      return
    }

    // 执行切换
    const performSwitch = async () => {
      try {
        const chainName = targetChainId === 56 ? 'BSC 主网' : targetChainId === 97 ? 'BSC 测试网' : `链 ${targetChainId}`
        console.log(`🔄 自动切换到 ${chainName} (Chain ID: ${targetChainId})`)
        hasSwitchedRef.current = true
        await switchChain({ chainId: targetChainId })
        console.log(`✅ 已切换到 ${chainName}`)
        onSwitchSuccess?.(targetChainId)
      } catch (error) {
        console.error('❌ 自动切换链失败:', error)
        hasSwitchedRef.current = false // 允许重试
        onSwitchError?.(error as Error)
      }
    }

    performSwitch()
  }, [
    enabled,
    isConnected,
    address,
    currentChainId,
    targetChainId,
    switchChain,
    isPending,
    onSwitchError,
    onSwitchSuccess,
  ])

  // 当钱包断开连接时，重置切换状态
  useEffect(() => {
    if (!isConnected) {
      hasSwitchedRef.current = false
    }
  }, [isConnected])

  return {
    isSwitching: isPending,
    error,
    currentChainId,
    targetChainId,
  }
}

