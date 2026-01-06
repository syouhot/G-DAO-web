/**
 * Web3 初始化工具
 * 单一职责：提供 Web3 相关的初始化函数
 * 
 * 最佳实践：
 * - 将初始化逻辑从组件中提取出来
 * - 提供可复用的初始化函数
 * - 保持类型安全
 * - 提供清晰的错误处理
 */
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { createAppKit } from '@reown/appkit/react'
import { QueryClient } from '@tanstack/react-query'
import { PROJECT_ID, SUPPORTED_NETWORKS, APP_METADATA, APPKIT_THEME } from './config'

/**
 * 创建 WagmiAdapter 实例
 */
export const createWagmiAdapter = () => {
  return new WagmiAdapter({
    networks: SUPPORTED_NETWORKS,
    projectId: PROJECT_ID,
  })
}

/**
 * 从 WagmiAdapter 获取 Wagmi Config
 * 
 * WagmiAdapter 作为 AppKit 和 wagmi 之间的桥梁，负责状态同步
 * 两者共享同一个 wagmi config：wagmiAdapter.wagmiConfig
 * 
 * @param adapter WagmiAdapter 实例
 * @returns Wagmi config 对象
 */
export const getWagmiConfigFromAdapter = (adapter: WagmiAdapter) => {
  // 直接使用 wagmiAdapter.wagmiConfig（标准 API）
  const adapterAny = adapter as unknown as { wagmiConfig?: unknown }
  
  if (adapterAny.wagmiConfig && typeof adapterAny.wagmiConfig === 'object' && adapterAny.wagmiConfig !== null) {
    return adapterAny.wagmiConfig
  }
  
  // 如果 wagmiConfig 不存在，尝试其他可能的属性名（向后兼容）
  const adapterRecord = adapter as unknown as Record<string, unknown>
  const possibleKeys = ['wagmiConfig', 'wagmiAdapterConfig', 'config']
  
  for (const key of possibleKeys) {
    const value = adapterRecord[key]
    if (value && typeof value === 'object' && value !== null) {
      // 验证是否是有效的 wagmi config
      if ('chains' in value || 'connectors' in value) {
        return value
      }
    }
  }
  
  // 开发环境下输出调试信息
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.error('❌ 无法获取 Wagmi Config')
    console.error('WagmiAdapter 属性:', Object.keys(adapterRecord))
    console.error('尝试访问 wagmiConfig:', adapterAny.wagmiConfig)
  }
  
  throw new Error(
    '无法从 WagmiAdapter 获取 wagmi config。\n' +
    '请确保 @reown/appkit-adapter-wagmi 版本正确，并且 WagmiAdapter 已正确初始化。\n' +
    '应该使用 wagmiAdapter.wagmiConfig 来获取共享的 wagmi config。'
  )
}

/**
 * 确保 Wagmi Config 包含 ssr 属性
 * 
 * @param config Wagmi config 对象
 * @returns 包含 ssr 属性的 config
 */
export const ensureWagmiConfigSsr = (config: unknown): Record<string, unknown> => {
  const configObj = config as Record<string, unknown>
  return !('ssr' in configObj)
    ? { ...configObj, ssr: false }
    : configObj
}

/**
 * 初始化 AppKit
 * 
 * @param wagmiAdapter WagmiAdapter 实例
 */
export const initializeAppKit = (wagmiAdapter: WagmiAdapter) => {
  createAppKit({
    adapters: [wagmiAdapter],
    networks: SUPPORTED_NETWORKS as unknown as Parameters<typeof createAppKit>[0]['networks'],
    projectId: PROJECT_ID,
    metadata: {
      ...APP_METADATA,
      icons: [...APP_METADATA.icons] as string[],
    },
    features: {
      analytics: true,
    },
    ...APPKIT_THEME,
  })
}

/**
 * 创建 QueryClient（wagmi v2 必需）
 * 
 * @returns QueryClient 实例
 */
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: 1,
        staleTime: 5 * 60 * 1000,
      },
    },
  })
}

