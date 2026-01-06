import { apiService } from "./api";
import { API_ENDPOINTS } from "../config/api";
import { getCookie, setCookie, removeCookie } from "../utils/cookie";

// 认证相关的类型定义
export interface NonceRequest {
  address: string;
}

// 实际的API响应格式
export interface NonceResponse {
  nonce: string;
}

// 完整的API响应格式
export interface NonceApiResponse {
  code: number;
  message: string;
  data: NonceResponse;
  trace_id: string;
}

// 新的登录接口类型定义
export interface NewLoginRequest {
  message: string;
  signature: string;
  wallet_address: string;
}

export interface NewLoginResponse {
  token: string;
  user: {
    id: number;
    level: number;
    referral_code: string;
    username: string;
    wallet_address: string;
  };
}

export interface LoginRequest {
  address: string;
  signature: string;
  nonce: string;
  message: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    address: string;
    nickname?: string;
    avatar?: string;
    level: number;
    createdAt: string;
    lastLoginAt: string;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export type UserInfo = {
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
  is_gbc_fee_recipient: boolean;
  vip_level: number;
  created_at: string;
  updated_at: string;
}
// Profile 接口响应类型
export interface ProfileResponse {
  fee_percent: number;
  is_merchant: boolean;
  merchant_powers: Array<{
    active: boolean;
    claimable_token: string;
    daily_rate: string;
    end_at: number;
    id: number;
    released_token_total: string;
    released_total: string;
    start_at: number;
    total_power: string;
  }>;
  power: {
    total_power: string;
    released_total: string;
    released_token_total: string;
    claimable_token: string;
    claimable_usdt: string;
  };
  roles: Array<{
    active: boolean;
    code: string;
    end_at: number;
    name: string;
    start_at: number;
    recommender_id?: number | null; // 审核人id
    auditor_id?: number | null; // 通过人id
  }>;
  user: UserInfo
}

// 认证API服务类
export class AuthApiService {
  // 获取nonce
  async getNonce(address: string): Promise<NonceResponse> {
    const response = await apiService.get<NonceResponse>(
      `${API_ENDPOINTS.AUTH.GET_NONCE}?wallet_address=${address}`
    );
    return response.data || response;
  }

  // 获取nonce并构建签名消息
  async getNonceWithMessage(
    address: string,
    referralCode?: string
  ): Promise<NonceResponse & { message: string }> {
    const { nonce } = await this.getNonce(address);

    // 构建签名消息，包含nonce和推荐码
    const messageData = {
      nonce,
      referral_code: referralCode || ""
    };

    const message = JSON.stringify(messageData);

    return {
      nonce,
      message
    };
  }

  // 验证登录 - 使用新的登录接口
  async verifyLogin(loginData: LoginRequest): Promise<NewLoginResponse> {
    // 转换为新的登录请求格式
    const newLoginData: NewLoginRequest = {
      message: loginData.message,
      signature: loginData.signature,
      wallet_address: loginData.address
    };

    return this.login(newLoginData);
  }

  // 登录接口
  async login(loginData: NewLoginRequest): Promise<NewLoginResponse> {
    const response = await apiService.post<NewLoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      loginData
    );
    return response.data;
  }

  // 刷新token
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await apiService.post<RefreshTokenResponse>(
      API_ENDPOINTS.AUTH.REFRESH_TOKEN,
      { refreshToken }
    );
    return response.data;
  }

  // 登出
  async logout(): Promise<void> {
    const response = await apiService.post<void>(API_ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  }

  // 检查token是否有效
  // 注意：如果提供了 walletAddress，会使用 userApiService.getUserInfo 来验证
  // 如果没有提供 walletAddress，使用 getAuthStatus 来验证（会调用 /api/v1/profile）
  async checkTokenValidity(walletAddress?: string): Promise<boolean> {
    try {
      // 如果没有 walletAddress，使用 getAuthStatus 来验证（会调用 /api/v1/profile）
      if (!walletAddress) {
        const authStatus = await this.getAuthStatus();
        return authStatus.isAuthenticated && !!authStatus.token;
      }

      // 如果有 walletAddress，使用 userApiService.getUserInfo 来验证 token
      const { userApiService } = await import("./userApi");
      await userApiService.getUserInfo(walletAddress);
      return true;
    } catch {
      return false;
    }
  }

  // 获取认证状态
  // 从 cookie 读取 token，并通过 /api/v1/profile 接口验证 token 是否有效
  // 如果提供了 walletAddress，还会验证 token 对应的钱包地址是否匹配
  // 重要：如果提供了 walletAddress 且地址不匹配，会先清除 token 再返回未认证状态
  async getAuthStatus(walletAddress?: string): Promise<{
    isAuthenticated: boolean;
    token: string | null;
    refreshToken: string | null;
  }> {
    try {
      const token = getCookie("wallet_auth_token");
      const refreshToken = getCookie("wallet_auth_refresh_token");

      // 如果没有 token，直接返回未认证状态
      if (!token) {
        return {
          isAuthenticated: false,
          token: null,
          refreshToken: null
        };
      }

      // 如果提供了 walletAddress，先验证 token 对应的钱包地址是否匹配
      // 这样可以避免调用 /api/v1/profile 时使用错误的 token
      // 注意：由于 token 中不包含地址信息，我们需要先调用接口获取地址
      // 但如果地址不匹配，我们会立即清除 token

      // 调用 /api/v1/profile 接口验证 token 是否有效
      try {
        const response = await apiService.get<ProfileResponse>(API_ENDPOINTS.USER.GET_PROFILE);
        // 转换 benefit_ratio 从 string 到 number
        if (response.data?.user?.benefit_ratio && typeof response.data.user.benefit_ratio === 'string') {
          response.data.user.benefit_ratio = parseFloat(response.data.user.benefit_ratio) || 0;
        }
        
        // 如果提供了 walletAddress，验证 token 对应的钱包地址是否匹配
        if (walletAddress) {
          const tokenWalletAddress = response.data?.user?.wallet_address;
          // 地址比较（不区分大小写）
          if (!tokenWalletAddress || 
              tokenWalletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
            console.log('🔄 Token 对应的钱包地址与当前钱包地址不匹配，清除 token');
            console.log(`  Token 地址: ${tokenWalletAddress}`);
            console.log(`  当前地址: ${walletAddress}`);
            // 地址不匹配，清除 token 并返回未认证状态
            // 重要：在切换钱包时，必须先清空 token，避免使用错误的 token
            this.clearAuthData();
            return {
              isAuthenticated: false,
              token: null,
              refreshToken: null
            };
          }
        }
        
        // 如果接口调用成功，且地址匹配（如果提供了地址），说明 token 有效
        return {
          isAuthenticated: true,
          token,
          refreshToken
        };
      } catch (error) {
        // 如果接口调用失败（通常是 401 未授权），说明 token 已过期或无效
        // 清除无效的 token
        this.clearAuthData();
        return {
          isAuthenticated: false,
          token: null,
          refreshToken: null
        };
      }
    } catch {
      return {
        isAuthenticated: false,
        token: null,
        refreshToken: null
      };
    }
  }

  // 保存认证信息到 cookie
  saveAuthData(token: string, refreshToken: string): void {
    try {
      // 设置 token cookie，默认 7 天过期
      setCookie("wallet_auth_token", token, {
        expires: 7,
        path: "/",
        secure: window.location.protocol === "https:",
        sameSite: "lax"
      });

      // 设置 refreshToken cookie，默认 30 天过期
      if (refreshToken) {
        setCookie("wallet_auth_refresh_token", refreshToken, {
          expires: 30,
          path: "/",
          secure: window.location.protocol === "https:",
          sameSite: "lax"
        });
      }
    } catch (error) {
      console.error("保存认证信息失败:", error);
    }
  }

  // 清除认证信息
  clearAuthData(): void {
    try {
      removeCookie("wallet_auth_token", { path: "/" });
      removeCookie("wallet_auth_refresh_token", { path: "/" });
      // 同时清除 localStorage 中的旧数据（向后兼容）
      localStorage.removeItem("wallet_auth_token");
      localStorage.removeItem("wallet_auth_refresh_token");
      localStorage.removeItem("wallet_auth_user");
    } catch (error) {
      console.error("清除认证信息失败:", error);
    }
  }
}

// 创建认证API服务实例
export const authApiService = new AuthApiService();
