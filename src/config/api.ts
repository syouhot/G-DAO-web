import { getCurrentConfig } from './environment';

// API接口配置 - 基于 https://api.gbpay.vip/swagger/index.html
export const API_ENDPOINTS = {
  // 钱包认证相关接口
  AUTH: {
    // 获取nonce
    GET_NONCE: "/api/v1/auth/nonce",
    // 登录接口
    LOGIN: "/api/v1/auth/login",
    // 验证登录（保留向后兼容）
    VERIFY_LOGIN: "/api/v1/auth/verify",
    // 刷新token
    REFRESH_TOKEN: "/api/v1/auth/refresh",
    // 登出
    LOGOUT: "/api/v1/auth/logout",
    GET_USER_INFO: "/api/v1/auth/user"
  },

  // 用户相关接口
  USER: {
    // 获取用户信息 (新接口)
    GET_USER_INFO: "/api/v1/user/info",
    // 获取用户资料（用于验证 token）
    GET_PROFILE: "/api/v1/profile",
    // 更新用户信息
    UPDATE_PROFILE: "/api/v1/users/profile",
    // 获取用户余额
    GET_BALANCE: "/api/v1/users/balance",
    // 获取用户资产
    GET_ASSETS: "/api/v1/users/assets",
    // 获取用户邀请信息
    GET_INVITE_INFO: "/api/v1/users/invite",
    // 获取用户等级
    GET_USER_LEVEL: "/api/v1/users/level",
    // 获取账户摘要（积分账户与奖励账户余额）
    GET_ACCOUNTS_SUMMARY: "/api/v1/user/rewards/summary",
    // 获取奖励汇总（可领取余额与各类奖励汇总）
    GET_REWARDS_SUMMARY: "/api/v1/user/rewards/summary",
    // 获取所有奖励记录列表
    GET_REWARDS_LIST_ALL: "/api/v1/rewards/list-all",
    // 获取昨日收益汇总
    GET_YESTERDAY_SUMMARY: "/api/v1/rewards/yesterday-summary",
    // 设置让利比例
    SET_BENEFIT_RATIO: "/api/v1/user/benefit-ratio",
    // 绑定邀请码
    BIND_REFERRAL_CODE: "/api/v1/users/referrals/bind",
    // 奖励领取相关接口
    CLAIM_SIGN: "/api/v1/claim/sign",
    CLAIM_SUBMIT: "/api/v1/claim/submit",
    // 获取团队信息
    GET_TEAM_INFO: "/api/v1/team/info",
    // 获取积分记录列表
    GET_POWER_RECORDS: "/api/v1/power/records"
  },

  // 交易相关接口
  TRANSACTION: {
    // 获取交易历史
    GET_HISTORY: "/api/v1/transaction/history",
    // 创建交易
    CREATE: "/api/v1/transaction/create",
    // 获取交易状态
    GET_STATUS: "/api/v1/transaction/status",
    // 获取交易详情
    GET_DETAIL: "/api/v1/transaction/detail",
    // 取消交易
    CANCEL: "/api/v1/transaction/cancel"
  },

  // 钱包相关接口
  WALLET: {
    // 获取钱包信息
    GET_INFO: "/api/v1/wallet/info",
    // 获取钱包余额
    GET_BALANCE: "/api/v1/wallet/balance",
    // 发送交易
    SEND_TRANSACTION: "/api/v1/wallet/send",
    // 获取钱包地址
    GET_ADDRESS: "/api/v1/wallet/address",
    // 导入钱包
    IMPORT_WALLET: "/api/v1/wallet/import",
    // 创建钱包
    CREATE_WALLET: "/api/v1/wallet/create"
  },

  // 代币相关接口
  TOKEN: {
    // 获取代币列表
    GET_LIST: "/api/v1/token/list",
    // 获取代币信息
    GET_INFO: "/api/v1/token/info",
    // 获取代币价格
    GET_PRICE: "/api/v1/token/price",
    // 获取代币余额
    GET_BALANCE: "/api/v1/token/balance",
    // 代币转账
    TRANSFER: "/api/v1/token/transfer"
  },

  // 公共接口
  PUBLIC: {
    // 获取 GBC 代币价格
    GET_TOKEN_PRICE: "/api/v1/public/token/price"
  },

  // 投资相关接口
  INVESTMENT: {
    // 获取投资产品列表
    GET_PRODUCTS: "/api/v1/investment/products",
    // 获取投资产品详情
    GET_PRODUCT_DETAIL: "/api/v1/investment/product",
    // 创建投资订单
    CREATE_ORDER: "/api/v1/investment/order",
    // 获取投资订单列表
    GET_ORDERS: "/api/v1/investment/orders",
    // 获取投资收益
    GET_PROFIT: "/api/v1/investment/profit"
  },

  // 系统相关接口
  SYSTEM: {
    // 获取系统状态
    GET_STATUS: "/api/v1/system/status",
    // 获取配置信息
    GET_CONFIG: "/api/v1/system/config",
    // 获取版本信息
    GET_VERSION: "/api/v1/system/version",
    // 获取公告列表
    GET_ANNOUNCEMENTS: "/api/v1/system/announcements",
    // 获取帮助文档
    GET_HELP: "/api/v1/system/help"
  },

  // 支付相关接口
  PAYMENT: {
    // 创建支付订单
    CREATE_ORDER: "/api/v1/payment/order",
    // 获取支付状态
    GET_STATUS: "/api/v1/payment/status",
    // 支付回调
    CALLBACK: "/api/v1/payment/callback",
    // 获取支付方式
    GET_METHODS: "/api/v1/payment/methods"
  },

  // 通知相关接口
  NOTIFICATION: {
    // 获取通知列表
    GET_LIST: "/api/v1/notification/list",
    // 标记通知为已读
    MARK_READ: "/api/v1/notification/read",
    // 删除通知
    DELETE: "/api/v1/notification/delete",
    // 获取未读数量
    GET_UNREAD_COUNT: "/api/v1/notification/unread-count"
  },

  // 商户相关接口
  MERCHANT: {
    // 获取待审核的商户申请
    APPLICATIONS_PENDING: "/api/v1/merchant/applications/pending",
    // 商户申请（被推荐）
    RECOMMEND: "/api/v1/merchant/recommend",
    // 审核商户申请
    AUDIT: "/api/v1/merchant/application/audit",
    //是否申请中
    APPLICATION_PENDING: "/api/v1/merchant/my-application"
  },

  // 创客相关接口
  CREATOR: {
    // 创客申请俱乐部
    APPLY: "/api/v1/creator/apply",
    // 获取待审核的申请（商家和创客）
    APPLICATIONS_PENDING: "/api/v1/creator/applications/pending"
  },
  //日志
  LOGS:{
    AMOUNT_CHANGES: "/api/v1/logs/amount-changes"
  }
};

// API请求配置
export const API_CONFIG = {
  // 请求超时时间（毫秒）
  TIMEOUT: 30000,

  // 重试次数
  RETRY_COUNT: 3,

  // 重试延迟（毫秒）
  RETRY_DELAY: 1000,

  // 请求头
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json"
  }
};

// 获取完整的API URL
export const getApiUrl = (endpoint: string): string => {
  // 验证 endpoint 参数
  if (!endpoint || endpoint === "undefined" || typeof endpoint !== "string") {
    console.error("❌ getApiUrl 收到无效的 endpoint:", endpoint);
    throw new Error(`无效的 API 端点: ${endpoint}`);
  }

  // 判断是否是本地开发环境（vite dev server）
  const isLocalDev = import.meta.env.DEV;
  
  if (isLocalDev) {
    // 本地开发环境：使用相对路径，通过 vite.config.ts 代理转发到 api-test.gbpay.vip
    return endpoint;
  }
  
  // 构建后的环境：使用环境配置中的 API 基础 URL
  const config = getCurrentConfig();
  const apiBaseUrl = config.apiBaseUrl || '';
  
  // 如果 endpoint 已经是完整 URL，直接返回
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  
  // 如果配置了 apiBaseUrl，使用配置的地址
  if (apiBaseUrl) {
    // 确保 endpoint 以 / 开头
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${apiBaseUrl}${normalizedEndpoint}`;
  }
  
  // 回退方案：根据当前域名动态选择 API 基础 URL
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // 测试环境域名：test.gbpay.vip -> api-test.gbpay.vip
    if (hostname === 'test.gbpay.vip') {
      return `https://api-test.gbpay.vip${endpoint}`;
    }
    
    // 生产环境域名：gbpay.vip -> api.gbpay.vip
    if (hostname === 'gbpay.vip') {
      return `https://api.gbpay.vip${endpoint}`;
    }
  }
  
  // 最终回退：使用相对路径
  return endpoint;
};

// API响应状态码
export const API_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

// API错误消息
export const API_ERROR_MESSAGES = {
  [API_STATUS.BAD_REQUEST]: "请求参数错误",
  [API_STATUS.UNAUTHORIZED]: "未授权，请先登录",
  [API_STATUS.FORBIDDEN]: "禁止访问",
  [API_STATUS.NOT_FOUND]: "资源不存在",
  [API_STATUS.INTERNAL_ERROR]: "服务器内部错误",
  [API_STATUS.SERVICE_UNAVAILABLE]: "服务暂时不可用",
  DEFAULT: "请求失败，请稍后重试"
};

// 获取错误消息
export const getErrorMessage = (status: number): string => {
  return API_ERROR_MESSAGES[status] || API_ERROR_MESSAGES.DEFAULT;
};

// 导出所有配置
export default {
  ENDPOINTS: API_ENDPOINTS,
  CONFIG: API_CONFIG,
  STATUS: API_STATUS,
  getApiUrl,
  getErrorMessage
};
