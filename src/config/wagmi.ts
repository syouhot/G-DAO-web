import { createConfig, http } from "wagmi";
import { bsc, bscTestnet } from "wagmi/chains";
import {
  injected,
  walletConnect,
  coinbaseWallet,
  metaMask
} from "@wagmi/connectors";
import { PROJECT_ID, getCurrentConfig, getCurrentEnvironment } from "../config/environment";

// 支持的链配置 - 仅BSC
export const SUPPORTED_CHAINS = {
  [bsc.id]: bsc,
  [bscTestnet.id]: bscTestnet
} as const;

// 链的显示名称 - 仅BSC
export const CHAIN_NAMES = {
  [bsc.id]: "BNB Smart Chain",
  [bscTestnet.id]: "BSC Testnet"
} as const;

// 链的图标 - 仅BSC
export const CHAIN_ICONS = {
  [bsc.id]: "🟡",
  [bscTestnet.id]: "🟡"
} as const;

// 钱包连接器优先级配置
const WALLET_PRIORITY = {
  HIGH: ["injected", "metaMask", "coinbaseWallet"],
  MEDIUM: ["walletConnect", "rainbow", "trust"],
  LOW: [
    "ledger",
    "safe",
    "okxWallet",
    "tokenPocket",
    "bitgetWallet",
    "imToken",
    "huobiWallet"
  ]
} as const;

// 创建 wagmi 配置 - 仅BSC
export const createWagmiConfig = () => {
  // 从环境配置获取 RPC URLs
  const env = getCurrentEnvironment();
  const bscMainnetRpc = (env.rpcUrls as Record<number, string>)[56] || "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/";
  const bscTestnetRpc = (env.rpcUrls as Record<number, string>)[97] || "https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/";
  
  return createConfig({
    chains: [
      bsc, // BSC主网
      bscTestnet // BSC测试网
    ],
    transports: {
      [bsc.id]: http(bscMainnetRpc), // BSC 主网：使用环境配置的 RPC
      // BSC 测试网：使用环境配置的 RPC，WalletConnect 只负责会话和签名
      [bscTestnet.id]: http(bscTestnetRpc)
    },
    // 优化后的连接器配置
    connectors: [
      // 高优先级连接器 - 用户最常用的钱包
      injected({
        shimDisconnect: true
      }),
      metaMask({}),
      coinbaseWallet({
        appName: "GBC Mobile",
        appLogoUrl: `${window.location.origin}/favicon.png`
      }),
      walletConnect({
        projectId: PROJECT_ID,
        // 禁用自动弹窗，由应用控制
        showQrModal: false,
        // 元数据配置
        metadata: {
          name: "GBC Mobile",
          description: "WEB3.0 价值互联网的落地应用",
          url: window.location.origin,
          icons: [`${window.location.origin}/favicon.png`]
        },
        // 重要：WalletConnect 只负责会话和签名，不提供 RPC
        // 所有链上请求都走自己的 RPC（通过 transports 配置）
        // 禁用 WalletConnect 的 RPC 服务，强制使用自定义 transports
        // 注意：wagmi 的 walletConnect 连接器会自动使用 transports 中配置的 RPC
        // 但为了确保不访问 WalletConnect RPC，我们在网络配置中明确指定了 RPC URL
      })
    ]
  });
};

// 默认链配置 - 根据环境配置动态选择
export const getDefaultChain = () => {
  const { defaultChainId } = getCurrentConfig();
  return defaultChainId === 56 ? bsc : bscTestnet;
};

// 为了向后兼容，保留 DEFAULT_CHAIN 导出（使用环境配置的默认链）
export const DEFAULT_CHAIN = getDefaultChain();

// 链的 RPC URL 配置 - 仅BSC（从环境配置动态获取）
// 注意：所有链上请求都走自己的 RPC，WalletConnect 只负责会话和签名
export const getChainRpcUrls = () => {
  const env = getCurrentEnvironment();
  const rpcUrls = env.rpcUrls as Record<number, string>;
  return {
    [bsc.id]: rpcUrls[56] || "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/",
    [bscTestnet.id]: rpcUrls[97] || "https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/"
} as const;
};

// 为了向后兼容，保留常量导出（使用环境配置）
export const CHAIN_RPC_URLS = getChainRpcUrls();

// 链的区块浏览器配置 - 仅BSC
export const CHAIN_EXPLORERS = {
  [bsc.id]: "https://bscscan.com",
  [bscTestnet.id]: "https://testnet.bscscan.com"
} as const;

// 获取链信息
export const getChainInfo = (chainId: number) => {
  const chain = SUPPORTED_CHAINS[chainId as keyof typeof SUPPORTED_CHAINS];
  if (!chain) return null;

  return {
    id: chain.id,
    name: CHAIN_NAMES[chain.id as keyof typeof CHAIN_NAMES],
    icon: CHAIN_ICONS[chain.id as keyof typeof CHAIN_ICONS],
    rpcUrl: CHAIN_RPC_URLS[chain.id as keyof typeof CHAIN_RPC_URLS],
    explorer: CHAIN_EXPLORERS[chain.id as keyof typeof CHAIN_EXPLORERS],
    nativeCurrency: chain.nativeCurrency
  };
};

// 检查链是否支持
export const isChainSupported = (chainId: number): boolean => {
  return chainId in SUPPORTED_CHAINS;
};

// 获取所有支持的链信息
export const getAllSupportedChains = () => {
  return Object.values(SUPPORTED_CHAINS).map((chain) => getChainInfo(chain.id));
};

// 新增：获取钱包连接器信息
export const getConnectorInfo = (connectorId: string) => {
  const connectorMap = {
    injected: { name: "Browser Wallet", icon: "🌐", priority: "HIGH" },
    metaMask: { name: "MetaMask", icon: "🦊", priority: "HIGH" },
    coinbaseWallet: { name: "Coinbase Wallet", icon: "🪙", priority: "HIGH" },
    walletConnect: { name: "WalletConnect", icon: "🔗", priority: "MEDIUM" },
    rainbow: { name: "Rainbow", icon: "🌈", priority: "MEDIUM" },
    trust: { name: "Trust Wallet", icon: "🛡️", priority: "MEDIUM" },
    ledger: { name: "Ledger", icon: "🔒", priority: "LOW" },
    safe: { name: "Safe", icon: "🏦", priority: "LOW" },
    okxWallet: { name: "OKX Wallet", icon: "📱", priority: "LOW" },
    tokenPocket: { name: "TokenPocket", icon: "💼", priority: "LOW" },
    bitgetWallet: { name: "Bitget Wallet", icon: "📱", priority: "LOW" },
    imToken: { name: "imToken", icon: "🔐", priority: "LOW" },
    huobiWallet: { name: "Huobi Wallet", icon: "🔥", priority: "LOW" }
  };

  return (
    connectorMap[connectorId as keyof typeof connectorMap] || {
      name: "Unknown Wallet",
      icon: "❓",
      priority: "LOW"
    }
  );
};

// 新增：按优先级分组连接器
export const getConnectorsByPriority = () => {
  return {
    high: WALLET_PRIORITY.HIGH,
    medium: WALLET_PRIORITY.MEDIUM,
    low: WALLET_PRIORITY.LOW
  };
};

// 新增：检查钱包是否可用
export const isWalletAvailable = (walletType: string): boolean => {
  if (typeof window === "undefined") return false;

  const walletChecks = {
    injected: () => !!window.ethereum,
    metaMask: () => !!window.ethereum?.isMetaMask,
    coinbaseWallet: () => !!window.ethereum?.isCoinbaseWallet,
    trust: () => !!window.ethereum?.isTrust,
    okxWallet: () => !!window.ethereum?.isOkxWallet,
    tokenPocket: () => !!window.ethereum?.isTokenPocket,
    bitgetWallet: () => !!window.ethereum?.isBitgetWallet,
    imToken: () => !!window.ethereum?.isImToken,
    huobiWallet: () => !!window.ethereum?.isHuobiWallet
  };

  const check = walletChecks[walletType as keyof typeof walletChecks];
  return check ? check() : false;
};

// BSC 测试网备用 RPC 配置（按优先级排序）
// 所有链上请求都走自己的 RPC，WalletConnect 只负责会话和签名
export const BSC_TESTNET_RPC_URLS = [
  "https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/", // QuikNode RPC（主要）
  "https://data-seed-prebsc-1-s1.binance.org:8545", // Development 环境和默认配置
  "https://data-seed-prebsc-2-s1.binance.org:8545", // 备用耕耘者 2
  "https://bsc-testnet.publicnode.com", // 备用耕耘者 3
  "https://bsc-testnet.public.blastapi.io", // 备用耕耘者 4
  "https://bsc-testnet.nodereal.io/v1/64a9df0874fb4a93b9d0a3849de012d3" // 备用耕耘者 5
] as const;

// 新增：获取 BSC 测试网最佳 RPC 耕耘者
export const getBestBscTestnetRPC = async (): Promise<string> => {
  const testRPC = async (url: string): Promise<{ url: string; latency: number }> => {
    const start = Date.now();
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_blockNumber',
          params: [],
          id: 1
        }),
        signal: AbortSignal.timeout(5000) // 5秒超时
      });
      
      if (response.ok) {
        const latency = Date.now() - start;
        return { url, latency };
      }
    } catch (error) {
      console.warn(`RPC 耕耘者 ${url} 测试失败:`, error);
    }
    return { url, latency: Infinity };
  };

  try {
    const results = await Promise.all(
      BSC_TESTNET_RPC_URLS.map(url => testRPC(url))
    );
    
    // 按延迟排序，选择最快的耕耘者
    const sortedResults = results
      .filter(result => result.latency !== Infinity)
      .sort((a, b) => a.latency - b.latency);
    
    if (sortedResults.length > 0) {
      console.log(`🚀 选择最佳 BSC 测试网 RPC: ${sortedResults[0].url} (延迟: ${sortedResults[0].latency}ms)`);
      return sortedResults[0].url;
    }
  } catch (error) {
    console.error("测试 RPC 耕耘者时出错:", error);
  }
  
  // 如果所有耕耘者都失败，返回第一个作为默认值
  console.warn("⚠️ 所有 RPC 耕耘者测试失败，使用默认耕耘者");
  return BSC_TESTNET_RPC_URLS[0];
};

// 新增：动态更新 BSC 测试网 RPC 配置
export const updateBscTestnetRPC = async (): Promise<string> => {
  try {
    const bestRPC = await getBestBscTestnetRPC();
    console.log(`🔄 建议更新 BSC 测试网 RPC 为: ${bestRPC}`);
    return bestRPC;
  } catch (error) {
    console.error("获取最佳 BSC 测试网 RPC 失败:", error);
    return BSC_TESTNET_RPC_URLS[0];
  }
};
