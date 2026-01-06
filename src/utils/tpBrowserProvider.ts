/**
 * TP 内置浏览器 Provider 注入延迟处理工具
 * 解决在 TP 内置浏览器中 provider 注入延迟导致的连接失败问题
 */

export interface TPProviderStatus {
  isTPBrowser: boolean
  isProviderReady: boolean
  provider: any | null
  retryCount: number
  maxRetries: number
  lastError: string | null
}

export interface TPProviderConfig {
  maxRetries?: number
  retryDelay?: number
  timeout?: number
  checkInterval?: number
}

const DEFAULT_CONFIG: Required<TPProviderConfig> = {
  maxRetries: 10,
  retryDelay: 1000,
  timeout: 30000,
  checkInterval: 500
}

/**
 * 检测是否在 TP 内置浏览器中
 */
export const isTPBrowser = (): boolean => {
  const userAgent = navigator.userAgent.toLowerCase()
  return userAgent.includes('tokenpocket') || 
         userAgent.includes('tp') ||
         userAgent.includes('token pocket')
}

/**
 * 检测 Provider 是否已注入
 */
export const isProviderInjected = (): boolean => {
  return typeof window !== 'undefined' && 
         typeof (window as any).ethereum !== 'undefined' &&
         typeof (window as any).ethereum.request === 'function'
}

/**
 * 等待 Provider 注入
 */
export const waitForProvider = (
  config: TPProviderConfig = {}
): Promise<any> => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  
  return new Promise((resolve, reject) => {
    let retryCount = 0
    let timeoutId: NodeJS.Timeout | null = null
    let intervalId: NodeJS.Timeout | null = null

    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId)
      if (intervalId) clearInterval(intervalId)
    }

    // 设置超时
    timeoutId = setTimeout(() => {
      cleanup()
      reject(new Error(`Provider 注入超时 (${finalConfig.timeout}ms)`))
    }, finalConfig.timeout)

    // 立即检查一次
    if (isProviderInjected()) {
      cleanup()
      resolve((window as any).ethereum)
      return
    }

    // 定期检查
    intervalId = setInterval(() => {
      retryCount++
      
      if (isProviderInjected()) {
        cleanup()
        resolve((window as any).ethereum)
        return
      }

      if (retryCount >= finalConfig.maxRetries) {
        cleanup()
        reject(new Error(`Provider 注入失败，已重试 ${finalConfig.maxRetries} 次`))
        return
      }

      console.log(`等待 Provider 注入... (${retryCount}/${finalConfig.maxRetries})`)
    }, finalConfig.checkInterval)
  })
}

/**
 * 等待 DOM 加载完成
 */
export const waitForDOMReady = (): Promise<void> => {
  return new Promise((resolve) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true })
    } else {
      resolve()
    }
  })
}

/**
 * 等待页面完全加载
 */
export const waitForPageLoad = (): Promise<void> => {
  return new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve()
    } else {
      window.addEventListener('load', () => resolve(), { once: true })
    }
  })
}

/**
 * 智能等待 Provider 就绪
 * 结合 DOM 加载和 Provider 注入检测
 */
export const waitForProviderReady = async (
  config: TPProviderConfig = {}
): Promise<any> => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  
  try {
    // 1. 等待 DOM 加载完成
    console.log('等待 DOM 加载完成...')
    await waitForDOMReady()
    
    // 2. 在 TP 浏览器中，额外等待页面完全加载
    if (isTPBrowser()) {
      console.log('检测到 TP 浏览器，等待页面完全加载...')
      await waitForPageLoad()
      
      // 额外等待一段时间，确保 TP 的 provider 完全注入
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
    
    // 3. 等待 Provider 注入
    console.log('等待 Provider 注入...')
    const provider = await waitForProvider(finalConfig)
    
    console.log('Provider 已就绪:', provider)
    return provider
    
  } catch (error) {
    console.error('等待 Provider 就绪失败:', error)
    throw error
  }
}

/**
 * 创建 Provider 状态管理器
 */
export class TPProviderManager {
  private status: TPProviderStatus
  private config: Required<TPProviderConfig>
  private listeners: Set<(status: TPProviderStatus) => void> = new Set()

  constructor(config: TPProviderConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.status = {
      isTPBrowser: isTPBrowser(),
      isProviderReady: false,
      provider: null,
      retryCount: 0,
      maxRetries: this.config.maxRetries,
      lastError: null
    }
  }

  /**
   * 获取当前状态
   */
  getStatus(): TPProviderStatus {
    return { ...this.status }
  }

  /**
   * 添加状态监听器
   */
  addListener(listener: (status: TPProviderStatus) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * 更新状态并通知监听器
   */
  private updateStatus(updates: Partial<TPProviderStatus>) {
    this.status = { ...this.status, ...updates }
    this.listeners.forEach(listener => listener(this.status))
  }

  /**
   * 开始等待 Provider
   */
  async waitForProvider(): Promise<any> {
    if (this.status.isProviderReady && this.status.provider) {
      return this.status.provider
    }

    try {
      this.updateStatus({ lastError: null })
      
      const provider = await waitForProviderReady(this.config)
      
      this.updateStatus({
        isProviderReady: true,
        provider,
        retryCount: 0,
        lastError: null
      })
      
      return provider
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      this.updateStatus({
        lastError: errorMessage,
        retryCount: this.status.retryCount + 1
      })
      throw error
    }
  }

  /**
   * 重置状态
   */
  reset() {
    this.updateStatus({
      isProviderReady: false,
      provider: null,
      retryCount: 0,
      lastError: null
    })
  }

  /**
   * 检查 Provider 是否可用
   */
  isProviderAvailable(): boolean {
    return this.status.isProviderReady && this.status.provider !== null
  }

  /**
   * 获取 Provider 实例
   */
  getProvider(): any | null {
    return this.status.provider
  }
}

/**
 * 创建全局 Provider 管理器实例
 */
export const tpProviderManager = new TPProviderManager()

/**
 * 便捷函数：等待 Provider 就绪
 */
export const ensureProviderReady = async (): Promise<any> => {
  return tpProviderManager.waitForProvider()
}

/**
 * 便捷函数：检查是否在 TP 浏览器中且 Provider 已就绪
 */
export const isTPBrowserReady = (): boolean => {
  return isTPBrowser() && isProviderInjected()
}

/**
 * 便捷函数：获取 Provider 状态
 */
export const getProviderStatus = (): TPProviderStatus => {
  return tpProviderManager.getStatus()
}
