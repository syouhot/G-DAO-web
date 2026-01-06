import type { ProfileResponse } from '../service/authApi';
import { STAKING_TYPES } from '../hooks/web3/useStaking';
import type { Position } from '../hooks/web3/useStaking';

/**
 * 商户身份状态
 */
export type MerchantStatus = 'none' | 'pending' | 'active';

/**
 * 商户身份判断结果
 */
export interface MerchantIdentityResult {
  status: MerchantStatus;
  isMerchant: boolean;
  isPending: boolean;
  isActive: boolean;
}

/**
 * 判断商户身份
 * 判断依据：
 * 1. roles中包含name为"merchant"的数据
 * 2. recommender_id（审核人的id）存在而auditor_id（通过人id）不存在，则为申请中
 * 3. recommender_id与auditor_id都存在且商户质押已生效则是商户身份
 * 
 * @param profile 用户profile数据
 * @param positions 用户质押仓位数据
 * @returns 商户身份判断结果
 */
export function checkMerchantIdentity(
  profile: ProfileResponse | null,
  positions: Position[] = []
): MerchantIdentityResult {
  // 默认返回非商户状态
  const defaultResult: MerchantIdentityResult = {
    status: 'none',
    isMerchant: false,
    isPending: false,
    isActive: false,
  };

  // 如果没有profile数据，返回默认结果
  if (!profile || !profile.roles) {
    return defaultResult;
  }

  // 查找roles中name为"merchant"的角色
  const merchantRole = profile.roles.find(role => {
    const normalizedName = role.name.toLowerCase().replace(/[-_]/g, '_');
    return normalizedName === 'merchant';
  });

  // 如果没有找到merchant角色，返回默认结果
  if (!merchantRole) {
    return defaultResult;
  }

  // 获取recommender_id和auditor_id
  const recommenderId = merchantRole.recommender_id;
  const auditorId = merchantRole.auditor_id;

  // 判断是否有审核人id但没有通过人id（申请中）
  const hasRecommender = Number(recommenderId) !== 0;
  const hasAuditor = Number(auditorId) !== 0;

  // 检查商户质押是否已生效
  const merchantPosition = positions.find(p => p.typeId === STAKING_TYPES.MERCHANT);
  const isStakingActive = merchantPosition !== undefined && merchantPosition.amount > 0n;

  // 判断逻辑：
  // 1. 如果有审核人id但没有通过人id，则为申请中
  if (hasRecommender && !hasAuditor) {
    return {
      status: 'pending',
      isMerchant: true,
      isPending: true,
      isActive: false,
    };
  }

  // 2. 如果审核人id和通过人id都存在，且商户质押已生效，则是商户身份
  if (hasRecommender && hasAuditor && isStakingActive) {
    return {
      status: 'active',
      isMerchant: true,
      isPending: false,
      isActive: true,
    };
  }

  // 3. 其他情况（有merchant角色但不符合上述条件）
  return {
    status: 'none',
    isMerchant: true,
    isPending: false,
    isActive: false,
  };
}
