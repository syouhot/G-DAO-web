# Service 层 - 后端接口梳理文档

## 概述

Service 层负责与后端 API 的交互，采用分层架构设计，提供统一的接口调用方式。

## 目录结构

```
src/service/
├── api.ts          # 基础 API 服务类（统一请求封装）
├── authApi.ts      # 认证相关接口
├── userApi.ts      # 用户相关接口
├── walletApi.ts    # 钱包相关接口
└── README.md       # 本文档
```

## 架构设计

### 1. 基础层 (api.ts)

**ApiService 类** - 统一的 HTTP 请求封装

#### 核心功能
- ✅ Axios 实例管理
- ✅ 请求/响应拦截器
- ✅ 自动添加认证 Token
- ✅ 统一错误处理
- ✅ 重试机制
- ✅ 文件上传/下载

#### 主要方法
```typescript
// HTTP 方法
get<T>(endpoint, config?)
post<T>(endpoint, data?, config?)
put<T>(endpoint, data?, config?)
delete<T>(endpoint, config?)
patch<T>(endpoint, data?, config?)

// 高级功能
requestWithRetry<T>(endpoint, config?)
uploadFile<T>(endpoint, file, additionalData?)
downloadFile(endpoint, filename?)

// 配置方法
setAuthToken(token)
clearAuthToken()
setTimeout(timeout)
setBaseURL(baseURL)
```

#### 响应格式
```typescript
interface ApiResponse<T> {
  data: T;           // 业务数据
  message: string;   // 消息
  code: number;      // 业务码（0 表示成功）
  success: boolean;  // 是否成功
}
```

#### 认证机制
- Token 存储在 `localStorage.getItem("wallet_auth_token")`
- 自动在请求头添加 `Authorization: Bearer ${token}`

---

### 2. 认证服务 (authApi.ts)

**AuthApiService 类** - 处理用户认证相关接口

#### 接口列表

| 方法 | 端点 | 说明 |
|------|------|------|
| `getNonce(address)` | `GET /auth/nonce?wallet_address={address}` | 获取签名 nonce |
| `getNonceWithMessage(address, referralCode?)` | - | 获取 nonce 并构建签名消息 |
| `login(loginData)` | `POST /auth/login` | 登录（新接口） |
| `verifyLogin(loginData)` | - | 验证登录（兼容旧接口） |
| `refreshToken(refreshToken)` | `POST /auth/refresh-token` | 刷新 Token |
| `logout()` | `POST /auth/logout` | 登出 |
| `getUserInfo()` | `GET /auth/user-info` | 获取用户信息 |
| `checkTokenValidity()` | - | 检查 Token 有效性 |

#### 类型定义

```typescript
// 登录请求
interface NewLoginRequest {
  message: string;           // 签名消息
  signature: string;        // 签名
  wallet_address: string;   // 钱包地址
}

// 登录响应
interface NewLoginResponse {
  token: string;
  user: {
    id: number;
    level: number;
    referral_code: string;
    username: string;
    wallet_address: string;
  };
}

// Nonce 响应
interface NonceResponse {
  nonce: string;
}
```

#### 使用示例

```typescript
import { authApiService } from '@/service/authApi'

// 1. 获取 nonce
const { nonce, message } = await authApiService.getNonceWithMessage(address)

// 2. 用户签名
const signature = await signMessage(message)

// 3. 登录
const loginData = {
  message,
  signature,
  wallet_address: address
}
const result = await authApiService.login(loginData)

// 4. 保存 Token
authApiService.saveAuthData(result.token, refreshToken)
```

---

### 3. 用户服务 (userApi.ts)

**UserApiService 类** - 处理用户信息相关接口

#### 接口列表

| 方法 | 端点 | 说明 |
|------|------|------|
| `getUserInfo(walletAddress)` | `GET /user/info/{walletAddress}` | 获取用户完整信息 |
| `getProfileByWallet(walletAddress)` | - | 获取用户资料（推荐） |
| `getBlockchainInfo(walletAddress)` | - | 获取区块链信息 |
| `getUserTokens(walletAddress)` | - | 获取用户代币信息 |
| `hasReferralCode(walletAddress)` | - | 检查是否有推荐码 |
| `getReferralCode(walletAddress)` | - | 获取推荐码 |
| `updateProfile(data)` | `PUT /user/profile` | 更新用户资料 |
| `getBalance(currency?)` | `GET /user/balance?currency={currency}` | 获取用户余额 |
| `getAssets()` | `GET /user/assets` | 获取用户资产 |
| `getUserLevel()` | `GET /user/level` | 获取用户等级 |
| `uploadAvatar(file)` | `POST /user/profile` | 上传头像 |
| `getUserStats()` | - | 获取用户统计信息 |
| `checkPermission(permission, walletAddress)` | - | 检查用户权限 |

#### 类型定义

```typescript
// 用户信息响应
interface UserInfoResponse {
  blockchain_info: BlockchainInfo;
  has_referral_code: boolean;
  referral_code: string;
  user: UserProfile;
}

// 区块链信息
interface BlockchainInfo {
  claimable_tokens: string;    // 可领取代币
  claimed_tokens: string;      // 已领取代币
  next_release_time: string;   // 下次释放时间
  total_tokens: string;        // 总代币
}

// 用户资料
interface UserProfile {
  id: number;
  username: string;
  wallet_address: string;
  referral_code: string;
  referrer_id: number;
  level: number;
  purchase_level: number;
  total_purchased: number;
  direct_referrals: number;
  // ... 更多字段
}
```

#### 使用示例

```typescript
import { userApiService } from '@/service/userApi'

// 获取用户信息
const userInfo = await userApiService.getUserInfo(walletAddress)
console.log('用户等级:', userInfo.user.level)
console.log('推荐码:', userInfo.referral_code)

// 获取代币信息
const tokens = await userApiService.getUserTokens(walletAddress)
console.log('可领取:', tokens.claimable)
console.log('已领取:', tokens.claimed)
```

---

### 4. 钱包服务 (walletApi.ts)

**WalletApiService 类** - 处理钱包相关接口

#### 接口列表

| 方法 | 端点 | 说明 |
|------|------|------|
| `getWalletInfo(walletId?)` | `GET /wallet/info/{walletId?}` | 获取钱包信息 |
| `getWalletBalance(walletId?, currency?)` | `GET /wallet/balance/{walletId?}?currency={currency}` | 获取钱包余额 |
| `createWallet(data)` | `POST /wallet/create` | 创建钱包 |
| `importWallet(data)` | `POST /wallet/import` | 导入钱包 |
| `sendTransaction(data)` | `POST /wallet/transaction` | 发送交易 |
| `getWalletAddresses(walletId?)` | `GET /wallet/address/{walletId?}` | 获取钱包地址 |
| `getTransactionHistory(walletId?, page, limit)` | `GET /transaction/history?walletId={id}&page={p}&limit={l}` | 获取交易历史 |
| `getTransactionStatus(txHash)` | `GET /transaction/status/{txHash}` | 获取交易状态 |
| `estimateTransactionFee(data)` | `POST /wallet/transaction/estimate` | 估算交易费用 |
| `getRecommendedGasPrice(network)` | `GET /system/config/gas-price?network={network}` | 获取推荐 Gas 价格 |
| `validateAddress(address, network)` | `GET /wallet/info/validate-address?address={addr}&network={net}` | 验证地址 |
| `getWalletStats(walletId?)` | - | 获取钱包统计信息 |
| `backupWallet(walletId, password)` | `POST /wallet/info/{walletId}/backup` | 备份钱包 |
| `restoreWallet(backupData, password)` | `POST /wallet/import/restore` | 恢复钱包 |

#### 类型定义

```typescript
// 钱包信息
interface WalletInfo {
  id: string;
  address: string;
  type: 'hot' | 'cold' | 'hardware';
  name: string;
  isDefault: boolean;
  status: 'active' | 'inactive' | 'locked';
}

// 钱包余额
interface WalletBalance {
  currency: string;
  symbol: string;
  balance: string;
  available: string;
  frozen: string;
  pending: string;
  price: number;
  value: string;
}

// 发送交易请求
interface SendTransactionRequest {
  from: string;
  to: string;
  amount: string;
  currency: string;
  gasLimit?: string;
  gasPrice?: string;
  data?: string;
  nonce?: number;
}

// 交易响应
interface TransactionResponse {
  txHash: string;
  status: 'pending' | 'confirmed' | 'failed';
  blockNumber?: number;
  confirmations: number;
  gasUsed?: string;
  fee?: string;
  timestamp: number;
}
```

#### 使用示例

```typescript
import { walletApiService } from '@/service/walletApi'

// 获取钱包余额
const balance = await walletApiService.getWalletBalance()
console.log('余额:', balance.data)

// 发送交易
const tx = await walletApiService.sendTransaction({
  from: '0x...',
  to: '0x...',
  amount: '100',
  currency: 'USDT'
})

// 查询交易状态
const status = await walletApiService.getTransactionStatus(tx.data.txHash)
```

---

## 配置要求

### 必需配置文件

需要在 `src/config/api.ts` 中定义：

```typescript
// API 基础配置
export const API_CONFIG = {
  BASE_URL: process.env.VITE_API_BASE_URL || 'https://api.example.com',
  TIMEOUT: 30000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000,
}

// API 端点定义
export const API_ENDPOINTS = {
  AUTH: {
    GET_NONCE: '/auth/nonce',
    LOGIN: '/auth/login',
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    GET_USER_INFO: '/auth/user-info',
  },
  USER: {
    GET_USER_INFO: '/user/info',
    UPDATE_PROFILE: '/user/profile',
    GET_BALANCE: '/user/balance',
    GET_ASSETS: '/user/assets',
    GET_USER_LEVEL: '/user/level',
  },
  WALLET: {
    GET_INFO: '/wallet/info',
    GET_BALANCE: '/wallet/balance',
    CREATE_WALLET: '/wallet/create',
    IMPORT_WALLET: '/wallet/import',
    SEND_TRANSACTION: '/wallet/transaction',
    GET_ADDRESS: '/wallet/address',
  },
  TRANSACTION: {
    GET_HISTORY: '/transaction/history',
    GET_STATUS: '/transaction/status',
  },
  SYSTEM: {
    GET_CONFIG: '/system/config',
  },
}

// 工具函数
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

export const getErrorMessage = (status: number): string => {
  const messages: Record<number, string> = {
    400: '请求参数错误',
    401: '未授权，请重新登录',
    403: '无权限访问',
    404: '资源不存在',
    500: '服务器错误',
    502: '网关错误',
    503: '服务不可用',
  }
  return messages[status] || `请求失败 (${status})`
}
```

---

## 使用规范

### 1. 统一使用服务实例

```typescript
// ✅ 正确
import { authApiService } from '@/service/authApi'
await authApiService.login(data)

// ❌ 错误
import { AuthApiService } from '@/service/authApi'
const service = new AuthApiService()
```

### 2. 错误处理

所有 API 调用都应该包含错误处理：

```typescript
try {
  const result = await authApiService.login(data)
  // 处理成功
} catch (error) {
  console.error('登录失败:', error)
  // 处理错误
}
```

### 3. TypeScript 类型

充分利用 TypeScript 类型定义：

```typescript
import type { UserInfoResponse, UserProfile } from '@/service/userApi'

const userInfo: UserInfoResponse = await userApiService.getUserInfo(address)
```

---

## 注意事项

1. **Token 管理**: Token 存储在 localStorage，服务会自动添加
2. **错误处理**: 所有错误都会抛出，需要 try-catch
3. **响应格式**: 业务层只返回 `data` 字段，已由拦截器处理
4. **重试机制**: 使用 `requestWithRetry` 方法启用自动重试
5. **文件上传**: 使用 `uploadFile` 方法，自动处理 FormData

---

## 待完善功能

- [ ] 创建 `src/config/api.ts` 配置文件
- [ ] 添加请求/响应日志
- [ ] 添加请求取消功能
- [ ] 添加请求缓存机制
- [ ] 完善错误类型定义

