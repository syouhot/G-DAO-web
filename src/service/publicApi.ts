import { apiService } from "./api";
import { API_ENDPOINTS } from "../config/api";
import type { ApiResponse } from "./api";
import { formatFromWei } from "../utils/format";

// GBC 代币价格响应类型
export interface TokenPriceResponse {
  price: string; // 代币价格（USDT）
  symbol: string; // 代币符号，如 "GBC"
  timestamp: number; // 价格更新时间戳
}

// 公共 API 服务类
export class PublicApiService {
  // 获取 GBC 代币价格（公共接口，无需认证）
  async getTokenPrice(): Promise<ApiResponse<TokenPriceResponse>> {
    try {
      const response = await apiService.get<TokenPriceResponse>(
        API_ENDPOINTS.PUBLIC.GET_TOKEN_PRICE
      );
      
      // 处理价格字段：如果是智能合约返回的wei单位数据，需要除以10^18
      if (response.data && response.data.price) {
        response.data.price = formatFromWei(response.data.price);
      }
      
      return response;
    } catch (error: any) {
      // 404 容错处理：如果接口不存在，返回默认值
      if (error?.status === 404) {
        console.warn("获取代币价格接口返回 404，使用默认值");
        return {
          data: {
            price: "0",
            symbol: "GBC",
            timestamp: Date.now()
          },
          message: "",
          code: 0,
          success: true
        } as ApiResponse<TokenPriceResponse>;
      }
      throw error;
    }
  }
}

// 创建公共 API 服务实例
export const publicApiService = new PublicApiService();
