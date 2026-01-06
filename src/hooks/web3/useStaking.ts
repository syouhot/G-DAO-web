/**
 * 质押合约 Hook
 * 单一职责：提供质押合约的调用功能
 * 
 * 使用 wagmi 的 useWriteContract 和 usePublicClient
 * 同步方式调用合约（使用 writeContract 和 readContract 方法）
 */
import { useCallback } from 'react'
import { useWriteContract, useWaitForTransactionReceipt, usePublicClient, useWalletClient } from 'wagmi'
import { useAccount } from 'wagmi'
import { parseUnits, maxUint256 } from 'viem'
import { CONTRACT_ADDRESSES, STAKING_ABI, ERC20_ABI } from '@/utils/contracts'

/**
 * 质押类型映射
 */
export const STAKING_TYPES = {
  MERCHANT: 1, // 商户
  CREATOR: 2, // 创客
  CLUB: 3, // 俱乐部
  SERVICE_PROVIDER: 4, // 服务商
  SMALL_NODE: 5, // 高级耕耘者
  MEDIUM_NODE: 6, // 核心耕耘者
  LARGE_NODE: 7, // 首席耕耘者
  MERCHANT_RECOMMEND: 8, // 商户推荐奖励
  MERCHANT_AUDIT: 9, // 商家审核奖励
  MERCHANT_AUDIT_CLUB: 10, // 俱乐部审核商户奖励
} as const

/**
 * 最小 USDT 价值门槛 (1e18 口径)
 */
export const MIN_STAKING_THRESHOLDS: Record<number, bigint> = {
  1: parseUnits('1000', 18), // 商户
  2: parseUnits('1000', 18), // 创客
  3: parseUnits('10000', 18), // 俱乐部
  4: parseUnits('50000', 18), // 服务商
  5: parseUnits('10000', 18), // 高级耕耘者
  6: parseUnits('50000', 18), // 核心耕耘者
  7: parseUnits('100000', 18), // 首席耕耘者
}

/**
 * 仓位信息类型
 */
export type Position = {
  amount: bigint
  claimed: bigint
  typeId: number
  startAt: bigint
  endAt: bigint
  initialValueUSDE8: bigint
  tokenId: bigint
  rateBpsPerDay: bigint
}

/**
 * 质押合约 Hook
 * 提供质押、领取等功能
 */
export const useStaking = () => {
  const { address } = useAccount()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  // 写入合约 hook（用于发送交易）
  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset: resetWrite,
  } = useWriteContract()

  // 等待交易确认
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    error: receiptError,
  } = useWaitForTransactionReceipt({
    hash,
  })

  /**
   * 授权 GBC（无限授权，使用同步方式，等待用户确认后才返回）
   */
  const approveGBC = useCallback(
    async () => {
      if (!address) throw new Error('请先连接钱包')
      if (!walletClient) throw new Error('钱包客户端未初始化')

      // 使用 walletClient.writeContract 同步方式，会等待用户确认后才返回 hash
      // 使用 maxUint256 进行无限授权
      return walletClient.writeContract({
        address: CONTRACT_ADDRESSES.GBC,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [CONTRACT_ADDRESSES.STAKING, maxUint256],
      })
    },
    [address, walletClient]
  )

  /**
   * 获取需要授权的 GBC 数量
   * @param amount GBC 金额（字符串，如 "1000"）
   */
  const getTokenAmount = useCallback(
    async (amount: string): Promise<bigint> => {
      if (!publicClient) return 0n
      const amountBigInt = parseUnits(amount, 18)
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'getTokenAmount',
          args: [amountBigInt],
        })
      } catch (error) {
        console.error('读取 getTokenAmount 失败:', error)
        return 0n
      }
    },
    [publicClient]
  )

  /**
   * 检查 GBC 授权额度是否足够
   */
  const checkGBCAllowance = useCallback(
    async (requiredAmount: bigint): Promise<boolean> => {
      if (!address || !publicClient) return false

      try {
        const allowance = await publicClient.readContract({
          address: CONTRACT_ADDRESSES.GBC,
          abi: ERC20_ABI,
          functionName: 'allowance',
          args: [address, CONTRACT_ADDRESSES.STAKING],
        })

        // 判断是否足够：如果 allowance >= required 或者 allowance >= maxUint256 / 2n（无限授权）
        return allowance >= requiredAmount || allowance >= maxUint256 / 2n
      } catch (error) {
        console.error('检查 GBC 授权失败:', error)
        return false
      }
    },
    [address, publicClient]
  )

  /**
   * 质押并铸造 NFT
   * @param amount GBC 金额（字符串，如 "1000"）
   * @param typeId 质押类型（1-7）
   */
  const stakeWithType = useCallback(
    async (amount: string, typeId: number) => {
      if (!address) throw new Error('请先连接钱包')

      const amountBigInt = parseUnits(amount, 18)

      // 1. 检查授权额度是否足够
      const hasEnoughAllowance = await checkGBCAllowance(amountBigInt)

      // 2. 如果授权不足，执行授权并等待确认
      if (!hasEnoughAllowance) {
        const approveHash = await approveGBC()

        // 等待授权交易确认上链
        if (publicClient && approveHash) {
          await publicClient.waitForTransactionReceipt({ hash: approveHash })
        }
      }

      // 3. 发起质押
      return writeContract({
        address: CONTRACT_ADDRESSES.STAKING,
        abi: STAKING_ABI,
        functionName: 'stakeWithType',
        args: [amountBigInt, typeId],
      })
    },
    [address, approveGBC, writeContract, checkGBCAllowance, publicClient]
  )

  /**
   * 领取全部可释放质押
   */
  const claimReleased = useCallback(
    async () => {
      if (!address) throw new Error('请先连接钱包')

      return writeContract({
        address: CONTRACT_ADDRESSES.STAKING,
        abi: STAKING_ABI,
        functionName: 'claimReleased',
        args: [],
      })
    },
    [address, writeContract]
  )

  /**
   * 按类型领取可释放质押
   * @param typeId 质押类型
   */
  const claimReleasedByType = useCallback(
    async (typeId: number) => {
      if (!address) throw new Error('请先连接钱包')

      return writeContract({
        address: CONTRACT_ADDRESSES.STAKING,
        abi: STAKING_ABI,
        functionName: 'claimReleasedByType',
        args: [typeId],
      })
    },
    [address, writeContract]
  )

  /**
   * 领取指定仓位
   * @param index 仓位索引
   */
  const claimPosition = useCallback(
    async (index: bigint) => {
      if (!address) throw new Error('请先连接钱包')

      return writeContract({
        address: CONTRACT_ADDRESSES.STAKING,
        abi: STAKING_ABI,
        functionName: 'claimPosition',
        args: [index],
      })
    },
    [address, writeContract]
  )

  /**
   * 读取用户总质押（Promise 方式）
   */
  const getStakedOf = useCallback(
    async (userAddress?: `0x${string}`): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'stakedOf',
          args: [targetAddress],
        })
      } catch (error) {
        console.error('读取 stakedOf 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 读取指定类型的质押（Promise 方式）
   */
  const getStakedByTypeOf = useCallback(
    async (typeId: number, userAddress?: `0x${string}`): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'stakedByTypeOf',
          args: [targetAddress, typeId],
        })
      } catch (error) {
        console.error('读取 stakedByTypeOf 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 读取可领取金额（Promise 方式）
   */
  const getClaimableOf = useCallback(
    async (userAddress?: `0x${string}`): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'claimableOf',
          args: [targetAddress],
        })
      } catch (error) {
        console.error('读取 claimableOf 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 读取指定仓位的可领取金额（Promise 方式）
   */
  const getClaimableOfByIndex = useCallback(
    async (
      index: bigint,
      userAddress?: `0x${string}`
    ): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'claimableOfByIndex',
          args: [targetAddress, index],
        })
      } catch (error) {
        console.error('读取 claimableOfByIndex 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 读取仓位数量（Promise 方式）
   */
  const getPositionCount = useCallback(
    async (userAddress?: `0x${string}`): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'positionCount',
          args: [targetAddress],
        })
      } catch (error) {
        console.error('读取 positionCount 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 读取质押 USDT 价值（Promise 方式）
   */
  const getStakeValueUSDE8 = useCallback(
    async (userAddress?: `0x${string}`): Promise<bigint> => {
      if (!publicClient) return 0n
      const targetAddress = userAddress || address
      if (!targetAddress) return 0n
      try {
        return await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'stakeValueUSDE8',
          args: [targetAddress],
        })
      } catch (error) {
        console.error('读取 stakeValueUSDE8 失败:', error)
        return 0n
      }
    },
    [publicClient, address]
  )

  /**
   * 获取指定仓位信息（Promise 方式）
   */
  const getPosition = useCallback(
    async (
      index: bigint,
      userAddress?: `0x${string}`
    ): Promise<Position | null> => {
      if (!publicClient) return null
      const targetAddress = userAddress || address
      if (!targetAddress) return null
      try {
        const result = await publicClient.readContract({
          address: CONTRACT_ADDRESSES.STAKING,
          abi: STAKING_ABI,
          functionName: 'getPosition',
          args: [targetAddress, index],
        })
        return {
          amount: result[0],
          claimed: result[1],
          typeId: result[2],
          startAt: result[3],
          endAt: result[4],
          initialValueUSDE8: result[5],
          tokenId: result[6],
          rateBpsPerDay: result[7],
        }
      } catch (error) {
        console.error('读取 getPosition 失败:', error)
        return null
      }
    },
    [publicClient, address]
  )

  /**
   * 批量获取仓位信息（Promise 方式）
   */
  const getPositions = useCallback(
    async (
      startIndex: bigint = 0n,
      count: number = 10,
      userAddress?: `0x${string}`
    ): Promise<Position[]> => {
      if (!publicClient) return []
      const targetAddress = userAddress || address
      if (!targetAddress) return []

      try {
        const positionCount = await getPositionCount(targetAddress)
        const endIndex = startIndex + BigInt(count)
        const actualEndIndex = endIndex > positionCount ? positionCount : endIndex

        const positions: Position[] = []
        for (let i = startIndex; i < actualEndIndex; i++) {
          const position = await getPosition(i, targetAddress)
          if (position) {
            positions.push(position)
          }
        }
        console.log("🚀 ~ useStaking ~ positionCount:", positions);
        return positions;
      } catch (error) {
        console.error('批量读取仓位失败:', error)
        return []
      }
    },
    [publicClient, address, getPositionCount, getPosition]
  )

  return {
    // 写入方法
    stakeWithType,
    claimReleased,
    claimReleasedByType,
    claimPosition,
    approveGBC,

    // 状态
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error: writeError || receiptError,

    // 读取方法（Promise 方式）
    getTokenAmount,
    getStakedOf,
    getStakedByTypeOf,
    getClaimableOf,
    getClaimableOfByIndex,
    getPositionCount,
    getStakeValueUSDE8,
    getPosition,
    getPositions,

    // 重置
    reset: resetWrite,
  }
}

