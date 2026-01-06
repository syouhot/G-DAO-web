import React, { createContext, useContext, ReactNode, useMemo, useCallback } from 'react';
import { useWallet, useWalletAuth } from '../hooks';
import { useClearStoreAll } from '../hooks/web3/useClearStoreAll';
// 钱包状态接口
interface WalletState {
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  address: string | null;
  isConnected: boolean;
  balance: string | null;
  network: string | null;
}

// 钱包操作接口
interface WalletActions {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  authenticate: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  switchNetwork: (networkId: string) => Promise<void>;
}

// 钱包上下文接口
interface WalletContextType {
  state: WalletState;
  actions: WalletActions;
}

// 创建钱包上下文
const WalletContext = createContext<WalletContextType | undefined>(undefined);

// Provider组件属性
interface WalletProviderProps {
  children: ReactNode;
}

// 钱包Provider组件
export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  // 使用现有的hooks
  const { 
    isLoading, 
    error, 
    isAuthenticated, 
    address, 
    isConnected 
  } = useWallet();
  const { clearStoreAll } = useClearStoreAll();
  
  const { 
    authenticate, 
    logout 
  } = useWalletAuth();

  // 构建钱包状态
  const walletState: WalletState = useMemo(() => ({
    isLoading,
    error,
    isAuthenticated,
    address,
    isConnected,
    balance: null, // 可以从其他hook获取
    network: null, // 可以从其他hook获取
  }), [isLoading, error, isAuthenticated, address, isConnected]);

  // 构建钱包操作
  const walletActions: WalletActions = useMemo(() => ({
    connect: async () => {
      // 连接钱包的逻辑
      console.log('Connecting wallet...');
    },
    disconnect: async () => {
      try {
        await logout();
        await clearStoreAll();
        console.log('Wallet disconnected');
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    },
    authenticate: async () => {
      try {
        if (address) {
          await authenticate(address);
        }
      } catch (error) {
        console.error('Authentication error:', error);
      }
    },
    refreshBalance: async () => {
      // 刷新余额的逻辑
      console.log('Refreshing balance...');
    },
    switchNetwork: async (networkId: string) => {
      // 切换网络的逻辑
      console.log('Switching to network:', networkId);
    },
  }), [address, authenticate, logout]);

  const contextValue: WalletContextType = useMemo(() => ({
    state: walletState,
    actions: walletActions,
  }), [walletState, walletActions]);

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
};

// 自定义hook用于访问钱包状态和操作
export const useWalletContext = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWalletContext must be used within a WalletProvider');
  }
  return context;
};

// 导出类型
export type { WalletState, WalletActions, WalletContextType };
