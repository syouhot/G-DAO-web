/**
 * AppKit 钱包 Hook
 * 单一职责：整合 AppKit 钱包相关的所有功能和状态
 * 
 * 功能：
 * - 钱包连接状态
 * - 账户信息
 * - 余额查询
 * - 认证相关方法
 */
import { useCallback } from 'react';
import { useAppKitAccount, useAppKit } from '@reown/appkit/react';
import { useDisconnect } from '@reown/appkit/react';
import { useAccount, useChainId, useBalance } from 'wagmi';
import { useWeb3Account } from './useWeb3Account';
import { useAccountBalance } from './useBalance';
import { authApiService } from '@/service/authApi';
import { useClearStoreAll } from './useClearStoreAll';



/**
 * AppKit 钱包 Hook 返回值
 */
export interface UseAppKitWalletReturn {
  // 状态
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  address: string | undefined;
  isConnected: boolean;
  balance: bigint | undefined;
  chainId: number | undefined;
  
  // 操作
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  switchNetwork: (chainId: number) => Promise<void>;
  logout: () => Promise<void>;
  getNonceWithMessage: (referralCode?: string) => Promise<{ nonce: string; message: string }>;
}

/**
 * AppKit 钱包 Hook
 * 
 * 整合 AppKit 和 Wagmi 的功能，提供统一的钱包接口
 */
export const useAppKitWallet = (): UseAppKitWalletReturn => {
  // 使用 AppKit hooks
  const account = useAppKitAccount();
  const { open } = useAppKit();
  const { disconnect: appKitDisconnect } = useDisconnect();
  
  const { clearStoreAll } = useClearStoreAll();
  // 使用 Wagmi hooks
  const { isConnecting, isConnected: wagmiIsConnected } = useAccount();
  const chainId = useChainId();
  const { address: wagmiAddress } = useAccount();
  const { data: balanceData } = useBalance({
    address: wagmiAddress,
    query: {
      enabled: !!wagmiAddress,
    },
  });
  
  // 使用自定义 hooks
  const { address: web3Address } = useWeb3Account();
  
  // 确定实际使用的地址（优先使用 AppKit 的地址）
  const address = account.address || wagmiAddress || web3Address;
  const isConnected = account.isConnected ?? wagmiIsConnected;
  const isLoading = isConnecting || account.isConnecting;
  const balance = balanceData?.value;
  
  // 检查认证状态（注意：getAuthStatus 现在是异步的，但这里需要同步返回值）
  // 为了保持兼容性，这里只检查 token 是否存在，不进行实际验证
  const checkAuthStatus = useCallback((): boolean => {
    try {
      // 由于 getAuthStatus 现在是异步的，这里只做简单的 token 存在性检查
      // 实际验证会在需要时通过异步调用进行
      const { getCookie } = require('@/utils/cookie');
      const token = getCookie('wallet_auth_token');
      return !!token;
    } catch {
      return false;
    }
  }, []);
  
  const isAuthenticated = checkAuthStatus();
  
  // 连接钱包
  const connect = useCallback(async () => {
    try {
      open();
    } catch (error: any) {
      const errorMessage = error?.message || '连接钱包失败';
      console.error('useAppKitWallet: 连接钱包失败:', error);
      throw new Error(errorMessage);
    }
  }, [open]);
  
  // 断开连接
  const disconnect = useCallback(async () => {
    try {
      await appKitDisconnect();
      await clearStoreAll()
    } catch (error: any) {
      const errorMessage = error?.message || '断开连接失败';
      console.error('useAppKitWallet: 断开连接失败:', error);
      throw new Error(errorMessage);
    }
  }, [appKitDisconnect]);
  
  // 切换网络
  const switchNetwork = useCallback(async (targetChainId: number) => {
    try {
      // 使用 AppKit 的 switchNetwork 方法
      // 注意：这需要从 AppKit 获取 switchNetwork 方法
      // 如果 AppKit 没有提供，可以使用 wagmi 的 switchChain
      console.log('useAppKitWallet: 切换网络到:', targetChainId);
      // TODO: 实现实际的网络切换逻辑
    } catch (error: any) {
      const errorMessage = error?.message || '切换网络失败';
      console.error('useAppKitWallet: 切换网络失败:', error);
      throw new Error(errorMessage);
    }
  }, []);
  
  // 登出
  const logout = useCallback(async () => {
    try {
      authApiService.logout();
    } catch (error: any) {
      const errorMessage = error?.message || '登出失败';
      console.error('useAppKitWallet: 登出失败:', error);
      throw new Error(errorMessage);
    }
  }, []);
  
  // 获取 nonce 和消息
  const getNonceWithMessage = useCallback(async (referralCode?: string) => {
    try {
      if (!address) {
        throw new Error('钱包未连接');
      }
      const result = await authApiService.getNonceWithMessage(address, referralCode);
      return {
        nonce: result.nonce,
        message: result.message,
      };
    } catch (error: any) {
      const errorMessage = error?.message || '获取 nonce 失败';
      console.error('useAppKitWallet: 获取 nonce 失败:', error);
      throw new Error(errorMessage);
    }
  }, [address]);
  
  return {
    // 状态
    isLoading,
    error: null, // 可以从各个 hooks 中收集错误
    isAuthenticated,
    address: address as string | undefined,
    isConnected,
    balance,
    chainId,
    
    // 操作
    connect,
    disconnect,
    switchNetwork,
    logout,
    getNonceWithMessage,
  };
};
