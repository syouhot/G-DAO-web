import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError
} from "axios";
import { getApiUrl, API_CONFIG, getErrorMessage } from "../config/api";
import { getCookie } from "../utils/cookie";

// API请求配置类型
export interface ApiRequestConfig
  extends Omit<AxiosRequestConfig, "method" | "url"> {
  retryCount?: number;
}

// API响应类型 - 简化版本，只关注数据
export interface ApiResponse<T = any> {
  data: T;
  message: string;
  code: number;
  success: boolean;
}

// API错误类型
export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: any;
}

// 统一的API服务类
export class ApiService {
  private axiosInstance: AxiosInstance;
  private baseConfig: ApiRequestConfig = {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    timeout: API_CONFIG.TIMEOUT,
    retryCount: API_CONFIG.RETRY_COUNT
  };

  constructor() {
    // 创建axios实例
    this.axiosInstance = axios.create({
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      }
    });

    // 请求拦截器
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // 添加认证token
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        // 检查业务层面的错误码
        const { code, message, data } = response.data;

        // 如果业务码不是0（成功），抛出错误
        if (code !== 200 && code !== 0) {
          throw new Error(message || "请求失败");
        }

        // 只返回data部分，让业务层只关心核心数据
        return {
          ...response,
          data: data
        };
      },
      (error: AxiosError) => {
        return this.handleAxiosError(error);
      }
    );
  }

  // 获取认证token（从 cookie 读取）
  private getAuthToken(): string | null {
    try {
      // 优先从 cookie 读取
      const cookieToken = getCookie("wallet_auth_token");
      if (cookieToken) {
        return cookieToken;
      }
      // 向后兼容：如果 cookie 中没有，尝试从 localStorage 读取
      return localStorage.getItem("wallet_auth_token");
    } catch {
      return null;
    }
  }

  // 处理axios错误
  private handleAxiosError(error: AxiosError): never {
    if (error.response) {
      // 服务器响应了错误状态码
      const status = error.response.status;
      const errorMessage = getErrorMessage(status);
      const apiError = new Error(errorMessage) as Error & { status?: number };
      apiError.status = status;
      throw apiError;
    } else if (error.request) {
      // 请求已发出但没有收到响应
      throw new Error("网络请求失败，请检查网络连接");
    } else {
      // 请求配置出错
      throw new Error(error.message || "请求配置错误");
    }
  }

  // 处理响应数据
  private handleResponse<T>(response: any): ApiResponse<T> {
    return {
      data: response.data?.data || response.data,
      message: response.message,
      code: response.code,
      success: response.success
    };
  }

  // 重试机制
  private async retryRequest<T>(
    endpoint: string,
    config: ApiRequestConfig,
    retryCount: number
  ): Promise<ApiResponse<T>> {
    try {
      return await this.request<T>(endpoint, config);
    } catch (error) {
      if (retryCount > 0) {
        await this.delay(API_CONFIG.RETRY_DELAY);
        return this.retryRequest(endpoint, config, retryCount - 1);
      }
      throw error;
    }
  }

  // 延迟函数
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // 主要请求方法
  async request<T>(
    endpoint: string,
    config: ApiRequestConfig = {}
  ): Promise<ApiResponse<T>> {
    // 验证 endpoint 参数
    if (!endpoint || endpoint === "undefined" || typeof endpoint !== "string") {
      console.error("❌ ApiService.request 收到无效的 endpoint:", endpoint);
      console.trace("调用栈:");
      throw new Error(`无效的 API 端点: ${endpoint}`);
    }

    const url = getApiUrl(endpoint);
    const method = (config as any).method || "GET";

    try {
      const response = await this.axiosInstance.request({
        ...this.baseConfig,
        ...config,
        method,
        url
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      throw error;
    }
  }

  // GET请求
  async get<T>(
    endpoint: string,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "GET" } as any);
  }

  // POST请求
  async post<T>(
    endpoint: string,
    data?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "POST",
      data
    } as any);
  }

  // PUT请求
  async put<T>(
    endpoint: string,
    data?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "PUT", data } as any);
  }

  // DELETE请求
  async delete<T>(
    endpoint: string,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "DELETE" } as any);
  }

  // PATCH请求
  async patch<T>(
    endpoint: string,
    data?: any,
    config?: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PATCH",
      data
    } as any);
  }

  // 带重试的请求
  async requestWithRetry<T>(
    endpoint: string,
    config: ApiRequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const retryCount = config.retryCount || this.baseConfig.retryCount || 0;
    return this.retryRequest(endpoint, config, retryCount);
  }

  // 上传文件
  async uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, any>
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append("file", file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    try {
      const response = await this.axiosInstance.post(
        getApiUrl(endpoint),
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      return this.handleResponse<T>(response);
    } catch (error) {
      throw error;
    }
  }

  // 下载文件
  async downloadFile(endpoint: string, filename?: string): Promise<void> {
    try {
      const response = await this.axiosInstance.get(getApiUrl(endpoint), {
        responseType: "blob"
      });

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || "download";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("文件下载失败:", error);
      throw error;
    }
  }

  // 获取axios实例（用于高级配置）
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }

  // 设置默认请求头
  setDefaultHeaders(headers: Record<string, string>): void {
    this.axiosInstance.defaults.headers.common = {
      ...this.axiosInstance.defaults.headers.common,
      ...headers
    };
  }

  // 设置认证token
  setAuthToken(token: string): void {
    this.axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
  }

  // 清除认证token
  clearAuthToken(): void {
    delete this.axiosInstance.defaults.headers.common.Authorization;
  }

  // 设置请求超时
  setTimeout(timeout: number): void {
    this.axiosInstance.defaults.timeout = timeout;
  }

  // 设置基础URL
  setBaseURL(baseURL: string): void {
    this.axiosInstance.defaults.baseURL = baseURL;
  }

  // 添加请求拦截器
  addRequestInterceptor(
    onFulfilled?: (config: any) => any | Promise<any>,
    onRejected?: (error: any) => any
  ): number {
    return this.axiosInstance.interceptors.request.use(onFulfilled, onRejected);
  }

  // 添加响应拦截器
  addResponseInterceptor(
    onFulfilled?: (response: any) => any | Promise<any>,
    onRejected?: (error: any) => any
  ): number {
    return this.axiosInstance.interceptors.response.use(
      onFulfilled,
      onRejected
    );
  }

  // 移除拦截器
  removeInterceptor(type: "request" | "response", id: number): void {
    if (type === "request") {
      this.axiosInstance.interceptors.request.eject(id);
    } else {
      this.axiosInstance.interceptors.response.eject(id);
    }
  }
}

// 创建API服务实例
export const apiService = new ApiService();
