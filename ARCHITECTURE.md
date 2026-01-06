# 项目架构文档

## 架构概述

本项目采用分层架构，遵循单一职责原则（SRP），将 Web3 集成、状态管理、UI 组件等关注点清晰分离。

## 技术栈

- **@reown/appkit** - 钱包连接 UI 和 SDK
- **@reown/appkit-adapter-wagmi** - AppKit 与 Wagmi 的适配器
- **wagmi** - React Hooks 用于以太坊
- **viem** - 类型安全的以太坊库
- **@tanstack/react-query** - 数据同步和缓存
- **React Router** - 路由管理
- **Material-UI** - UI 组件库
- **Tailwind CSS** - 样式框架

## 目录结构

```
src/
├── lib/                    # 核心库层
│   └── web3/              # Web3 集成层
│       ├── config.ts      # 配置管理
│       ├── adapter.ts     # Wagmi Adapter
│       ├── appkit.ts      # Reown AppKit
│       ├── query.ts       # React Query 配置
│       └── index.ts       # 统一导出
│
│
├── hooks/                 # React Hooks 层
│   └── web3/              # Web3 相关 Hooks
│       ├── useAppKit.ts   # AppKit 集成 Hook
│       ├── useBalance.ts  # 余额查询 Hook
│       ├── useWallet.ts   # 钱包综合 Hook
│       └── index.ts       # 统一导出
│
├── providers/             # Provider 组件层
│   └── Web3Provider.tsx   # Web3 Provider 包装
│
├── components/            # UI 组件层
│   └── Layout.tsx         # 布局组件
│
├── pages/                 # 页面组件层
│   └── HomePage.tsx       # 首页
│
└── utils/                 # 工具函数层
    ├── format.ts          # 格式化工具
    └── constants.ts       # 常量定义
```

## 架构层次说明

### 1. 核心库层 (lib/)

**职责：** 提供 Web3 基础设施和配置

- **单一职责：** 每个模块只负责一个特定功能
- **无副作用：** 纯函数和配置，不包含业务逻辑
- **可测试：** 易于单元测试

**模块：**
- `config.ts` - 配置管理
- `adapter.ts` - Wagmi Adapter 初始化
- `appkit.ts` - Reown AppKit 初始化
- `query.ts` - React Query 配置


### 3. Hooks 层 (hooks/)

**职责：** 提供 React Hooks 集成 Web3 功能

- **单一职责：** 每个 Hook 只负责一个功能
- **组合模式：** useWallet 组合其他 Hooks
- **官方 Hooks：** 使用 @reown/appkit 和 wagmi 官方提供的 hooks

**Hooks：**
- `useAppKit` - AppKit 连接状态
- `useAccountBalance` - 余额查询
- `useWallet` - 钱包综合功能

### 4. Provider 层 (providers/)

**职责：** 提供 React Context Provider

- **Web3Provider：** 包装 Wagmi 和 React Query Provider
- **单一职责：** 只负责 Provider 的组装
- **最佳实践：** QueryClientProvider 在外层，WagmiProvider 在内层
- **AppKit 集成：** 通过 WagmiAdapter 自动集成，无需额外 Provider

### 5. UI 组件层 (components/ & pages/)

**职责：** 展示 UI 和用户交互

- **组件：** 可复用的 UI 组件
- **页面：** 页面级组件
- **使用 Hooks：** 通过 Hooks 获取数据和状态

## 数据流

```
@reown/appkit + @reown/appkit-adapter-wagmi
    ↓
WagmiAdapter (桥接 AppKit 和 Wagmi)
    ↓
WagmiProvider (提供 Wagmi 上下文)
    ↓
Web3 Hooks (useWeb3Account, useBalance)
    ↓
React Components (使用 Hooks)
```

## Provider 层次结构

```
QueryClientProvider (最外层)
    ↓
WagmiProvider (中间层，依赖 React Query)
    ↓
AppKit (通过 WagmiAdapter 集成，无需 Provider)
    ↓
应用组件
```

**关键点：**
- QueryClientProvider 必须在 WagmiProvider 外层（Wagmi 依赖 React Query）
- AppKit 通过 WagmiAdapter 自动集成，无需额外的 Provider 包装
- WagmiAdapter 提供 wagmi config，直接用于 WagmiProvider

## 设计原则

### 1. 单一职责原则 (SRP)

每个模块、函数、Hook 只负责一个功能：
- `config.ts` 只负责配置
- `adapter.ts` 只负责 Adapter 初始化
- `useWeb3Account` 只负责账户状态
- `useBalance` 只负责余额查询

### 2. 关注点分离

- **配置层：** 管理配置
- **集成层：** 初始化 SDK
- **Hooks 层：** 提供 React 集成（使用官方 hooks）
- **UI 层：** 展示和交互

### 3. 依赖倒置

- UI 组件依赖 Hooks，不直接依赖 SDK
- Hooks 组合官方 hooks，提供统一接口

### 4. 可测试性

- 每个模块都可以独立测试
- 纯函数易于测试
- Mock 友好

## 状态管理策略

### React Query + 官方 Hooks

- **React Query：** 管理服务器状态（余额、交易等）
- **官方 Hooks：** 使用 @reown/appkit 和 wagmi 官方提供的 hooks
- **直接使用：** 组件直接使用官方 hooks，无需额外的状态管理

### 数据流

1. 官方 Hooks 获取数据（@reown/appkit/react, wagmi）
2. 自定义 Hooks 组合官方 Hooks
3. 组件通过自定义 Hooks 访问状态

## 最佳实践

1. **使用 Hooks：** 优先使用自定义 Hooks，组合官方 hooks
2. **官方优先：** 优先使用 @reown/appkit 和 wagmi 官方提供的 hooks
3. **单一职责：** 每个文件只做一件事
4. **类型安全：** 使用 TypeScript 确保类型安全
5. **错误处理：** 在 Hooks 层处理错误

## 扩展指南

### 添加新的 Web3 功能

1. 在 `lib/web3/` 中添加配置（如需要）
2. 在 `hooks/web3/` 中添加新的 Hook
3. 在 `store/` 中添加状态（如需要）
4. 在组件中使用新 Hook


## 示例：添加新的 Hook

```typescript
// hooks/web3/useTransaction.ts
export const useTransaction = () => {
  const { address } = useAccount()
  // 实现交易逻辑
  return { sendTransaction, isLoading }
}
```

```typescript
// hooks/web3/index.ts
export { useTransaction } from './useTransaction'
```

```typescript
// 在组件中使用
import { useTransaction } from '@/hooks/web3'
```

