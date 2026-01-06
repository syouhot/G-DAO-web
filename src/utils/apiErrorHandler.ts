// API错误处理工具

export interface ApiErrorInfo {
  message: string;
  status?: number;
  code?: string;
  details?: any;
  isNetworkError?: boolean;
  isAuthError?: boolean;
  isServerError?: boolean;
}

// 解析axios错误
export function parseAxiosError(error: any): ApiErrorInfo {
  if (error.response) {
    // 服务器响应了错误状态码
    const { status, data } = error.response;

    return {
      message: data?.message || getDefaultErrorMessage(status),
      status,
      code: data?.code,
      details: data,
      isAuthError: status === 401 || status === 403,
      isServerError: status >= 500
    };
  } else if (error.request) {
    // 请求已发出但没有收到响应
    return {
      message: "网络请求超时，请检查网络连接",
      isNetworkError: true
    };
  } else {
    // 请求配置出错
    return {
      message: error.message || "请求配置错误"
    };
  }
}

// 获取默认错误消息
function getDefaultErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return "请求参数错误";
    case 401:
      return "用户未授权，请重新登录";
    case 403:
      return "访问被禁止，权限不足";
    case 404:
      return "请求的资源不存在";
    case 408:
      return "请求超时";
    case 429:
      return "请求过于频繁，请稍后再试";
    case 500:
      return "服务器内部错误";
    case 502:
      return "网关错误";
    case 503:
      return "服务不可用";
    case 504:
      return "网关超时";
    default:
      return `请求失败 (${status})`;
  }
}

// 格式化错误消息用于显示
export function formatErrorMessage(error: ApiErrorInfo): string {
  if (error.isNetworkError) {
    return "网络连接失败，请检查网络设置后重试";
  }

  if (error.isAuthError) {
    return "认证失败，请重新登录";
  }

  if (error.isServerError) {
    return "服务器暂时不可用，请稍后再试";
  }

  return error.message || "未知错误";
}

// 判断是否为可重试的错误
export function isRetryableError(error: ApiErrorInfo): boolean | undefined {
  // 网络错误和5xx服务器错误可以重试
  return error.isNetworkError || (error.isServerError && error.status !== 501);
}

// 判断是否为认证错误
export function isAuthError(error: ApiErrorInfo): boolean | undefined {
  return error.isAuthError;
}

// 判断是否为网络错误
export function isNetworkError(error: ApiErrorInfo): boolean | undefined {
  return error.isNetworkError;
}

// 判断是否为服务器错误
export function isServerError(error: ApiErrorInfo): boolean | undefined {
  return error.isServerError;
}

// 创建用户友好的错误消息
export function createUserFriendlyMessage(error: ApiErrorInfo): string {
  if (error.isNetworkError) {
    return "网络连接失败，请检查网络设置";
  }

  if (error.isAuthError) {
    return "登录已过期，请重新登录";
  }

  if (error.isServerError) {
    return "服务器暂时不可用，请稍后再试";
  }

  // 根据具体错误码提供更友好的消息
  switch (error.code) {
    case "INVALID_ADDRESS":
      return "钱包地址格式不正确";
    case "INVALID_SIGNATURE":
      return "签名验证失败，请重新签名";
    case "NONCE_EXPIRED":
      return "验证码已过期，请重新获取";
    case "USER_NOT_FOUND":
      return "用户不存在";
    case "INSUFFICIENT_BALANCE":
      return "余额不足";
    default:
      return error.message || "操作失败，请重试";
  }
}

//合约相关错误代码转换为用户友好的消息
export function contractErrorToMessage(error:Error,message?:string){
  if(error&&error.message.includes("User rejected the request")){
    return "拒绝签名，交易已取消";
  }else{
    return message || "操作失败，请稍后重试";
  }
}

// 导出默认错误处理函数
export default {
  parseAxiosError,
  formatErrorMessage,
  createUserFriendlyMessage,
  isRetryableError,
  isAuthError,
  isNetworkError,
  isServerError
};
