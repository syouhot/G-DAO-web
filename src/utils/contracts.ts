/**
 * 合约地址和 ABI 配置
 * 单一职责：管理所有合约相关的常量
 */

import { getCurrentContracts } from '@/config/environment'
// 获取当前环境的代币地址
const currentContracts = getCurrentContracts()

// 合约地址配置（根据环境动态获取代币地址）
// 注意：地址应与 Staking_API.md 和 RedEnvelope_API.md 中的地址保持一致
export const CONTRACT_ADDRESSES = {
  // 红包合约 (BSC Testnet)
  //20251221漏洞19
  // RED_ENVELOPE: '0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4' as `0x${string}`,
  // RED_ENVELOPE: '0x1510657dF0A823f7522b29Fb17e54eA6Ba8aB79c' as `0x${string}`,
  //20251224更换红包合约地址
  RED_ENVELOPE: currentContracts.REDENVELOP as `0x${string}`,

  // 质押合约 (BSC Testnet)
  // STAKING: '0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab' as `0x${string}`,
   //20251224更换质押合约地址
  STAKING: currentContracts.STAKING as `0x${string}`,
  // TGE销售合约（根据环境动态获取）
  TGE_SALE: currentContracts.TGE_SALE as `0x${string}`,
  // ERC20 代币（根据环境动态获取）
  GBC: (currentContracts.GBC || currentContracts.TGE_TOKEN) as `0x${string}`,
  USDT: (currentContracts.USDT || currentContracts.TEST_USDT) as `0x${string}`,
} as const

// ERC20 ABI (最小子集)
export const ERC20_ABI = [
  {
    type: 'function',
    name: 'approve',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'value', type: 'uint256' },
    ],
    outputs: [{ type: 'bool' }],
  },
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'decimals',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint8' }],
  },
  {
    type: 'function',
    name: 'allowance',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ type: 'uint256' }],
  },
] as const

// 红包合约 ABI (最小子集)
export const RED_ENVELOPE_ABI = [
  {
    type: 'function',
    name: 'sendPowerEnvelope',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'recipient', type: 'address' },
      { name: 'concessionBps', type: 'uint16' },
      { name: 'usdtAmount', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'sendNormalEnvelope',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'usdtAmount', type: 'uint256' },
      { name: 'concessionBps', type: 'uint16' },
      { name: 'recipient', type: 'address' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'claim',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'amountUSDT', type: 'uint256' },
      { name: 'to', type: 'address' },
      { name: 'expireAt', type: 'uint256' },
      { name: 'claimType', type: 'uint8' },
      { name: 'sig', type: 'bytes' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'FeeBpsMaxEffective',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'FeeBpsMinEffective',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'priceOracle',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'gbc',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'usdt',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'manager',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'pool',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'RESERVE_BPS',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'minSharing',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'maxSharing',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'BPS_DENOMINATOR',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'signer',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'router',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'owner',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address' }],
  },
  {
    type: 'function',
    name: 'sendPowerEnvelopeFrom',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'payer', type: 'address' },
      { name: 'recipient', type: 'address' },
      { name: 'usdtAmount', type: 'uint256' },
    ],
    outputs: [],
  },
  {
    type: 'event',
    name: 'EnvelopeSent',
    inputs: [
      { name: 'sender', type: 'address', indexed: true },
      { name: 'recipient', type: 'address', indexed: true },
      { name: 'envelopeType', type: 'uint8', indexed: false },
      { name: 'tokenId', type: 'uint256', indexed: false },
      { name: 'totalUSDT', type: 'uint256', indexed: false },
      { name: 'concessionBps', type: 'uint16', indexed: false },
      { name: 'feeBpsEffective', type: 'uint16', indexed: false },
      { name: 'concede', type: 'uint256', indexed: false },
      { name: 'reserveUSDT', type: 'uint256', indexed: false },
      { name: 'lqUSDT', type: 'uint256', indexed: false },
      { name: 'recipientUSDT', type: 'uint256', indexed: false },
      { name: 'feeUSDT', type: 'uint256', indexed: false },
      { name: 'gbcFee', type: 'uint256', indexed: false },
      { name: 'amount0Used', type: 'uint256', indexed: false },
      { name: 'amount1Used', type: 'uint256', indexed: false },
      { name: 'liquidity', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'EnvelopeClaimed',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'amountUSDT', type: 'uint256', indexed: false },
      { name: 'claimType', type: 'uint8', indexed: false },
    ],
  },
] as const

// 质押合约 ABI (最小子集)
export const STAKING_ABI = [
  {
    type: 'function',
    name: 'stakeWithType',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'typeId', type: 'uint8' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'claimReleased',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  {
    type: 'function',
    name: 'claimReleasedByType',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'typeId', type: 'uint8' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'claimPosition',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'index', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'stakedOf',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'stakedByTypeOf',
    stateMutability: 'view',
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'typeId', type: 'uint8' },
    ],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'claimableOf',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'claimableOfByIndex',
    stateMutability: 'view',
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'index', type: 'uint256' },
    ],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'positionCount',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getPosition',
    stateMutability: 'view',
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'index', type: 'uint256' },
    ],
    outputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'claimed', type: 'uint256' },
      { name: 'typeId', type: 'uint8' },
      { name: 'startAt', type: 'uint64' },
      { name: 'endAt', type: 'uint64' },
      { name: 'initialValueUSDE8', type: 'uint256' },
      { name: 'tokenId', type: 'uint256' },
      { name: 'rateBpsPerDay', type: 'uint256' },
    ],
  },
  {
    type: 'function',
    name: 'getTokenAmount',
    stateMutability: 'view',
    inputs: [{ name: 'amount', type: 'uint256' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'stakeValueUSDE8',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
  {
    type: 'event',
    name: 'Stake',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'StakeWithType',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'typeId', type: 'uint8', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'event',
    name: 'StakePosition',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'index', type: 'uint256', indexed: true },
      { name: 'typeId', type: 'uint8', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
      { name: 'vUsdt18', type: 'uint256', indexed: false },
      { name: 'tokenId', type: 'uint256', indexed: false },
      { name: 'startAt', type: 'uint64', indexed: false },
      { name: 'endAt', type: 'uint64', indexed: false },
    ],
  },
] as const

// TGE销售合约 ABI (用于锁仓领取)
export const TGE_SALE_ABI = [
  {
    type: 'function',
    name: 'getUserInfo',
    stateMutability: 'view',
    inputs: [
      { name: 'user', type: 'address' }
    ],
    outputs: [
      {
        components: [
          { name: 'totalTokens', type: 'uint256' },
          { name: 'claimedTokens', type: 'uint256' },
          { name: 'claimableTokens', type: 'uint256' },
          { name: 'nextReleaseTime', type: 'uint256' }
        ],
        internalType: 'struct GBCContract.UserInfo',
        name: '',
        type: 'tuple'
      }
    ],
  },
  {
    type: 'function',
    name: 'getClaimableAmount',
    stateMutability: 'view',
    inputs: [
      { name: 'user', type: 'address' }
    ],
    outputs: [
      { name: '', type: 'uint256' }
    ],
  },
  {
    type: 'function',
    name: 'claimTokens',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
] as const