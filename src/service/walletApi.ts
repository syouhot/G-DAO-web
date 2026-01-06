import { apiService } from './api'
import { API_ENDPOINTS } from '../config/api'
import type { ApiResponse } from './api'
import { formatFromWei } from '../utils/format'

// 钱包相关的类型定义
export interface WalletInfo {
  id: string
  address: string
  type: 'hot' | 'cold' | 'hardware'
  name: string
  description?: string
  isDefault: boolean
  createdAt: string
  lastUsedAt: string
  status: 'active' | 'inactive' | 'locked'
}

export interface WalletBalance {
  currency: string
  symbol: string
  balance: string
  available: string
  frozen: string
  pending: string
  decimals: number
  price: number
  value: string
  change24h: number
}

export interface CreateWalletRequest {
  name: string
  description?: string
  type: 'hot' | 'cold'
  password?: string
}

export interface ImportWalletRequest {
  name: string
  description?: string
  privateKey: string
  password?: string
}

export interface SendTransactionRequest {
  from: string
  to: string
  amount: string
  currency: string
  gasLimit?: string
  gasPrice?: string
  data?: string
  nonce?: number
}

export interface TransactionResponse {
  txHash: string
  status: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  confirmations: number
  gasUsed?: string
  gasPrice?: string
  fee?: string
  timestamp: number
}

export interface WalletAddress {
  address: string
  chainId: number
  network: string
  label?: string
  isDefault: boolean
}

// 钱包API服务类
export class WalletApiService {
  // 获取钱包信息
  async getWalletInfo(walletId?: string): Promise<ApiResponse<WalletInfo[]>> {
    const endpoint = walletId 
      ? `${API_ENDPOINTS.WALLET.GET_INFO}/${walletId}`
      : API_ENDPOINTS.WALLET.GET_INFO
    return apiService.get<WalletInfo[]>(endpoint)
  }

  // 获取钱包余额
  async getWalletBalance(walletId?: string, currency?: string): Promise<ApiResponse<WalletBalance[]>> {
    let endpoint = walletId 
      ? `${API_ENDPOINTS.WALLET.GET_BALANCE}/${walletId}`
      : API_ENDPOINTS.WALLET.GET_BALANCE
    
    if (currency) {
      endpoint += `?currency=${currency}`
    }
    
    const response = await apiService.get<WalletBalance[]>(endpoint)
    
    // 处理钱包余额数据：如果是智能合约返回的wei单位数据，需要除以10^18
    if (response.data && Array.isArray(response.data)) {
      response.data = response.data.map(balance => ({
        ...balance,
        balance: formatFromWei(balance.balance),
        available: formatFromWei(balance.available),
        frozen: formatFromWei(balance.frozen),
        pending: formatFromWei(balance.pending),
        value: formatFromWei(balance.value),
        price: balance.price ? parseFloat(formatFromWei(balance.price)) : balance.price
      }))
    }
    
    return response
  }

  // 创建钱包
  async createWallet(data: CreateWalletRequest): Promise<ApiResponse<WalletInfo>> {
    return apiService.post<WalletInfo>(API_ENDPOINTS.WALLET.CREATE_WALLET, data)
  }

  // 导入钱包
  async importWallet(data: ImportWalletRequest): Promise<ApiResponse<WalletInfo>> {
    return apiService.post<WalletInfo>(API_ENDPOINTS.WALLET.IMPORT_WALLET, data)
  }

  // 发送交易
  async sendTransaction(data: SendTransactionRequest): Promise<ApiResponse<TransactionResponse>> {
    return apiService.post<TransactionResponse>(API_ENDPOINTS.WALLET.SEND_TRANSACTION, data)
  }

  // 获取钱包地址
  async getWalletAddresses(walletId?: string): Promise<ApiResponse<WalletAddress[]>> {
    const endpoint = walletId 
      ? `${API_ENDPOINTS.WALLET.GET_ADDRESS}/${walletId}`
      : API_ENDPOINTS.WALLET.GET_ADDRESS
    return apiService.get<WalletAddress[]>(endpoint)
  }

  // 获取交易历史
  async getTransactionHistory(
    walletId?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<ApiResponse<{
    transactions: TransactionResponse[]
    total: number
    page: number
    limit: number
    hasMore: boolean
  }>> {
    let endpoint = API_ENDPOINTS.TRANSACTION.GET_HISTORY
    
    if (walletId) {
      endpoint += `?walletId=${walletId}`
    }
    
    endpoint += `${walletId ? '&' : '?'}page=${page}&limit=${limit}`
    
    return apiService.get(endpoint)
  }

  // 获取交易状态
  async getTransactionStatus(txHash: string): Promise<ApiResponse<TransactionResponse>> {
    return apiService.get<TransactionResponse>(`${API_ENDPOINTS.TRANSACTION.GET_STATUS}/${txHash}`)
  }

  // 估算交易费用
  async estimateTransactionFee(data: Omit<SendTransactionRequest, 'gasLimit' | 'gasPrice'>): Promise<ApiResponse<{
    gasLimit: string
    gasPrice: string
    fee: string
    maxFee: string
  }>> {
    return apiService.post(`${API_ENDPOINTS.WALLET.SEND_TRANSACTION}/estimate`, data)
  }

  // 获取推荐Gas价格
  async getRecommendedGasPrice(network: string): Promise<ApiResponse<{
    slow: string
    standard: string
    fast: string
    instant: string
  }>> {
    return apiService.get(`${API_ENDPOINTS.SYSTEM.GET_CONFIG}/gas-price?network=${network}`)
  }

  // 验证地址
  async validateAddress(address: string, network: string): Promise<ApiResponse<{
    isValid: boolean
    checksum: string
    network: string
    type: 'contract' | 'eoa' | 'unknown'
  }>> {
    return apiService.get(`${API_ENDPOINTS.WALLET.GET_INFO}/validate-address?address=${address}&network=${network}`)
  }

  // 获取钱包统计信息
  async getWalletStats(walletId?: string): Promise<ApiResponse<{
    totalBalance: string
    totalTransactions: number
    totalFees: string
    lastTransactionAt?: string
    averageTransactionValue: string
  }>> {
    try {
      const [balanceRes, historyRes] = await Promise.all([
        this.getWalletBalance(walletId),
        this.getTransactionHistory(walletId, 1, 1)
      ])

      if (balanceRes.success && historyRes.success) {
        const totalBalance = balanceRes.data?.reduce((sum, b) => {
          return sum + parseFloat(b.value || '0')
        }, 0) || 0

        return {
          success: true,
          data: {
            totalBalance: totalBalance.toString(),
            totalTransactions: historyRes.data?.total || 0,
            totalFees: '0', // 需要额外的API调用
            lastTransactionAt: historyRes.data?.transactions[0]?.timestamp 
              ? new Date(historyRes.data.transactions[0].timestamp).toISOString()
              : undefined,
            averageTransactionValue: '0', // 需要计算
          },
          message: '获取钱包统计信息成功',
          code: 200,
        }
      }

      throw new Error('获取钱包信息失败')
    } catch (error) {
      throw error
    }
  }

  // 备份钱包
  async backupWallet(walletId: string, password: string): Promise<ApiResponse<{
    backupData: string
    checksum: string
    createdAt: string
  }>> {
    return apiService.post(`${API_ENDPOINTS.WALLET.GET_INFO}/${walletId}/backup`, { password })
  }

  // 恢复钱包
  async restoreWallet(backupData: string, password: string): Promise<ApiResponse<WalletInfo>> {
    return apiService.post(`${API_ENDPOINTS.WALLET.IMPORT_WALLET}/restore`, { backupData, password })
  }
}

// 创建钱包API服务实例
export const walletApiService = new WalletApiService()
