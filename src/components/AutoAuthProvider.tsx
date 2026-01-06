/**
 * 自动认证 Provider 组件
 * 单一职责：在应用启动时自动处理钱包认证
 * 
 * 使用方式：
 * <AutoAuthProvider>
 *   <App />
 * </AutoAuthProvider>
 */
import { useEffect } from 'react'
import { useAutoAuth } from '@/hooks/web3/useAutoAuth'
import type { NewLoginResponse } from '@/service/authApi'

interface AutoAuthProviderProps {
  children: React.ReactNode
  /** 是否启用自动认证 */
  enabled?: boolean
  /** 是否静默模式 */
  silent?: boolean
  /** 推荐码 */
  referralCode?: string
  /** 认证成功回调 */
  onAuthSuccess?: (user: NewLoginResponse['user']) => void
  /** 认证失败回调 */
  onAuthError?: (error: Error) => void
}

/**
 * 自动认证 Provider
 * 在应用启动时自动检测钱包连接并触发认证
 */
export const AutoAuthProvider = ({
  children,
  enabled = true,
  silent = false,
  referralCode,
  onAuthSuccess,
  onAuthError,
}: AutoAuthProviderProps) => {
  const { status, error, isProcessing } = useAutoAuth({
    enabled,
    silent,
    referralCode,
    onLoginSuccess: onAuthSuccess,
    onLoginError: onAuthError,
  })

  // 开发环境下显示认证状态
  useEffect(() => {
    if (import.meta.env.DEV && !silent) {
      console.log('🔐 自动认证状态:', {
        status,
        isProcessing,
        error: error?.message,
      })
    }
  }, [status, isProcessing, error, silent])

  // 可以在这里添加全局的认证状态提示
  // 例如：显示加载提示、错误提示等

  return <>{children}</>
}

export default AutoAuthProvider

