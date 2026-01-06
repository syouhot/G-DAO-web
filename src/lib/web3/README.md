# Web3 集成层架构

## 概述

Web3 集成层采用单一职责原则，将 Web3 相关功能分为多个独立的模块。基于以下技术栈：

- **@reown/appkit** - 钱包连接 UI 和 SDK
- **@reown/appkit-adapter-wagmi** - AppKit 与 Wagmi 的适配器
- **wagmi** - React Hooks 用于以太坊
- **viem** - 类型安全的以太坊库
- **@tanstack/react-query** - 数据同步和缓存（wagmi v2 必需）

## 目录结构

```
lib/web3/
├── config.ts      # 配置管理（网络、元数据、主题等）
├── init.ts        # 初始化工具函数
└── index.ts       # 统一导出入口
```

## 模块职责

### config.ts
**单一职责：** 管理所有 Web3 相关配置

- Project ID（WalletConnect Cloud）
- 支持的网络列表（mainnet, sepolia, polygon 等）
- 应用元数据（名称、描述、图标等）
- AppKit 主题配置（颜色、字体、圆角等）

**导出：**
- `PROJECT_ID` - WalletConnect Project ID
- `SUPPORTED_NETWORKS` - 支持的网络列表
- `APP_METADATA` - 应用元数据
- `APPKIT_THEME` - AppKit 主题配置

### init.ts
**单一职责：** 提供 Web3 相关的初始化函数

- 创建 WagmiAdapter 实例
- 从 WagmiAdapter 获取 Wagmi Config
- 初始化 AppKit
- 创建 QueryClient

**最佳实践：**
- 将初始化逻辑从组件中提取出来
- 提供可复用的初始化函数
- 保持类型安全
- 提供清晰的错误处理

**导出：**
- `createWagmiAdapter()` - 创建 WagmiAdapter 实例
- `getWagmiConfigFromAdapter()` - 从 WagmiAdapter 获取 config
- `ensureWagmiConfigSsr()` - 确保 config 包含 ssr 属性
- `initializeAppKit()` - 初始化 AppKit
- `createQueryClient()` - 创建 QueryClient

### index.ts
**单一职责：** 提供统一导出入口

- 导出所有 Web3 相关模块
- 简化导入路径
- 提供清晰的 API 接口

## 使用方式

### 在 App.tsx 中使用

```typescript
import {
  createWagmiAdapter,
  getWagmiConfigFromAdapter,
  ensureWagmiConfigSsr,
  initializeAppKit,
  createQueryClient,
} from './lib/web3/init'

function App() {
  // 初始化 WagmiAdapter 和获取 Config
  const { wagmiAdapter, wagmiConfig } = useMemo(() => {
    const adapter = createWagmiAdapter()
    const config = getWagmiConfigFromAdapter(adapter)
    const configWithSsr = ensureWagmiConfigSsr(config)
    return { wagmiAdapter: adapter, wagmiConfig: configWithSsr }
  }, [])

  // 初始化 AppKit
  useEffect(() => {
    initializeAppKit(wagmiAdapter)
  }, [wagmiAdapter])

  // 创建 QueryClient
  const queryClient = useMemo(() => createQueryClient(), [])

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        {/* ... */}
      </WagmiProvider>
    </QueryClientProvider>
  )
}
```

## 架构流程

```
1. config.ts
   ↓ 提供配置
2. init.ts
   ↓ 提供初始化函数
3. App.tsx
   ↓ 使用初始化函数，组装 Provider
4. 应用组件
   ↓ 使用 AppKit 组件和 Wagmi Hooks
```

## 设计原则

1. **单一职责原则**：每个模块只负责一个特定功能
2. **关注点分离**：配置、初始化逻辑分离
3. **可测试性**：每个函数都可以独立测试
4. **可维护性**：清晰的模块边界，易于修改和扩展
5. **类型安全**：完整的 TypeScript 类型支持

## 最佳实践

### 1. 配置管理
- 所有配置集中在 `config.ts`
- 使用环境变量管理敏感信息（如 Project ID）
- 主题配置使用 CSS 变量，便于定制

### 2. 初始化函数
- 将初始化逻辑提取到独立函数中
- 保持函数纯函数特性（尽可能）
- 提供清晰的错误处理

### 3. 组件使用
- 在组件中使用 `useMemo` 优化性能
- 使用 `useEffect` 处理副作用（如 AppKit 初始化）
- 保持组件代码简洁

### 4. Provider 嵌套
- QueryClientProvider 必须在 WagmiProvider 外层
- 使用静态创建的 QueryClient（通过 useMemo）
- 确保正确的嵌套顺序

## 常见问题

### Q: 为什么需要 React Query？
A: Wagmi v2 内部使用 React Query 管理数据，因此 QueryClientProvider 必须在 WagmiProvider 外层。

### Q: WagmiConfig 可以是静态配置吗？
A: 可以。通过 `useMemo` 在组件初始化时创建，确保只创建一次。

### Q: 为什么将初始化逻辑提取到 init.ts？
A: 
- 提高代码可维护性
- 便于单元测试
- 保持组件代码简洁
- 遵循单一职责原则

## 扩展指南

### 添加新网络
在 `config.ts` 中：
```typescript
import { bsc, avalanche } from '@reown/appkit/networks'

export const SUPPORTED_NETWORKS = [
  mainnet, 
  sepolia, 
  polygon, 
  arbitrum, 
  optimism,
  bsc,
  avalanche
]
```

### 自定义主题
在 `config.ts` 中修改 `APPKIT_THEME`：
```typescript
export const APPKIT_THEME = {
  themeMode: 'light' as const,
  themeVariables: {
    '--w3m-accent': '#your-color',
    // ... 更多变量
  },
}
```

### 调整 QueryClient 配置
在 `init.ts` 中修改 `createQueryClient`：
```typescript
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10 * 60 * 1000, // 调整缓存时间
        // ... 更多配置
      },
    },
  })
}
```
