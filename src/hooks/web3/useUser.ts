/**
 * 用户信息 Hook
 * 单一职责：管理用户资料和推荐码状态
 * 
 * 功能：
 * - 获取用户资料
 * - 管理推荐码
 * - 提供刷新用户信息的方法
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useWeb3Account } from './useWeb3Account';
import { userApiService, type UserProfile, type UserInfoResponse } from '../../service/userApi';

/**
 * 用户信息 Hook 返回值
 */
export interface UseUserReturn {
  userProfile: UserProfile | null;
  referralCode: string | null;
  isLoading: boolean;
  error: string | null;
  getUserInfo: (address: string) => Promise<void>;
  refreshUserInfo: (address: string) => Promise<void>;
}

/**
 * 用户信息 Hook
 * 
 * 自动根据钱包地址获取用户信息
 * 提供手动刷新和获取用户信息的方法
 */
export const useUser = (): UseUserReturn => {
  const { address, isConnected } = useWeb3Account();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * 获取用户信息
   */
  const getUserInfo = useCallback(async (walletAddress: string) => {
    // 验证钱包地址
    if (
      !walletAddress ||
      walletAddress === "undefined" ||
      typeof walletAddress !== "string"
    ) {
      console.warn('useUser: 无效的钱包地址，跳过获取用户信息');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const userInfo: UserInfoResponse = await userApiService.getUserInfo(walletAddress);
      
      setUserProfile(userInfo.user);
      setReferralCode(userInfo.has_referral_code ? userInfo.referral_code : null);
    } catch (err: any) {
      const errorMessage = err?.message || '获取用户信息失败';
      console.error('useUser: 获取用户信息失败:', err);
      setError(errorMessage);
      // 发生错误时不清空现有数据，保持之前的状态
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * 刷新用户信息
   */
  const refreshUserInfo = useCallback(async (walletAddress: string) => {
    await getUserInfo(walletAddress);
  }, [getUserInfo]);

  // 用于跟踪之前的钱包地址，检测地址变化
  const previousAddressRef = useRef<string | undefined>(undefined);

  // 当钱包地址变化时，自动获取用户信息
  useEffect(() => {
    const previousAddress = previousAddressRef.current;
    const isAddressChanged = previousAddress && previousAddress !== address;

    if (address && isConnected) {
      // 如果地址发生变化，先清空旧数据，避免显示错误的用户信息
      if (isAddressChanged) {
        console.log('🔄 检测到钱包地址变化，清空旧的用户数据');
        console.log(`  旧地址: ${previousAddress}`);
        console.log(`  新地址: ${address}`);
        setUserProfile(null);
        setReferralCode(null);
        setError(null);
      }
      
      // 更新地址记录
      previousAddressRef.current = address;
      
      // 获取新地址的用户信息
      getUserInfo(address);
    } else {
      // 未连接时清空用户信息和地址记录
      previousAddressRef.current = undefined;
      setUserProfile(null);
      setReferralCode(null);
      setError(null);
    }
  }, [address, isConnected, getUserInfo]);

  return {
    userProfile,
    referralCode,
    isLoading,
    error,
    getUserInfo,
    refreshUserInfo,
  };
};
