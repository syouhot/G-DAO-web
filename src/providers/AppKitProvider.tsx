import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider } from '@tanstack/react-query';
import { AppKitProvider } from '@reown/appkit/react';
import { useAppKitWallet } from '@/hooks/web3/useAppKitWallet';
import { wagmiAdapter, queryClient, getCustomBscTestnetNetwork, getCustomBscNetwork } from '../config/appkit';
import { PROJECT_ID } from '../config/environment';
import type { AppKitNetwork } from '@reown/appkit/networks';

// 钱包状态接口
interface AppKitWalletState {
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  address: string | null;
  isConnected: boolean;
  balance: string | null;
  network: string | null;
}

// 钱包操作接口
interface AppKitWalletActions {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  authenticate: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  switchNetwork: (networkId: string) => Promise<void>;
}

// 钱包上下文接口
interface AppKitWalletContextType {
  state: AppKitWalletState;
  actions: AppKitWalletActions;
}

// 创建钱包上下文
const AppKitWalletContext = createContext<AppKitWalletContextType | undefined>(undefined);

// Provider组件属性
interface AppKitWalletProviderProps {
  children: ReactNode;
}

// AppKit 钱包 Provider 组件 - 遵循官方推荐结构
export const AppKitWalletProvider: React.FC<AppKitWalletProviderProps> = ({ children }) => {
  // 使用 useMemo 缓存配置，避免每次渲染都重新计算
  // 环境配置在构建时确定，不会在运行时改变
  const customBscTestnet = useMemo(() => getCustomBscTestnetNetwork(), []);
  const customBsc = useMemo(() => getCustomBscNetwork(), []);
  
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
    <AppKitProvider
      adapters={[wagmiAdapter]}
      defaultNetwork={customBscTestnet}
      networks={networks}
      projectId={PROJECT_ID}
      metadata={metadata}
      themeMode="light"
      themeVariables={themeVariables}
      features={features}
      debug={true}
    >
      <WagmiProvider config={wagmiAdapter.wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <AppKitWalletContextProvider>
            {children}
          </AppKitWalletContextProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </AppKitProvider>
  );
};

// 内部上下文 Provider
const AppKitWalletContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 使用 AppKit hooks
  const { 
    isLoading, 
    error, 
    isAuthenticated, 
    address, 
    isConnected,
    balance,
    chainId,
    connect,
    disconnect,
    switchNetwork
  } = useAppKitWallet();
  
  // 认证相关方法从 useAppKitWallet 获取
  const { 
    logout,
    getNonceWithMessage
  } = useAppKitWallet();

  // 构建钱包状态
  const walletState: AppKitWalletState = useMemo(() => ({
    isLoading,
    error,
    isAuthenticated,
    address: address || null,
    isConnected,
    balance: balance?.toString() || null,
    network: chainId?.toString() || null,
  }), [isLoading, error, isAuthenticated, address, isConnected, balance, chainId]);

  // 构建钱包操作
  const walletActions: AppKitWalletActions = useMemo(() => ({
    connect: async () => {
      try {
        await connect();
        console.log('AppKit wallet connected');
      } catch (error) {
        console.error('AppKit connect error:', error);
        throw error;
      }
    },
    disconnect: async () => {
      try {
        await logout();
        await disconnect();
        console.log('AppKit wallet disconnected');
      } catch (error) {
        console.error('AppKit disconnect error:', error);
        throw error;
      }
    },
    authenticate: async () => {
      try {
        if (address) {
          // 获取nonce和签名消息
          await getNonceWithMessage();
          // 这里需要用户手动签名，实际实现中应该调用签名方法
          console.log('AppKit wallet authentication started');
        }
      } catch (error) {
        console.error('AppKit authentication error:', error);
        throw error;
      }
    },
    refreshBalance: async () => {
      // 刷新余额的逻辑
      console.log('Refreshing AppKit balance...');
    },
    switchNetwork: async (networkId: string) => {
      try {
        await switchNetwork(parseInt(networkId));
        console.log('AppKit network switched to:', networkId);
      } catch (error) {
        console.error('AppKit switch network error:', error);
        throw error;
      }
    },
  }), [address, getNonceWithMessage, logout, connect, disconnect, switchNetwork]);

  const contextValue: AppKitWalletContextType = useMemo(() => ({
    state: walletState,
    actions: walletActions,
  }), [walletState, walletActions]);

  return (
    <AppKitWalletContext.Provider value={contextValue}>
      {children}
    </AppKitWalletContext.Provider>
  );
};

// 自定义hook用于访问 AppKit 钱包状态和操作
export const useAppKitWalletContext = (): AppKitWalletContextType => {
  const context = useContext(AppKitWalletContext);
  if (context === undefined) {
    throw new Error('useAppKitWalletContext must be used within an AppKitWalletProvider');
  }
  return context;
};

// 导出类型
export type { AppKitWalletState, AppKitWalletActions, AppKitWalletContextType };
