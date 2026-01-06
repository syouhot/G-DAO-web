# WagmiAdapter 状态同步说明

## 架构说明

`WagmiAdapter` 作为 AppKit 和 wagmi 之间的桥梁，负责状态同步。两者共享同一个 wagmi config：`wagmiAdapter.wagmiConfig`。

## 关键点

### 1. 共享 Config

```typescript
// 创建 WagmiAdapter
const wagmiAdapter = new WagmiAdapter({
  networks: SUPPORTED_NETWORKS,
  projectId: PROJECT_ID,
})

// 获取共享的 wagmi config
const wagmiConfig = wagmiAdapter.wagmiConfig

// AppKit 和 WagmiProvider 使用同一个 config
<WagmiProvider config={wagmiConfig}>
  {/* AppKit 通过 wagmiAdapter 自动同步 */}
</WagmiProvider>
```

### 2. 状态同步机制

- **AppKit 连接** → WagmiAdapter 同步 → wagmi 状态更新
- **wagmi 连接** → WagmiAdapter 同步 → AppKit 状态更新
- 两者共享同一个连接器实例

### 3. 在自动认证中的使用

由于状态是同步的，我们只需要：

1. **使用 wagmi 的 `useAccount`** 获取连接状态
2. **不需要等待同步**，因为 WagmiAdapter 已经处理了
3. **直接使用 `useSignMessage`**，因为连接器状态已经同步

## 代码实现

### 获取 Wagmi Config

```typescript
// src/lib/web3/init.ts
export const getWagmiConfigFromAdapter = (adapter: WagmiAdapter) => {
  // 直接使用 wagmiAdapter.wagmiConfig
  const adapterAny = adapter as unknown as { wagmiConfig?: unknown }
  
  if (adapterAny.wagmiConfig && typeof adapterAny.wagmiConfig === 'object') {
    return adapterAny.wagmiConfig
  }
  
  // 向后兼容...
}
```

### 自动认证中的使用

```typescript
// src/hooks/web3/useAutoAuth.ts
const { isConnected: wagmiIsConnected, connector } = useAccount()

// 由于状态同步，如果 wagmiIsConnected 为 true，连接器应该已经就绪
if (!wagmiIsConnected || !connector) {
  throw new Error('钱包连接器未连接')
}

// 直接使用签名，不需要等待同步
signature = await signMessageAsync({ message })
```

## 优势

1. **状态一致性**: AppKit 和 wagmi 状态自动同步
2. **简化逻辑**: 不需要复杂的等待和同步逻辑
3. **可靠性**: WagmiAdapter 负责处理所有同步细节
4. **性能**: 减少不必要的等待和检查

## 注意事项

1. **确保使用共享的 config**: 必须使用 `wagmiAdapter.wagmiConfig`
2. **信任状态同步**: 如果 `wagmiIsConnected` 为 true，可以信任连接器已就绪
3. **错误处理**: 仍然需要处理 `ConnectorNotConnectedError`，但这种情况应该很少发生

