/**
 * 奖励领取 Hook
 * 处理奖励账户的领取逻辑
 */
import { useState, useCallback } from 'react'
import { useAccount, useWalletClient } from 'wagmi'
import { RED_ENVELOPE_ABI } from '@/utils/contracts'
import { userApiService } from '@/service/userApi'
import type { ClaimSignResponse } from '@/service/userApi'

export interface ClaimRewardParams {
  amount: string // 金额（字符串格式，与 list-all 接口返回值保持一致）
  claimType: number // 领取类型：1=USDT，2=GBC
  to: string // 接收地址（通常为当前用户钱包地址）
  type: string // 奖励类型
}

export interface UseRewardClaimReturn {
  claimReward: (params: ClaimRewardParams) => Promise<void>
  isClaiming: boolean
  error: Error | null
}

/**
 * 奖励领取 Hook
 */
export const useRewardClaim = (): UseRewardClaimReturn => {
  const { address } = useAccount()
  const { data: walletClient } = useWalletClient()
  const [isClaiming, setIsClaiming] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const claimReward = useCallback(
    async (params: ClaimRewardParams) => {
      if (!address) {
        throw new Error('请先连接钱包')
      }

      if (!walletClient) {
        throw new Error('钱包客户端未初始化')
      }

      setIsClaiming(true)
      setError(null)

      try {
        // 步骤 1: 调用 /claim/sign 获取签名数据
        const signResponse = await userApiService.claimSign({
          amount: params.amount,
          claim_type: params.claimType,
          to: params.to,
          type: params.type
        })

        const signData: ClaimSignResponse = signResponse.data
        console.log("领取奖励签名数据:",signData);
        
        // 验证签名数据
        if (!signData.contract || !signData.message_hash || !signData.signature) {
          throw new Error('获取签名数据失败：缺少必要字段')
        }

        // 步骤 2: 直接调用合约的 claim 方法上链
        const amountUSDT = BigInt(signData.amount)
        const expireAt = BigInt(signData.expire_at)
        const claimType = signData.claim_type

        await walletClient.writeContract({
          address: signData.contract as `0x${string}`,
          abi: RED_ENVELOPE_ABI,
          functionName: 'claim',
          args: [
            amountUSDT,
            signData.to as `0x${string}`,
            expireAt,
            claimType,
            signData.signature as `0x${string}`
          ]
        })

        // 成功
        setError(null)
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        setError(error)
        throw error
      } finally {
        setIsClaiming(false)
      }
    },
    [address, walletClient]
  )

  return {
    claimReward,
    isClaiming,
    error
  }
}
