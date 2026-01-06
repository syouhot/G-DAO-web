import React, { ReactNode, useMemo } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider } from '@tanstack/react-query';
import { AppKitProvider } from '@reown/appkit/react';
import { wagmiAdapter, queryClient, getCustomBscTestnetNetwork, getCustomBscNetwork } from '../config/appkit';
import { PROJECT_ID, getCurrentConfig } from '../config/environment';
import type { AppKitNetwork } from '@reown/appkit/networks';
import { AppProvider } from './AppProvider';

// Provider组件属性
interface UnifiedProviderProps {
  children: ReactNode;
}

// 统一的 Provider 组件
// Provider 嵌套顺序：
// 1. QueryClientProvider (最外层，Wagmi 依赖 React Query)
// 2. WagmiProvider (中间层，使用 wagmiAdapter.wagmiConfig)
// 3. AppKitProvider (内层，通过 WagmiAdapter 集成)
// 4. AppProvider (最内层，提供应用全局状态和操作)
export const UnifiedProvider: React.FC<UnifiedProviderProps> = ({ children }) => {
  // 使用 useMemo 缓存配置，避免每次渲染都重新计算
  // 环境配置在构建时确定，不会在运行时改变
  const config = useMemo(() => getCurrentConfig(), []);
  const { defaultChainId } = config;
  
  // 缓存网络配置，避免每次渲染都创建新对象
  const customBscTestnet = useMemo(() => getCustomBscTestnetNetwork(), []);
  const customBsc = useMemo(() => getCustomBscNetwork(), []);
  const defaultNetwork = useMemo(() => 
    defaultChainId === 56 ? customBsc : customBscTestnet,
    [defaultChainId, customBsc, customBscTestnet]
  );
  
  // 缓存网络数组，避免每次渲染都创建新数组
  const networks = useMemo<[AppKitNetwork, ...AppKitNetwork[]]>(
    () => [customBscTestnet, customBsc],
    [customBscTestnet, customBsc]
  );
  
  // 缓存 metadata 对象，避免每次渲染都创建新对象
  const metadata = useMemo(() => ({
    name: "GBC Mobile",
    description: "WEB3.0 价值互联网的落地应用",
    url: window.location.origin,
    icons: [`${window.location.origin}/favicon.png`]
  }), []);
  
  // 缓存 themeVariables 对象
  const themeVariables = useMemo(() => ({
    "--w3m-color-mix": "#4D9AE2",
    "--w3m-color-mix-strength": 40,
    "--w3m-accent": "#4D9AE2",
    "--w3m-border-radius-master": "8px"
  }), []);
  
  // 缓存 features 对象
  const features = useMemo(() => ({
    analytics: false,
    email: false
  }), []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiAdapter.wagmiConfig}>
        <AppKitProvider
          adapters={[wagmiAdapter]}
          defaultNetwork={defaultNetwork}
          networks={networks}
          projectId={PROJECT_ID}
          metadata={metadata}
          themeMode="light"
          themeVariables={themeVariables}
          features={features}
          debug={true}
        >
          <AppProvider>
            {children}
          </AppProvider>
        </AppKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  );
};

// UnifiedProvider 仅负责 Provider 的嵌套
// 具体的 hooks 和状态管理请使用 hooks/web3 中的 hooks
