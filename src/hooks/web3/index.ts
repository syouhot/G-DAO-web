/**
 * Web3 Hooks 统一导出
 * 单一职责：提供 Web3 相关 Hooks 的统一入口
 */
export { useWeb3Account } from './useWeb3Account'
export { useAccountBalance } from './useBalance'
export { useWallet } from './useWallet'
export { useRedEnvelope } from './useRedEnvelope'
export { useStaking, STAKING_TYPES, MIN_STAKING_THRESHOLDS } from './useStaking'
export { useWalletInfo } from './useWalletInfo'
export { useAutoAuth } from './useAutoAuth'
export { useAutoSwitchChain } from './useAutoSwitchChain'
export { useUser } from './useUser'
export { useAppKitWallet } from './useAppKitWallet'
export { usePaymentCheck } from './usePaymentCheck'
export { useRewardClaim } from './useRewardClaim'
export { useGetRule } from './useGetRule'
export type { Position } from './useStaking'
export type { WalletInfo } from './useWalletInfo'
export type { AutoAuthStatus, AutoAuthConfig } from './useAutoAuth'
export type { AutoSwitchChainConfig } from './useAutoSwitchChain'
export type { UseUserReturn } from './useUser'
export type { UseAppKitWalletReturn } from './useAppKitWallet'
export type { PaymentCheckOptions, PaymentCheckResult } from './usePaymentCheck'
export type { ClaimRewardParams, UseRewardClaimReturn } from './useRewardClaim'

