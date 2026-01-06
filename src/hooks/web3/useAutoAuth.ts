/**
 * 自动认证 Hook
 * 单一职责：在检测到钱包地址后自动触发签名登录
 * 
 * 功能：
 * 1. 监听钱包连接状态
 * 2. 检测是否已登录
 * 3. 自动获取 nonce 并触发签名
 * 4. 处理登录流程
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { useSignMessage, useAccount } from 'wagmi'
import { authApiService } from '@/service/authApi'
import { useWeb3Account } from './useWeb3Account'
import type { NewLoginResponse } from '@/service/authApi'
import { useWallet } from './useWallet'
import { useClearStoreAll } from '@/hooks/web3/useClearStoreAll';
/**
 * 自动认证状态
 */
export type AutoAuthStatus = 
  | 'idle'              // 空闲，等待钱包连接
  | 'checking'          // 检查登录状态
  | 'need-auth'         // 需要认证
  | 'getting-nonce'     // 获取 nonce
  | 'signing'           // 签名中
  | 'logging-in'        // 登录中
  | 'success'           // 登录成功
  | 'error'             // 登录失败

/**
 * 自动认证配置
 */
export interface AutoAuthConfig {
  /** 是否启用自动认证 */
  enabled?: boolean
  /** 是否静默模式（不显示错误提示） */
  silent?: boolean
  /** 重试次数 */
  retryCount?: number
  /** 重试延迟（毫秒） */
  retryDelay?: number
  /** 推荐码（可选） */
  referralCode?: string
  /** 签名失败回调 */
  onSignError?: (error: Error) => void
  /** 登录成功回调 */
  onLoginSuccess?: (user: NewLoginResponse['user']) => void
  /** 登录失败回调 */
  onLoginError?: (error: Error) => void
}

/**
 * 自动认证 Hook
 */
export const useAutoAuth = (config: AutoAuthConfig = {}) => {
  const {
    enabled = true,
    silent = false,
    retryCount = 0,
    retryDelay = 30000,
    referralCode,
    onSignError,
    onLoginSuccess,
    onLoginError,
  } = config

  const { address } = useWallet()
  const { address: appKitAddress } = useWeb3Account()
  // 使用 wagmi 的 useAccount 获取连接状态
  // 注意：WagmiAdapter 负责 AppKit 和 wagmi 之间的状态同步，两者共享同一个 wagmi config
  // 因此 wagmi 的 useAccount 状态应该与 AppKit 同步，直接使用 wagmi 的状态即可
  const { isConnected: wagmiIsConnected, connector } = useAccount()
  const [status, setStatus] = useState<AutoAuthStatus>('idle')
  const [error, setError] = useState<Error | null>(null)
  const isProcessingRef = useRef(false)
  const retryCountRef = useRef(0)
  // 用于跟踪之前的钱包地址，检测地址变化
  const previousAddressRef = useRef<string | undefined>(undefined)
  const { clearStoreAll } = useClearStoreAll();
  
  // 签名消息
  const { signMessageAsync, isPending: isSigning } = useSignMessage({
    mutation: {
      onError: (error) => {
        console.error('签名错误:', error)
      },
    },
  })

  /**
   * 检查是否已登录
   * 验证 token 是否存在、有效，并且对应的钱包地址与当前钱包地址匹配
   */
  const checkAuthStatus = useCallback(async (walletAddress: string): Promise<boolean> => {
    try {
      // getAuthStatus 现在是异步的，会调用 /api/v1/profile 验证 token
      // 传入 walletAddress 参数，验证 token 对应的钱包地址是否匹配
      const authStatus = await authApiService.getAuthStatus(walletAddress)
      console.log("🚀 ~ checkAuthStatus ~ authStatus:", authStatus)
      if (!authStatus.isAuthenticated || !authStatus.token) {
        return false
      }

      // getAuthStatus 已经通过 /api/v1/profile 验证了 token，并且验证了地址匹配
      return true
    } catch {
      return false
    }
  }, [])

  /**
   * 执行自动认证流程
   * 
   * 注意：由于 WagmiAdapter 负责 AppKit 和 wagmi 之间的状态同步，
   * 两者共享同一个 wagmi config，因此状态应该是同步的。
   * 如果 wagmi 显示已连接，连接器应该已经就绪。
   */
  const performAutoAuth = useCallback(async (walletAddress: string) => {
    // 防止重复执行
    if (isProcessingRef.current) {
      return
    }

    isProcessingRef.current = true
    retryCountRef.current = 0

    try {
      // 0. 确保连接器已连接
      // 由于 WagmiAdapter 负责状态同步，如果 wagmi 显示已连接，连接器应该已就绪
      if (!wagmiIsConnected || !connector) {
        throw new Error('钱包连接器未连接，请先连接钱包')
      }

      // 验证连接器是否有账户（快速检查）
      try {
        const accounts = await connector.getAccounts()
        if (!accounts || accounts.length === 0) {
          throw new Error('连接器未就绪：没有可用账户')
        }
      } catch (connectorError) {
        // 如果连接器检查失败，等待一小段时间后重试一次
        await new Promise(resolve => setTimeout(resolve, 50000))
        const retryAccounts = await connector.getAccounts()
        if (!retryAccounts || retryAccounts.length === 0) {
          throw new Error('连接器未就绪，请等待钱包连接完成')
        }
      }

      // 1. 检查是否已登录（验证 token 是否存在、有效，并且对应的钱包地址匹配）
      setStatus('checking')
      const isAuthenticated = await checkAuthStatus(walletAddress)

      if (isAuthenticated) {
        console.log('✅ 当前钱包已认证，无需重新签名')
        setStatus('success')
        isProcessingRef.current = false
        return
      }

      console.log('🔄 当前钱包未认证或 token 不匹配，需要重新签名')

      // 步骤 1: 获取 nonce 和签名消息
      setStatus('getting-nonce')
      const nonceResult = await authApiService.getNonceWithMessage(
        walletAddress,
        referralCode
      )
      const { message } = nonceResult
      console.log("🚀 ~ useAutoAuth ~ nonceResult:", nonceResult)

      // 步骤 2: 用户签名
      setStatus('signing')
      let signature: string

      try {
        // 再次确认连接器状态（由于状态同步，这应该总是为 true）
        if (!wagmiIsConnected || !connector) {
          throw new Error('连接器未连接，无法签名')
        }

        // 使用 wagmi 的 signMessageAsync 进行签名
        // WagmiAdapter 确保 AppKit 和 wagmi 状态同步，所以这里应该可以正常工作
        signature = await signMessageAsync({
          message,
        })
      } catch (signError: unknown) {
        console.dir(signError, { depth: null })
        
        // 处理 ConnectorNotConnectedError
        const errorMessage = signError instanceof Error ? signError.message : String(signError)
        if (errorMessage.includes('Connector not connected') || errorMessage.includes('ConnectorNotConnectedError')) {
          const error = new Error('钱包连接器未连接，请确保钱包已连接')
          setError(error)
          setStatus('error')
          onSignError?.(error)
          isProcessingRef.current = false
          return
        }

        // 用户拒绝签名
        const errorObj = signError as { code?: number; message?: string }
        if (errorObj?.code === 4001 || errorObj?.message?.includes('reject')) {
          const error = new Error('用户取消了签名')
          setError(error)
          setStatus('error')
          onSignError?.(error)
          isProcessingRef.current = false
          return
        }
        throw signError
      }

      // 步骤 3: 验证签名
      setStatus('logging-in')
      const loginData = {
        address: walletAddress,
        message: nonceResult.message,
        signature,
        nonce: nonceResult.nonce,
      }
      const loginResult = await authApiService.verifyLogin(loginData)

      // 步骤 4: 保存认证信息并获取用户信息
      if (loginResult.token) {
        // 如果有 refreshToken，也保存
        const refreshToken = 'refreshToken' in loginResult 
          ? (loginResult as { refreshToken?: string }).refreshToken || ''
          : ''
        authApiService.saveAuthData(loginResult.token, refreshToken)

        // 步骤 5: 获取用户信息（使用 USER.GET_USER_INFO 端点）
        try {
          const { userApiService } = await import('@/service/userApi')
          const userInfo = await userApiService.getUserInfo(walletAddress)
          
          setStatus('success')
          onLoginSuccess?.(userInfo.user || loginResult.user)
        } catch (userInfoError) {
          // 如果获取用户信息失败，仍然使用登录返回的用户信息
          console.warn('获取用户信息失败，使用登录返回的用户信息:', userInfoError)
          setStatus('success')
          onLoginSuccess?.(loginResult.user)
        }
      } else {
        throw new Error('登录失败：未返回 token')
      }
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err))
      setError(error)
      setStatus('error')

      if (!silent) {
        console.error('自动认证失败:', error)
      }

      onLoginError?.(error)

      // 重试逻辑
      if (retryCountRef.current < retryCount) {
        retryCountRef.current++
        setTimeout(() => {
          isProcessingRef.current = false
          performAutoAuth(walletAddress)
        }, retryDelay)
        return
      }
    } finally {
      isProcessingRef.current = false
    }
  }, [referralCode, signMessageAsync, silent, retryCount, retryDelay, onSignError, onLoginSuccess, onLoginError, wagmiIsConnected, connector, checkAuthStatus])

  /**
   * 手动触发认证
   */
  const triggerAuth = async () => {
    const walletAddress = address || appKitAddress
    if (!walletAddress) {
      setError(new Error('钱包未连接'))
      setStatus('error')
      return
    }

    await performAutoAuth(walletAddress)
  }

  /**
   * 重置状态
   */
  const reset = () => {
    setStatus('idle')
    setError(null)
    isProcessingRef.current = false
    retryCountRef.current = 0
  }

  // 监听钱包连接状态和地址变化
  useEffect(() => {
    if (!enabled) {
      return
    }

    const walletAddress = address || appKitAddress

    // 如果没有钱包地址或未连接，重置状态
    // 由于 WagmiAdapter 负责状态同步，检查 wagmi 的连接状态即可
    console.log(
      "🚀 ~ useAutoAuth ~ walletAddress:",
      walletAddress  ,!wagmiIsConnected , !connector
    );
    if (!walletAddress || !wagmiIsConnected || !connector) {
      // 如果断开连接，清除之前的地址记录
      previousAddressRef.current = undefined
      setStatus('idle')
      isProcessingRef.current = false
      clearStoreAll();
      return
    }

    // 检测钱包地址是否发生变化
    const previousAddress = previousAddressRef.current
    const isAddressChanged = previousAddress && previousAddress !== walletAddress

    if (isAddressChanged) {
      console.log('🔄 检测到钱包地址变化，清除旧的认证信息')
      console.log(`  旧地址: ${previousAddress}`)
      console.log(`  新地址: ${walletAddress}`)
      
      // 清除旧的 token（从 cookie 中删除）
      // 重要：在切换钱包时，必须先清空 token，避免使用错误的 token
      try {
        authApiService.clearAuthData()
        clearStoreAll();
        console.log('✅ 已清除旧的认证信息')
      } catch (error) {
        console.error('❌ 清除认证信息失败:', error)
      }
      
      // 重置处理状态，确保新的认证流程可以正常进行
      isProcessingRef.current = false
    }

    // 更新地址记录（在清除 token 之后更新，确保下次检测时能正确识别变化）
    previousAddressRef.current = walletAddress

    // 如果正在处理中，不重复触发
    if (isProcessingRef.current) {
      return
    }

    // 由于 WagmiAdapter 负责状态同步，状态应该已经同步
    // 只需要短暂延迟确保 React 状态更新完成
    const timer = setTimeout(() => {
      performAutoAuth(walletAddress)
    }, 200)

    return () => clearTimeout(timer)
  }, [address, appKitAddress, wagmiIsConnected, connector, enabled, performAutoAuth])

  return {
    status,
    error,
    isProcessing: isProcessingRef.current || isSigning,
    triggerAuth,
    reset,
  }
}

