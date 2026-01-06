// 钱包配置文件

// WalletConnect配置
export const WALLET_CONNECT_CONFIG = {
  projectId: '4da3a9733fc15319e0980865c4d45ab5', // 真实的Project ID
  chains: [1, 56, 137], // 支持的链
  enableExplorer: true,
  explorerRecommendedWalletIds: 'ALL',
  explorerExcludedWalletIds: '',
  mobileWallets: [
    {
      id: 'metamask',
      name: 'MetaMask',
      links: {
        native: 'metamask://',
        universal: 'https://metamask.app.link'
      }
    },
    {
      id: 'trust',
      name: 'Trust Wallet',
      links: {
        native: 'trust://',
        universal: 'https://link.trustwallet.com'
      }
    }
  ],
  walletImages: {
    metamask: 'https://coda-f2c.s3.us-west-1.amazonaws.com/image/2025-08-13/24WJMxSidj.svg',
    trust: 'https://coda-f2c.s3.us-west-1.amazonaws.com/image/2025-08-13/24WJMxSidj.svg'
  }
}

// 支持的链配置
export const SUPPORTED_CHAINS = {
  1: {
    id: 1,
    name: 'Ethereum Mainnet',
    symbol: 'ETH',
    rpcUrl: 'https://mainnet.infura.io/v3/4da3a9733fc15319e0980865c4d45ab5',
    explorer: 'https://etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    }
  },
  56: {
    id: 56,
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    rpcUrl: 'https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/', // QuikNode RPC
    explorer: 'https://bscscan.com',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18
    }
  },
  137: {
    id: 137,
    name: 'Polygon Mainnet',
    symbol: 'MATIC',
    rpcUrl: 'https://polygon-rpc.com',
    explorer: 'https://polygonscan.com',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    }
  },
  42161: {
    id: 42161,
    name: 'Arbitrum One',
    symbol: 'ETH',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorer: 'https://arbiscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    }
  },
  10: {
    id: 10,
    name: 'Optimism',
    symbol: 'ETH',
    rpcUrl: 'https://mainnet.optimism.io',
    explorer: 'https://optimistic.etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    }
  }
}

// 钱包优先级配置
export const WALLET_PRIORITY = {
  'metamask': 1,
  'trust wallet': 2,
  'imtoken': 3,
  'tokenpocket': 4,
  'bitpie': 5,
  'huobi wallet': 6,
  'okx wallet': 7,
  'coinbase wallet': 8,
  'rainbow': 9,
  'argent': 10,
  'gnosis safe': 11,
  'walletconnect': 12,
  'reown': 13,
  'appkit': 14
}

// 连接超时配置
export const CONNECTION_TIMEOUTS = {
  walletConnect: 30000, // 30秒
  injected: 15000, // 15秒
  deepLink: 5000, // 5秒
  general: 20000 // 20秒
}

// 重试配置
export const RETRY_CONFIG = {
  maxAttempts: 3,
  delay: 1000, // 1秒
  backoffMultiplier: 2
}

// 错误消息配置
export const ERROR_MESSAGES = {
  CONNECTION_FAILED: '连接失败',
  USER_REJECTED: '用户拒绝连接',
  NETWORK_ERROR: '网络错误',
  TIMEOUT: '连接超时',
  PROVIDER_UNAVAILABLE: 'Provider不可用',
  UNSUPPORTED_CHAIN: '不支持的链',
  INSUFFICIENT_BALANCE: '余额不足',
  TRANSACTION_FAILED: '交易失败',
  SIGNATURE_FAILED: '签名失败'
}

// 环境检测配置
export const ENVIRONMENT_CONFIG = {
  // 检测间隔（毫秒）
  detectionInterval: 5000,
  // 最大重试次数
  maxDetectionRetries: 3,
  // 用户代理检测关键词
  userAgentKeywords: {
    mobile: ['Android', 'iPhone', 'iPad', 'iPod', 'BlackBerry', 'IEMobile', 'Opera Mini'],
    wallet: ['metamask', 'trust wallet', 'imtoken', 'tokenpocket', 'bitpie', 'huobi wallet', 'okx wallet', 'coinbase wallet', 'rainbow', 'argent', 'gnosis safe', 'walletconnect', 'reown', 'appkit']
  }
}
