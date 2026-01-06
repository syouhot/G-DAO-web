import { apiService } from "./api";
import { API_ENDPOINTS } from "../config/api";
import type { ApiResponse } from "./api";
import { formatFromWei } from "../utils/format";
import { formatUnits, parseUnits } from "viem";
import { publicApiService } from "./publicApi";

// 用户相关的类型定义

// 区块链信息类型
export interface BlockchainInfo {
  claimable_tokens: string;
  claimed_tokens: string;
  next_release_time: string;
  total_tokens: string;
}

// 新用户信息接口的响应类型
export interface UserInfoResponse {
  blockchain_info: BlockchainInfo;
  has_referral_code: boolean;
  referral_code: string;
  user: UserProfile;
}

// 原有用户资料类型 (保持兼容性)
export interface UserProfile {
  id: number;
  wallet_address: string;
  nonce: string;
  username: string;
  referrer_id: number | null;
  referral_code: string;
  level: number;
  path: string;
  direct_referrals: number;
  downline_id_path: string;
  usdt_purchased: string;
  purchase_parent_id: number | null;
  purchase_left_id: number | null;
  purchase_right_id: number | null;
  purchase_level: number;
  purchase_path: string;
  total_purchased: string;
  total_tokens: string;
  left_team_purchase: string;
  right_team_purchase: string;
    avatar_url: string;
    benefit_ratio: number;
    business_role_id: number | null;
  is_purchase_root: boolean;
  purchase_downline_id_path: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  nickname?: string;
  avatar?: string;
  email?: string;
  phone?: string;
}

export interface UserBalance {
  currency: string;
  balance: string;
  available: string;
  frozen: string;
  symbol: string;
  decimals: number;
}

export interface UserAsset {
  id: string;
  tokenAddress: string;
  tokenSymbol: string;
  tokenName: string;
  tokenDecimals: number;
  balance: string;
  value: string;
  price: number;
  change24h: number;
  logo?: string;
}

export interface InviteInfo {
  inviteCode: string;
  totalInvites: number;
  activeInvites: number;
  totalReward: string;
  pendingReward: string;
  level: number;
  benefits: string[];
}

export interface UserLevel {
  level: number;
  name: string;
  description: string;
  requirements: {
    minBalance: string;
    minStake: string;
    minInvites: number;
  };
  benefits: {
    feeDiscount: number;
    rewardMultiplier: number;
    exclusiveFeatures: string[];
  };
  nextLevel?: {
    level: number;
    name: string;
    requirements: {
      minBalance: string;
      minStake: string;
      minInvites: number;
    };
  };
}

// 账户摘要响应类型（积分账户与奖励账户余额）
export interface AccountsSummaryResponse {
  // 可领取的代币数量
  claimable_token: string;
  // 可领取的 USDT 数量
  claimable_usdt: string;
  // 已释放的代币总数
  released_token_total: string;
  // 已释放的 USDT 总数
  released_total: string;
  // 总积分
  total_power: string;
  // 用户总积分
  user_total_power: string;
  // 用户已释放总额
  user_released_total: string;
  // 商户总积分
  merchant_total_power: string;
  // 商户已释放总额
  merchant_released_total: string;
}

// 奖励汇总项类型（单个奖励汇总数据）
export interface RewardsSummaryItem {
  // 对碰积分总额
  binary_point_total: string;
  // 可领取的代币数量
  claimable_token: string;
  // 可领取的 USDT 数量
  claimable_usdt: string;
  // 全网分红总额
  global_dividend_total: string;
  // 商户释放总额
  merchant_release_total: string;
  // 平台俱乐部奖励总额
  platform_club_total: string;
  // 平台创客奖励总额
  platform_creator_total: string;
  // 平台首席耕耘者奖励总额
  platform_node_big_total: string;
  // 平台核心耕耘者奖励总额
  platform_node_mid_total: string;
  // 平台高级耕耘者奖励总额
  platform_node_small_total: string;
  // 平台服务商奖励总额
  platform_service_total: string;
  // 直接返利总额
  rebate_direct_total: string;
  // 返利总额
  rebate_total: string;
  // 已释放的代币总数
  released_token_total: string;
  // 用户释放总额
  user_release_total: string;
}

// 奖励汇总响应类型（可领取余额与各类奖励汇总）
// 直接返回 RewardsSummaryItem 对象
export type RewardsSummaryResponse = RewardsSummaryItem;

// 奖励记录项类型（单个奖励记录）
export interface RewardRecordItem {
  id: number;
  user_id: number;
  type: string; // 奖励类型
  claim_type: number; // 资产类型：1=USDT, 2=Token
  amount: number | string; // 奖励金额（已转换为正常单位，claim_type 为 2 时已换算为 USDT）
  amount_wei?: string; // 原始 wei 单位字符串（用于 claim/sign 接口）
  created_at: string;
  updated_at: string;
}

// 奖励记录列表响应类型
export type RewardsListAllResponse = RewardRecordItem[];

// 积分记录项类型
export interface PowerRecordItem {
  id: number;
  after_amount: string;
  amount: string;
  before_amount: string;
  created_at: string;
  power_type: string; // 算力类型: user(用户算力) / merchant(商户算力)
  power_type_desc: string; // 算力类型描述
  source_desc: string; // 变动原因描述
  source_type: string; // 变动原因/来源类型
  source_user_id?: number; // 来源用户ID（如适用）
  concede?: string;//让利金额
  concession_rate?: number;//让利比例
}

// 积分记录列表响应类型
export interface PowerRecordsResponse {
  page: number; // 当前页码
  size: number; // 每页数量
  total: number; // 总记录数
  records: PowerRecordItem[]; // 记录列表
}

// 昨日收益详情项类型
export interface YesterdaySummaryDetailItem {
  amount: string;
  type: string;
  type_desc: string;
}

// 昨日收益汇总响应类型
export interface YesterdaySummaryResponse {
  date: string;
  token_details: YesterdaySummaryDetailItem[];
  total_token: string;
  total_usdt: string;
  usdt_details: YesterdaySummaryDetailItem[];
}

// 奖励领取签名响应类型
export interface ClaimSignResponse {
  amount: string;
  chain_id: number;
  claim_type: number;
  contract: string;
  currency: string;
  expire_at: number;
  message_hash: string;
  nonce: string;
  signature: string;
  to: string;
  gas_limit?: string; // 可选：后端建议的 gas limit
}

// 奖励领取提交响应类型
export interface ClaimSubmitResponse {
  tx_hash?: string;
  status?: string;
  message?: string;
}

export interface ApplicationPendingItem {
  id: number;
  applicant_address: string;
  auditor_address: string;
  created_at: string;
  recommender_id: number;
  recommender_role: string;
  reviewer_id?: number;
  status: string;
  updated_at: string;
}
// 商户申请状态响应类型
export interface ApplicationPendingResponse {
  applications: ApplicationPendingItem[];
  is_merchant:boolean;
}
// 用户API服务类
export class UserApiService {
  // 获取用户信息 (新接口)
  async getUserInfo(walletAddress: string): Promise<UserInfoResponse> {
    // 验证 walletAddress 参数
    if (
      !walletAddress ||
      walletAddress === "undefined" ||
      typeof walletAddress !== "string"
    ) {
      console.error("❌ getUserInfo 收到无效的 walletAddress:", walletAddress);
      console.trace("调用栈:");
      throw new Error(`无效的钱包地址: ${walletAddress}`);
    }

    return apiService
      .get<UserInfoResponse>(
        `${API_ENDPOINTS.USER.GET_USER_INFO}/${walletAddress}`
      )
      .then((res) => res.data);
  }

  // 获取用户资料 (保持兼容性，使用新接口)
  async getProfile(): Promise<{ user: UserProfile }> {
    // 这里需要钱包地址，可以从其他地方获取或传入参数
    // 暂时保持原有接口签名，但内部使用新接口
    throw new Error(
      "getProfile 方法已废弃，请使用 getUserInfo(walletAddress) 方法"
    );
  }

  // 获取用户资料 (推荐使用)
  async getProfileByWallet(
    walletAddress: string
  ): Promise<{ user: UserProfile }> {
    const userInfo = await this.getUserInfo(walletAddress);
    return { user: userInfo.user };
  }

  // 获取用户区块链信息
  async getBlockchainInfo(walletAddress: string): Promise<BlockchainInfo> {
    const userInfo = await this.getUserInfo(walletAddress);
    return userInfo.blockchain_info;
  }

  // 获取用户代币信息
  async getUserTokens(walletAddress: string): Promise<{
    claimable: string;
    claimed: string;
    total: string;
    nextReleaseTime: Date;
  }> {
    const blockchainInfo = await this.getBlockchainInfo(walletAddress);

    return {
      claimable: blockchainInfo.claimable_tokens,
      claimed: blockchainInfo.claimed_tokens,
      total: blockchainInfo.total_tokens,
      nextReleaseTime: new Date(
        parseInt(blockchainInfo.next_release_time) * 1000
      )
    };
  }

  // 检查用户是否有推荐码
  async hasReferralCode(walletAddress: string): Promise<boolean> {
    const userInfo = await this.getUserInfo(walletAddress);
    return userInfo.has_referral_code;
  }

  // 获取用户推荐码
  async getReferralCode(walletAddress: string): Promise<string | null> {
    const userInfo = await this.getUserInfo(walletAddress);
    return userInfo.has_referral_code ? userInfo.referral_code : null;
  }

  // 更新用户资料
  async updateProfile(
    data: UpdateProfileRequest
  ): Promise<ApiResponse<UserProfile>> {
    return apiService.put<UserProfile>(API_ENDPOINTS.USER.UPDATE_PROFILE, data);
  }

  // 获取用户余额
  async getBalance(currency?: string): Promise<ApiResponse<UserBalance[]>> {
    const endpoint = currency
      ? `${API_ENDPOINTS.USER.GET_BALANCE}?currency=${currency}`
      : API_ENDPOINTS.USER.GET_BALANCE;
    const response = await apiService.get<UserBalance[]>(endpoint);
    
    // 处理余额数据：如果是智能合约返回的wei单位数据，需要除以10^18
    if (response.data && Array.isArray(response.data)) {
      response.data = response.data.map(balance => ({
        ...balance,
        balance: formatFromWei(balance.balance),
        available: formatFromWei(balance.available),
        frozen: formatFromWei(balance.frozen)
      }));
    }
    
    return response;
  }

  // 获取用户资产
  async getAssets(): Promise<ApiResponse<UserAsset[]>> {
    const response = await apiService.get<UserAsset[]>(API_ENDPOINTS.USER.GET_ASSETS);
    
    // 处理资产数据：如果是智能合约返回的wei单位数据，需要除以10^18
    if (response.data && Array.isArray(response.data)) {
      response.data = response.data.map(asset => ({
        ...asset,
        balance: formatFromWei(asset.balance),
        value: formatFromWei(asset.value),
        price: asset.price ? parseFloat(formatFromWei(asset.price)) : asset.price
      }));
    }
    
    return response;
  }

  // 获取用户等级
  async getUserLevel(): Promise<ApiResponse<UserLevel>> {
    return apiService.get<UserLevel>(API_ENDPOINTS.USER.GET_USER_LEVEL);
  }

  // 上传头像
  async uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>> {
    return apiService.uploadFile<{ avatarUrl: string }>(
      API_ENDPOINTS.USER.UPDATE_PROFILE,
      file,
      {
        type: "avatar"
      }
    );
  }

  // 获取用户统计信息
  async getUserStats(): Promise<{
    totalBalance: string;
    totalAssets: number;
    totalTransactions: number;
    totalRewards: string;
    memberSince: string;
  }> {
    // 这里可以组合多个API调用来获取统计信息
    try {
      const [balanceRes, assetsRes] = await Promise.all([
        this.getBalance(),
        this.getAssets()
      ]);

      const totalBalance =
        balanceRes.data?.reduce((sum, b) => {
          return sum + parseFloat(b.balance || "0");
        }, 0) || 0;

      return {
        totalBalance: totalBalance.toString(),
        totalAssets: assetsRes.data?.length || 0,
        totalTransactions: 0, // 需要额外的API调用
        totalRewards: "0", // 需要额外的API调用
        memberSince: new Date().toISOString() // 需要从profile获取
      };
    } catch (error) {
      throw error;
    }
  }

  // 检查用户权限
  async checkPermission(
    permission: string,
    walletAddress: string
  ): Promise<boolean> {
    try {
      const { user } = await this.getUserInfo(walletAddress);
      // 根据用户等级检查权限
      if (user.level >= 1) return true; // 基础权限
      if (permission === "premium" && user.level >= 2) return true; // 高级权限
      return false;
    } catch {
      return false;
    }
  }

  // 获取账户摘要（积分账户与奖励账户余额）
  async getAccountsSummary(): Promise<ApiResponse<AccountsSummaryResponse>> {
    try {
      const response = await apiService.get<AccountsSummaryResponse>(
        API_ENDPOINTS.USER.GET_ACCOUNTS_SUMMARY
      );
      
      // 处理账户摘要数据：如果是智能合约返回的wei单位数据，需要除以10^18
      if (response.data) {
        // 使用 formatUnits 处理 18 位小数
        const formatValue = (value: string | undefined | null): string => {
          if (!value || value === '' || value === '0') return '0';
          try {
            // 如果值已经是字符串格式的大数字，使用 parseUnits 和 formatUnits 处理
            // 先尝试解析为 BigInt，然后使用 formatUnits 转换
            const bigIntValue = BigInt(value);
            return formatUnits(bigIntValue, 18);
          } catch {
            // 如果解析失败，使用 formatFromWei 作为后备
            return formatFromWei(value);
          }
        };

        response.data = {
          ...response.data,
          claimable_token: formatValue(response.data.claimable_token),
          claimable_usdt: formatValue(response.data.claimable_usdt),
          released_token_total: formatValue(response.data.released_token_total),
          released_total: formatValue(response.data.released_total),
          total_power: formatValue(response.data.total_power),
          user_total_power: formatValue(response.data.user_total_power),
          user_released_total: formatValue(response.data.user_released_total),
          merchant_total_power: formatValue(response.data.merchant_total_power),
          merchant_released_total: formatValue(response.data.merchant_released_total)
        };
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回默认的空数据结构
      if (error?.status === 404) {
        console.warn("账户摘要接口返回 404，使用默认值");
        return {
          data: {
            claimable_token: "0",
            claimable_usdt: "0",
            released_token_total: "0",
            released_total: "0",
            total_power: "0",
            user_total_power: "0",
            user_released_total: "0",
            merchant_total_power: "0",
            merchant_released_total: "0"
          },
          message: "",
          code: 0,
          success: true
        } as ApiResponse<AccountsSummaryResponse>;
      }
      throw error;
    }
  }

  // 获取奖励汇总（可领取余额与各类奖励汇总）
  async getRewardsSummary(): Promise<ApiResponse<RewardsSummaryResponse>> {
    try {
      const response = await apiService.get<RewardsSummaryResponse>(
        API_ENDPOINTS.USER.GET_REWARDS_SUMMARY
      );
      
      // 处理奖励汇总数据：如果是智能合约返回的wei单位数据，需要除以10^18
      if (response.data) {
        response.data = {
          binary_point_total: formatFromWei(response.data.binary_point_total),
          claimable_token: formatFromWei(response.data.claimable_token),
          claimable_usdt: formatFromWei(response.data.claimable_usdt),
          global_dividend_total: formatFromWei(response.data.global_dividend_total),
          merchant_release_total: formatFromWei(response.data.merchant_release_total),
          platform_club_total: formatFromWei(response.data.platform_club_total),
          platform_creator_total: formatFromWei(response.data.platform_creator_total),
          platform_node_big_total: formatFromWei(response.data.platform_node_big_total),
          platform_node_mid_total: formatFromWei(response.data.platform_node_mid_total),
          platform_node_small_total: formatFromWei(response.data.platform_node_small_total),
          platform_service_total: formatFromWei(response.data.platform_service_total),
          rebate_direct_total: formatFromWei(response.data.rebate_direct_total),
          rebate_total: formatFromWei(response.data.rebate_total),
          released_token_total: formatFromWei(response.data.released_token_total),
          user_release_total: formatFromWei(response.data.user_release_total)
        };
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回默认的空数据结构
      if (error?.status === 404) {
        console.warn("奖励汇总接口返回 404，使用默认值");
        const defaultItem: RewardsSummaryItem = {
          binary_point_total: "0",
          claimable_token: "0",
          claimable_usdt: "0",
          global_dividend_total: "0",
          merchant_release_total: "0",
          platform_club_total: "0",
          platform_creator_total: "0",
          platform_node_big_total: "0",
          platform_node_mid_total: "0",
          platform_node_small_total: "0",
          platform_service_total: "0",
          rebate_direct_total: "0",
          rebate_total: "0",
          released_token_total: "0",
          user_release_total: "0"
        };
        return {
          data: defaultItem,
          message: "",
          code: 0,
          success: true
        } as ApiResponse<RewardsSummaryResponse>;
      }
      throw error;
    }
  }

  // 获取所有奖励记录列表
  async getRewardsListAll(): Promise<ApiResponse<RewardsListAllResponse>> {
    try {
      const response = await apiService.get<RewardsListAllResponse>(
        API_ENDPOINTS.USER.GET_REWARDS_LIST_ALL
      );
      
      // 处理奖励记录数据：amount 是字符串格式的 wei 单位数据，需要除以10^18
      if (response.data && Array.isArray(response.data)) {
        // 获取 GBC 价格用于换算
        let gbcPrice: number = 0;
        // try {
        //   const priceResponse = await publicApiService.getTokenPrice();
        //   if (priceResponse.data && priceResponse.data.price) {
        //     gbcPrice = parseFloat(priceResponse.data.price);
        //   }
        // } catch (priceError) {
        //   console.warn("获取 GBC 价格失败，使用默认价格进行换算:", priceError);
        //   // 如果获取价格失败，使用默认价格（向后兼容）
        //   gbcPrice = 0.005877;
        // }
        response.data = response.data.map((record) => {
          // amount 可能是字符串或数字，统一转换为字符串后使用 formatFromWei 处理
          const amountStr = typeof record.amount === 'string' 
            ? record.amount 
            : record.amount.toString();
          
          // 保存原始的 wei 单位字符串（用于 claim/sign 接口）
          const amountWei = amountStr;
          
          // 使用 formatFromWei 将 wei 单位转换为正常单位，然后转换为数字
          const formattedAmount = formatUnits(BigInt(amountStr), 18);
          let amountNumber = parseFloat(formattedAmount);
          
          // 如果 claim_type 为 2（GBC），需要换算为 USDT（U）
          let amountWeiForClaim: string = amountWei; // 用于 claim/sign 的 wei 值
          if (record.claim_type === 2 && !isNaN(amountNumber) && amountNumber > 0 && gbcPrice > 0) {
            // 换算公式：USDT = GBC / price
            // amountNumber = amountNumber / gbcPrice;
            // 将换算后的 USDT 值转换回 wei 单位（用于 claim/sign 接口）
            const usdtAmountWei = parseUnits(amountNumber.toFixed(18), 18);
            amountWeiForClaim = usdtAmountWei.toString();
          }
          return {
            ...record,
            amount: isNaN(amountNumber) ? 0 : amountNumber,
            amount_wei: amountWeiForClaim // 保存用于 claim/sign 的 wei 单位字符串
          };
        });
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回空数组
      if (error?.status === 404) {
        console.warn("奖励记录列表接口返回 404，使用空数组");
        return {
          data: [],
          message: "",
          code: 0,
          success: true
        } as ApiResponse<RewardsListAllResponse>;
      }
      throw error;
    }
  }

  // 获取积分记录列表
  async getPowerRecords(params: {
    page: number;
    size: number;
  }): Promise<ApiResponse<PowerRecordsResponse>> {
    try {
      const response = await apiService.get<PowerRecordsResponse>(
        `${API_ENDPOINTS.USER.GET_POWER_RECORDS}?page=${params.page}&size=${params.size}`
      );
      
      // 处理积分记录数据：金额字段可能是字符串格式的 wei 单位数据，需要除以10^18
      if (response.data && response.data.records && Array.isArray(response.data.records)) {
        const formatValue = (value: string | undefined | null): string => {
          if (!value || value === '' || value === '0') return '0';
          try {
            const bigIntValue = BigInt(value);
            return formatUnits(bigIntValue, 18);
          } catch {
            return formatFromWei(value);
          }
        };

        response.data.records = response.data.records.map((record) => ({
          ...record,
          after_amount: formatValue(record.after_amount),
          amount: formatValue(record.amount),
          before_amount: formatValue(record.before_amount)
        }));
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回默认的空数据结构
      if (error?.status === 404) {
        console.warn("积分记录列表接口返回 404，使用默认值");
        return {
          data: {
            page: params.page,
            size: params.size,
            total: 0,
            records: []
          },
          message: "",
          code: 0,
          success: true
        } as ApiResponse<PowerRecordsResponse>;
      }
      throw error;
    }
  }

  // 获取昨日收益汇总
  async getYesterdaySummary(): Promise<ApiResponse<YesterdaySummaryResponse>> {
    try {
      const response = await apiService.get<YesterdaySummaryResponse>(
        API_ENDPOINTS.USER.GET_YESTERDAY_SUMMARY
      );
      
      // 处理昨日收益数据：如果是智能合约返回的wei单位数据，需要除以10^18
      if (response.data) {
        const formatValue = (value: string | undefined | null): string => {
          if (!value || value === '' || value === '0') return '0';
          try {
            // 如果值已经是字符串格式的大数字，使用 parseUnits 和 formatUnits 处理
            const bigIntValue = BigInt(value);
            return formatUnits(bigIntValue, 18);
          } catch {
            // 如果解析失败，使用 formatFromWei 作为后备
            return formatFromWei(value);
          }
        };

        response.data = {
          ...response.data,
          total_token: formatValue(response.data.total_token),
          total_usdt: formatValue(response.data.total_usdt),
          token_details: response.data.token_details?.map(item => ({
            ...item,
            amount: formatValue(item.amount)
          })) || [],
          usdt_details: response.data.usdt_details?.map(item => ({
            ...item,
            amount: formatValue(item.amount)
          })) || []
        };
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回默认的空数据结构
      if (error?.status === 404) {
        console.warn("昨日收益汇总接口返回 404，使用默认值");
        return {
          data: {
            date: new Date().toISOString().split('T')[0],
            token_details: [],
            total_token: "0",
            total_usdt: "0",
            usdt_details: []
          },
          message: "",
          code: 0,
          success: true
        } as ApiResponse<YesterdaySummaryResponse>;
      }
      throw error;
    }
  }

  // 设置让利比例
  // ratioPercent: 百分比值（如 4 表示 4%）
  // 后端 benefit_ratio 字段：40 表示 4%（百分之四），所以需要乘以 10
  async setBenefitRatio(ratioPercent: number): Promise<ApiResponse<{ benefit_ratio: number }>> {
    if (ratioPercent < 5 || ratioPercent > 20) {
      throw new Error("让利比例必须在 5% 到 20% 之间");
    }
    return await apiService.put<{ benefit_ratio: number }>(
      API_ENDPOINTS.USER.SET_BENEFIT_RATIO,
      { benefit_ratio: ratioPercent * 100 }
    );
  }

  // 绑定邀请码
  async bindReferralCode(referralCode: string): Promise<ApiResponse<any>> {
    if (!referralCode || referralCode.trim().length === 0) {
      throw new Error("邀请码不能为空");
    }
    return await apiService.put<any>(
      API_ENDPOINTS.USER.BIND_REFERRAL_CODE,
      { referral_code: referralCode.trim() }
    );
  }

  // 获取奖励领取签名
  async claimSign(params: {
    amount: string; // 领取金额（字符串格式，与 list-all 接口返回值保持一致）
    claim_type: number; // 领取类型：1=USDT，2=GBC
    to: string; // 接收地址 (通常为当前用户钱包地址)
    type: string; // 奖励类型
  }): Promise<ApiResponse<ClaimSignResponse>> {
    return await apiService.post<ClaimSignResponse>(
      API_ENDPOINTS.USER.CLAIM_SIGN,
      params
    );
  }

  // 提交奖励领取交易
  async claimSubmit(rawTxHex: string, type: string): Promise<ApiResponse<ClaimSubmitResponse>> {
    return await apiService.post<ClaimSubmitResponse>(
      API_ENDPOINTS.USER.CLAIM_SUBMIT,
      { 
        raw_tx_hex: rawTxHex,
        type: type
      }
    );
  }

  // 商户申请（被推荐）
  async merchantRecommend(params: {
    address: string; // 当前用户钱包地址
    auditor_address: string; // 审核人地址（创客或俱乐部地址）
  }): Promise<ApiResponse<any>> {
    if (!params.address || !params.auditor_address) {
      throw new Error("地址参数不能为空");
    }
    return await apiService.post<any>(
      API_ENDPOINTS.MERCHANT.RECOMMEND,
      {
        address: params.address,
        auditor_address: params.auditor_address
      }
    );
  }

  //商户申请状态
  async getApplicationPending(): Promise<ApiResponse<ApplicationPendingResponse>> {
    return await apiService.get<ApplicationPendingResponse>(
      API_ENDPOINTS.MERCHANT.APPLICATION_PENDING
    );
  }
  // 创客申请俱乐部
  async creatorApply(params: {
    address: string; // 当前用户钱包地址
    auditor_address: string; // 审核人地址（俱乐部地址）
  }): Promise<ApiResponse<any>> {
    if (!params.address || !params.auditor_address) {
      throw new Error("地址参数不能为空");
    }
    return await apiService.post<any>(
      API_ENDPOINTS.CREATOR.APPLY,
      {
        address: params.address,
        auditor_address: params.auditor_address
      }
    );
  }

  // 审核商户申请
  async auditMerchantApplication(params: {
    id: number; // 申请记录ID
    approved: boolean; // 是否通过审核：true-通过，false-拒绝
  }): Promise<ApiResponse<any>> {
    if (!params.id) {
      throw new Error("申请ID不能为空");
    }
    return await apiService.put<any>(
      API_ENDPOINTS.MERCHANT.AUDIT,
      {
        id: params.id,
        approved: params.approved
      }
    );
  }
}

// 创建用户API服务实例
export const userApiService = new UserApiService();
