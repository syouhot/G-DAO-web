import { axiosInstance } from './axios'
import { authApiService } from '../service/authApi'
import { getCookie, setCookie, removeCookie } from '../utils/cookie'

// 请求拦截器 - 添加认证token
export const setupRequestInterceptors = () => {
  axiosInstance.interceptors.request.use(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (config: any) => {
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (error: any) => {
      console.error('请求拦截器错误:', error)
      return Promise.reject(error)
    }
  )
}

// 响应拦截器 - 处理认证和错误
export const setupResponseInterceptors = () => {
  let isRefreshing = false
  let failedQueue: Array<{
    resolve: (value?: string | null) => void
    reject: (error?: unknown) => void
  }> = []

  const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error)
      } else {
        resolve(token)
      }
    })
    
    failedQueue = []
  }

  axiosInstance.interceptors.response.use(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (response: any) => {
      // 处理成功响应
      return response
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (error: any) => {
      const originalRequest = error.config

      // 处理401未授权错误 - 尝试刷新token
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          // 如果正在刷新token，将请求加入队列
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          }).then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return axiosInstance(originalRequest)
          }).catch(err => {
            return Promise.reject(err)
          })
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          const refreshToken = getCookie('wallet_auth_refresh_token') || localStorage.getItem('wallet_auth_refresh_token')
          if (!refreshToken) {
            throw new Error('没有可用的刷新token')
          }

          const response = await authApiService.refreshToken(refreshToken)
          if (response && response.token) {
            const { token: newToken, refreshToken: newRefreshToken } = response
            
            // 保存新的token到 cookie
            authApiService.saveAuthData(newToken, newRefreshToken)
            
            // 更新axios默认headers
            axiosInstance.defaults.headers.common.Authorization = `Bearer ${newToken}`
            
            // 处理队列中的请求
            processQueue(null, newToken)
            
            // 重试原始请求
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            return axiosInstance(originalRequest)
          } else {
            throw new Error('刷新token失败')
          }
        } catch (refreshError) {
          // 刷新token失败，清除认证信息并重定向到登录页面
          console.error('刷新token失败:', refreshError)
          authApiService.clearAuthData()
          
          // 处理队列中的请求
          processQueue(refreshError, null)
          
          // 可以在这里触发登录页面重定向
          // window.location.href = '/login'
          
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      }

      // 处理其他错误
      if (error.response) {
        const { status, data } = error.response
        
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
}

// 生成请求ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
}

// 设置拦截器
export const setupAxiosInterceptors = () => {
  setupRequestInterceptors()
  setupResponseInterceptors()
}

// 导出默认配置
export default {
  setupAxiosInterceptors,
  setupRequestInterceptors,
  setupResponseInterceptors,
}
