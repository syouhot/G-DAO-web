// 环境配置
export const ENVIRONMENT = {
  // 开发环境
  development: {
    projectId: "4da3a9733fc15319e0980865c4d45ab5",
    defaultChainId: 97, // BSC 测试网
    contractAddress: "0xBFa07607a38Ee0BE7A6f2073649d369927554D9E", // 测试网合约地址
    apiBaseUrl: "https://api-test.gbpay.vip", // 测试环境API地址
    // 合约地址配置
    contracts: {
      GBC: "0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A", // 测试网GBC代币
      USDT: "0x475b4e3b3A991900Fd205085a3CB40D9095E1De0", // 测试网USDT
      TEST_USDT: "0xb1Caa119ebAd6f940c8CF05D78925C23f983C61a", // 测试网USDT（兼容旧代码）
      TGE_TOKEN: "0x3cBB82F322d77a68753dd1fFf9C863cA9966B2E3", // 测试网TGE代币合约
      TGE_SALE: "0xBFa07607a38Ee0BE7A6f2073649d369927554D9E", // 测试网TGE销售合约
      DEPLOYER: "0x64E88a3244b2464553DcEfBa78bF174eC3b95FcC",// 测试网部署者地址

      POOLPRICE: "0xa4e15FAD680C0b747bdf7727f121dE426fD23d65",//测试通证合约
      STAKING: "0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab",//测试质押合约
      NFT: "0x6A7EAe7a6492504360cE710A43DA49F3009aF56b",//测试nft合约
      // REDENVELOP: "0x1510657dF0A823f7522b29Fb17e54eA6Ba8aB79c",//测试红包合约
      REDENVELOP: "0x286C1D2617026aAebDF98AD7e5369E76D159F6E7",//测试红包合约

      MANAGER:"0x427bf5b37357632377ecbec9de3626c71a5396c1",//头寸管理器
      FACTORY:"0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865",//工厂
      SIGNER:"0x1f75c686a417265dfc1ffec1a2881c865d48e350"//签名
    },
    rpcUrls: {
      97: "https://data-seed-prebsc-1-s1.binance.org:8545", // BSC 测试网 - Development 环境
      56: "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/" // BSC 主网 - QuikNode RPC
    },
    explorerUrls: {
      97: "https://testnet.bscscan.com", // BSC 测试网
      56: "https://bscscan.com" // BSC 主网
    },
    // 测试环境特定配置
    enableDebug: true,
    enableLogging: true,
    enableAnalytics: false,
    enableAutoConnect: false, // 禁用自动连接
    appTitle: "GBC Mobile (Staging)",
    appVersion: "1.0.0"
  },

  // 生产环境
  production: {
    projectId: "4da3a9733fc15319e0980865c4d45ab5",
    defaultChainId: 56, // BSC 主网
    contractAddress: "0x203bc520F92E58b62325884Bb38D0d5C65BA0e24", // BSC主网合约地址
    apiBaseUrl: "https://api.gbpay.vip", // 生产环境API地址
    // 合约地址配置
    contracts: {
      GBC: "0xa4e15FAD680C0b747bdf7727f121dE426fD23d65", // BSC主网GBC代币
      USDT: "0x55d398326f99059fF775485246999027B3197955", // BSC主网USDT
      TEST_USDT: "0x55d398326f99059fF775485246999027B3197955", // BSC主网USDT（兼容旧代码）
      TGE_TOKEN: "0xa4e15FAD680C0b747bdf7727f121dE426fD23d65", // TGE代币合约
      TGE_SALE: "0x203bc520F92E58b62325884Bb38D0d5C65BA0e24", // BSC主网TGE销售合约
      DEPLOYER: "0x64E88a3244b2464553DcEfBa78bF174eC3b95FcC", // 部署者地址

      POOLPRICE: "0xa4e15FAD680C0b747bdf7727f121dE426fD23d65",//通证合约
      STAKING: "0x6cEe4932fd22A86bE77463a7Dc0639735501559A",//质押合约
      NFT: "0x6a87c95c727C0f3D9C091286340AfEFB612347F0",//nft合约
      REDENVELOP: "0x016d6b1421d89aedbc3b7935ba2216a9da5615f9",//红包合约
    },
    rpcUrls: {
      56: "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/" // BSC 主网 - QuikNode RPC
    },
    explorerUrls: {
      56: "https://bscscan.com" // BSC 主网
    },
    // 生产环境特定配置
    enableDebug: false,
    enableLogging: false,
    enableAnalytics: true,
    enableAutoConnect: false, // 禁用自动连接
    appTitle: "GBC Mobile",
    appVersion: "1.0.0"
  },

  // 测试环境
  staging: {
    projectId: "4da3a9733fc15319e0980865c4d45ab5",
    defaultChainId: 97, // BSC 测试网
    contractAddress: "0xaCbec1388365758C383Bc0DF7AB0c6bd381B3D73", // 测试网合约地址
    apiBaseUrl: "https://api-test.gbpay.vip", // 测试环境API地址
    // 合约地址配置
    contracts: {
      GBC: "0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A", // 测试网GBC代币
      USDT: "0x475b4e3b3A991900Fd205085a3CB40D9095E1De0", // 测试网USDT
      TEST_USDT: "0xb1Caa119ebAd6f940c8CF05D78925C23f983C61a", // 测试网USDT（兼容旧代码）
      TGE_TOKEN: "0x35F081A4d61f1a0fF4f9f34eD747dCc296853b6D", // 测试网TGE代币合约
      TGE_SALE: "0xaCbec1388365758C383Bc0DF7AB0c6bd381B3D73", // 测试网TGE销售合约
      DEPLOYER: "0x64E88a3244b2464553DcEfBa78bF174eC3b95FcC", // 测试网部署者地址

      POOLPRICE: "0xa4e15FAD680C0b747bdf7727f121dE426fD23d65",//测试通证合约
      STAKING: "0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab",//测试质押合约
      NFT: "0x6A7EAe7a6492504360cE710A43DA49F3009aF56b",//测试nft合约
      // REDENVELOP: "0x1510657dF0A823f7522b29Fb17e54eA6Ba8aB79c",//测试红包合约
      REDENVELOP: "0x286C1D2617026aAebDF98AD7e5369E76D159F6E7",//测试红包合约
    },
    rpcUrls: {
      97: "https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/", // BSC 测试网 - Staging 环境（QuikNode RPC）
      56: "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/" // BSC 主网 - QuikNode RPC
    },
    explorerUrls: {
      97: "https://testnet.bscscan.com", // BSC 测试网
      56: "https://bscscan.com" // BSC 主网
    },
    // 测试环境特定配置
    enableDebug: true,
    enableLogging: true,
    enableAnalytics: false,
    enableAutoConnect: false, // 禁用自动连接
    appTitle: "GBC Mobile (Staging)",
    appVersion: "1.0.0"
  }
};

// 缓存当前环境配置（环境配置在构建时确定，不会在运行时改变）
type EnvironmentConfig = typeof ENVIRONMENT.development | typeof ENVIRONMENT.staging | typeof ENVIRONMENT.production;
let cachedEnvironment: EnvironmentConfig | null = null;

// 获取当前环境配置
export const getCurrentEnvironment = () => {
  // 如果已经缓存，直接返回（环境配置在构建时确定）
  if (cachedEnvironment !== null) {
    return cachedEnvironment;
  }

  // 优先使用 VITE_APP_ENV 环境变量
  const appEnv = import.meta.env.VITE_APP_ENV

  // 如果没有设置 VITE_APP_ENV，则根据构建模式判断
  if (appEnv) {
    switch (appEnv) {
      case 'development':
        cachedEnvironment = ENVIRONMENT.development;
        return cachedEnvironment;
      case 'staging':
        cachedEnvironment = ENVIRONMENT.staging;
        return cachedEnvironment;
      case 'production':
        cachedEnvironment = ENVIRONMENT.production;
        return cachedEnvironment;
      default:
        console.warn(`未知的环境变量 VITE_APP_ENV: ${appEnv}，使用默认环境`)
    }
  }

  // 根据构建模式判断环境
  if (import.meta.env.DEV || import.meta.env.MODE === 'development') {
    cachedEnvironment = ENVIRONMENT.development;
    return cachedEnvironment;
  }

  if (import.meta.env.MODE === 'staging') {
    cachedEnvironment = ENVIRONMENT.staging;
    return cachedEnvironment;
  }

  // 默认为生产环境
  cachedEnvironment = ENVIRONMENT.production;
  return cachedEnvironment;
}

// 获取当前环境名称
export const getCurrentEnvironmentName = (): 'development' | 'staging' | 'production' => {
  // 优先使用 VITE_APP_ENV 环境变量
  const appEnv = import.meta.env.VITE_APP_ENV

  if (appEnv && ['development', 'staging', 'production'].includes(appEnv)) {
    return appEnv as 'development' | 'staging' | 'production'
  }

  // 根据构建模式判断环境
  if (import.meta.env.DEV || import.meta.env.MODE === 'development') {
    return 'development'
  }

  if (import.meta.env.MODE === 'staging') {
    return 'staging'
  }

  // 默认为生产环境
  return 'production'
}

// 配置对象类型定义
type ConfigType = {
  projectId: string;
  defaultChainId: number;
  contractAddress: string;
  contracts: {
    GBC: string;
    USDT: string;
    TEST_USDT: string;
    TGE_TOKEN: string;
    TGE_SALE: string;
    DEPLOYER: string;
  };
  apiBaseUrl: string;
  rpcUrls: Record<number, string>;
  explorerUrls: Record<number, string>;
  network: {
    chainId: number;
    name: string;
    shortName: string;
    currency: string;
    rpcUrl: string;
    explorer: string;
    testnet: boolean;
  };
  enableDebug: boolean;
  enableLogging: boolean;
  enableAnalytics: boolean;
  enableAutoConnect: boolean;
  appTitle: string;
  appVersion: string;
  environment: 'development' | 'staging' | 'production';
  buildTime: string;
};

// 缓存当前配置（配置在构建时确定，不会在运行时改变）
let cachedConfig: ConfigType | null = null;

// 获取当前环境的关键配置
export const getCurrentConfig = (): ConfigType => {
  // 如果已经缓存，直接返回（配置在构建时确定）
  if (cachedConfig !== null) {
    return cachedConfig;
  }

  const env = getCurrentEnvironment();
  if (!env) {
    throw new Error('无法获取环境配置');
  }

  const defaultNetworkInfo = getNetworkInfo(env.defaultChainId);

  // 构建时确定的时间戳（虽然每次调用都会不同，但配置对象会被缓存）
  const buildTime = new Date().toISOString();

  cachedConfig = {
    projectId: env.projectId,
    defaultChainId: env.defaultChainId,
    contractAddress: env.contractAddress,
    contracts: env.contracts,
    apiBaseUrl: env.apiBaseUrl,
    rpcUrls: env.rpcUrls as Record<number, string>,
    explorerUrls: env.explorerUrls as Record<number, string>,
    // 网络信息
    network: {
      chainId: env.defaultChainId,
      name: defaultNetworkInfo.name,
      shortName: defaultNetworkInfo.shortName,
      currency: defaultNetworkInfo.currency,
      rpcUrl: defaultNetworkInfo.rpcUrl,
      explorer: defaultNetworkInfo.explorer,
      testnet: defaultNetworkInfo.testnet
    },
    // 环境特定配置
    enableDebug: env.enableDebug,
    enableLogging: env.enableLogging,
    enableAnalytics: env.enableAnalytics,
    enableAutoConnect: env.enableAutoConnect, // 自动连接控制
    appTitle: env.appTitle,
    appVersion: env.appVersion,
    // 环境信息
    environment: getCurrentEnvironmentName(),
    buildTime, // 使用构建时的时间戳
  };

  return cachedConfig;
}

// 获取当前环境的合约地址
export const getCurrentContracts = () => {
  return getCurrentEnvironment().contracts
}

// 获取特定合约地址
export const getContractAddress = (contractType: keyof ReturnType<typeof getCurrentContracts>) => {
  return getCurrentContracts()[contractType]
}

// 验证合约地址格式
export const validateContractAddress = (address: string): boolean => {
  // 检查地址格式：0x + 40个十六进制字符
  const addressRegex = /^0x[a-fA-F0-9]{40}$/
  return addressRegex.test(address)
}

// 获取并验证合约地址
export const getValidatedContractAddress = (contractType: keyof ReturnType<typeof getCurrentContracts>): string | null => {
  const address = getContractAddress(contractType)
  if (validateContractAddress(address)) {
    return address
  }
  console.warn(`无效的合约地址 ${contractType}: ${address}`)
  return null
}

// 检查当前环境的所有合约地址
export const validateCurrentEnvironmentContracts = (): { valid: boolean; errors: string[] } => {
  const contracts = getCurrentContracts()
  const errors: string[] = []

  Object.entries(contracts).forEach(([name, address]) => {
    if (!validateContractAddress(address)) {
      errors.push(`${name}: ${address}`)
    }
  })

  return {
    valid: errors.length === 0,
    errors
  }
}

// 导出环境常量
export const PROJECT_ID = '4da3a9733fc15319e0980865c4d45ab5'
export const BSC_MAINNET_CONTRACT = "0xeA2855AB133C508df181b2dDeE6A742cf0ed50fe"; // BSC主网合约地址
export const BSC_MAINNET_RPC = 'https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/'
export const BSC_MAINNET_EXPLORER = 'https://bscscan.com'

// API配置常量
export const API_BASE_URL_DEV = 'https://api.gbpay.vip'
export const API_BASE_URL_PROD = "https://api.gbpay.vip";

// 网络配置映射
export const NETWORK_CONFIG = {
  1: {
    name: 'Ethereum Mainnet',
    shortName: 'ETH',
    currency: 'ETH',
    rpcUrl: 'https://mainnet.infura.io/v3/4da3a9733fc15319e0980865c4d45ab5',
    explorer: 'https://etherscan.io',
    testnet: false
  },
  56: {
    name: 'BSC Mainnet',
    shortName: 'BSC',
    currency: 'BNB',
    rpcUrl: 'https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/', // QuikNode RPC
    explorer: 'https://bscscan.com',
    testnet: false
  },
  97: {
    name: 'BSC Testnet',
    shortName: 'BSC Test',
    currency: 'tBNB',
    rpcUrl: 'https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/', // QuikNode RPC
    explorer: 'https://testnet.bscscan.com',
    testnet: true
  },
  137: {
    name: 'Polygon Mainnet',
    shortName: 'POLYGON',
    currency: 'MATIC',
    rpcUrl: 'https://polygon-rpc.com',
    explorer: 'https://polygonscan.com',
    testnet: false
  }
} as const;

// 获取网络信息
export const getNetworkInfo = (chainId: number) => {
  return NETWORK_CONFIG[chainId as keyof typeof NETWORK_CONFIG] || {
    name: `Chain ID ${chainId}`,
    shortName: `CHAIN_${chainId}`,
    currency: 'Unknown',
    rpcUrl: '',
    explorer: '',
    testnet: false
  };
};

// 获取默认网络信息
export const getDefaultNetworkInfo = () => {
  const { defaultChainId } = getCurrentConfig();
  return getNetworkInfo(defaultChainId);
};

// 检查是否为测试网络
export const isTestnet = (chainId: number) => {
  const networkInfo = getNetworkInfo(chainId);
  return networkInfo.testnet;
};

// 检查当前环境是否为测试网络
export const isCurrentEnvironmentTestnet = () => {
  const { defaultChainId } = getCurrentConfig();
  return isTestnet(defaultChainId);
};
