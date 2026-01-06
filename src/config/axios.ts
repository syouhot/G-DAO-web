import axios from 'axios'
import { getCurrentConfig } from './environment'
import { getCookie } from '../utils/cookie'
import { authApiService } from '../service/authApi'

// axios全局配置
export const axiosConfig = {
  // 基础配置
  baseURL: getCurrentConfig().apiBaseUrl,
  timeout: 30000,
  
  // 请求头配置
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  
  // 响应类型
  responseType: 'json' as const,
  
  // 是否携带凭证
  withCredentials: true,
  
  // 重试配置
  retry: {
    retries: 3,
    retryDelay: 1000,
    retryCondition: (error: any) => {
      // 只在网络错误或5xx错误时重试
      return !error.response || (error.response.status >= 500 && error.response.status < 600)
    },
  },
  
  // 缓存配置
  cache: {
    maxAge: 5 * 60 * 1000, // 5分钟
    exclude: {
      query: false,
      paths: ['/auth', '/user/profile'], // 不缓存这些路径
    },
  },
}

// 创建axios实例
export const axiosInstance = axios.create(axiosConfig)

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    // 添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      }
    }
    
    // 添加认证token（优先从 cookie 读取）
    const token = getCookie('wallet_auth_token') || localStorage.getItem('wallet_auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 添加请求ID用于追踪
    config.headers['X-Request-ID'] = generateRequestId()
    
    return config
  },
  (error) => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => {
    // 处理成功响应
    return response
  },
  (error) => {
    // 处理错误响应
    if (error.response) {
      const { status, data } = error.response
      
      // 处理401未授权错误
      if (status === 401) {
        // 清除认证信息（包括 cookie 和 localStorage）
        authApiService.clearAuthData()
        // 可以在这里重定向到登录页面
        console.warn('用户未授权，请重新登录')
      }
      
      // 处理403禁止访问错误
      if (status === 403) {
        console.warn('访问被禁止，权限不足')
      }
      
      // 处理500服务器错误
      if (status >= 500) {
        console.error('服务器内部错误:', data)
      }
      
      // 处理网络错误
      if (status === 0) {
        console.error('网络连接失败，请检查网络设置')
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('网络请求超时，请检查网络连接')
    } else {
      // 请求配置出错
      console.error('请求配置错误:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// 生成请求ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
}

// 导出配置
export default axiosInstance
