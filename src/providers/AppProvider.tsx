import React, { createContext, useContext, ReactNode, useMemo, useCallback, useState } from 'react';
import { useAppKitWallet } from '@/hooks/web3/useAppKitWallet';
import { useUser } from '@/hooks/web3/useUser';

// 全局应用状态接口
interface AppState {
  // 钱包相关状态
  wallet: {
    isLoading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    address: string | `0x${string}` | null | undefined;
    isConnected: boolean;
    chainId: number | null;
    formattedAddress: string | null;
    formattedBalance: string | null;
  };
  // 用户相关状态
  user: {
    userProfile: any;
    referralCode: string | null;
    isLoading: boolean;
    directReferrals: number;
  };
  // 应用全局状态
  app: {
    isLoading: boolean;
    theme: 'light' | 'dark';
    language: 'zh' | 'en';
  };
  //首页资产总价值显示
  homePage: {
    isShow: boolean; //首页资产总价值显示
  };
  //邀请码
  refCode: string | null;
}

// 全局应用操作接口
interface AppActions {
  // 用户相关操作
  refreshUserInfo: (address: string) => Promise<void>;
  getUserInfo: (address: string) => Promise<void>;
  // 主题相关操作
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  // 语言相关操作
  setLanguage: (language: 'zh' | 'en') => void;
  setRefCode: (refCode: string) => void;
  setHomePageAllAmountIsShow: (isShow: boolean) => void;
  getHomePageAllAmountIsShow: () => boolean;
}

// 全局应用上下文接口
interface AppContextType {
  state: AppState;
  actions: AppActions;
}

// 全局应用上下文
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider组件属性
interface AppProviderProps {
  children: ReactNode;
}

// 全局应用Provider组件
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  // 直接使用 useAppKitWallet hook 获取钱包状态
  const { 
    isLoading: walletLoading, 
    error, 
    isAuthenticated, 
    address, 
    isConnected,
    chainId,
    balance
  } = useAppKitWallet();
  
  // 格式化地址和余额（从AppKit状态计算）
  const formattedAddress = useMemo(() => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, [address]);
  
  const formattedBalance = useMemo(() => {
    if (!balance) return '0.00';
    const balanceValue = parseFloat(balance) / 1e18;
    if (balanceValue === 0) return '0';
    if (balanceValue < 0.001) return '< 0.001';
    return balanceValue.toFixed(4);
  }, [balance]);
  
  const { 
    userProfile, 
    referralCode, 
    isLoading: userLoading,
    getUserInfo,
    refreshUserInfo
  } = useUser();

  // 构建全局状态
  const appState: AppState = useMemo(() => ({
    wallet: {
      isLoading: walletLoading,
      error: error || null,
      isAuthenticated,
      address,
      isConnected,
      chainId: chainId || null,
      formattedAddress,
      formattedBalance,
    },
    user: {
      userProfile,
      referralCode,
      isLoading: userLoading,
      directReferrals: userProfile?.direct_referrals || 0,
    },
    app: {
      isLoading: walletLoading || userLoading,
      theme: 'light', // 默认主题
      language: 'zh', // 默认语言
    },
    homePage: {
      isShow: true, //首页资产总价值显示
    },
    //邀请码
    refCode:""
  }), [
    walletLoading,
    error,
    isAuthenticated,
    address,
    isConnected,
    chainId,
    formattedAddress,
    formattedBalance,
    userProfile,
    referralCode,
    userLoading,
  ]);

  // 构建全局操作
  const appActions: AppActions = useMemo(() => ({
    refreshUserInfo: async (address: string) => {
      try {
        await refreshUserInfo(address);
      } catch (error) {
        console.error('刷新用户信息失败:', error);
      }
    },
    getUserInfo: async (address: string) => {
      try {
        await getUserInfo(address);
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    },
    toggleTheme: () => {
      // 切换主题的逻辑
      console.log('切换主题');
    },
    setTheme: (theme: 'light' | 'dark') => {
      // 设置主题的逻辑
      console.log('设置主题:', theme);
    },
    setLanguage: (language: 'zh' | 'en') => {
      // 设置语言的逻辑
      console.log('设置语言:', language);
    },
    setRefCode: (refCode: string) => {
      // 设置邀请码的逻辑
      appState.refCode = refCode;
    },
    setHomePageAllAmountIsShow: (isShow: boolean) => {
      // 设置首页资产总价值显示的逻辑
      appState.homePage.isShow = isShow;
    },
    getHomePageAllAmountIsShow: () => {
      // 获取首页资产总价值显示的逻辑
      return appState.homePage.isShow;
    },
  }), [refreshUserInfo, getUserInfo]);
  const contextValue: AppContextType = useMemo(() => ({
    state: appState,
    actions: appActions,
  }), [appState, appActions]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// 自定义hook用于访问全局状态
export const useAppState = (): AppState => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context.state;
};

// 自定义hook用于访问全局操作
export const useAppActions = (): AppActions => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppActions must be used within an AppProvider');
  }
  return context.actions;
};

// 自定义hook用于访问完整的全局上下文
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// 导出类型
export type { AppState, AppActions, AppContextType };
