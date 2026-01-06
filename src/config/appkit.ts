import { createAppKit } from "@reown/appkit/react";
import { QueryClient } from "@tanstack/react-query";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { bsc, bscTestnet, arbitrum, mainnet, polygon } from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { PROJECT_ID, getCurrentConfig, getCurrentEnvironment } from "./environment";
import { isTPBrowser, ensureProviderReady } from "../utils/tpBrowserProvider";

/**
 * 支持的区块链网络配置
 * 支持多个主流区块链网络
 */
export const SUPPORTED_CHAINS = {
  [bsc.id]: bsc, // BSC 主网 (Chain ID: 56)
  [bscTestnet.id]: bscTestnet, // BSC 测试网 (Chain ID: 97)
  [arbitrum.id]: arbitrum, // Arbitrum One (Chain ID: 42161)
  [mainnet.id]: mainnet, // Ethereum 主网 (Chain ID: 1)
  [polygon.id]: polygon // Polygon (Chain ID: 137)
} as const;

// 缓存网络配置（配置在构建时确定，不会在运行时改变）
let cachedCustomBscTestnet: AppKitNetwork | null = null;
let cachedCustomBsc: AppKitNetwork | null = null;

// 创建自定义网络配置，明确指定 RPC URL，避免使用 WalletConnect 的默认 RPC
// 重要：所有链上请求都走自己的 RPC，WalletConnect 只负责会话和签名
// 从环境配置动态获取 RPC URLs
const getCustomBscTestnet = (): AppKitNetwork => {
  // 如果已经缓存，直接返回
  if (cachedCustomBscTestnet !== null) {
    return cachedCustomBscTestnet;
  }
  
  const env = getCurrentEnvironment();
  if (!env) {
    throw new Error('无法获取环境配置');
  }
  const rpcUrls = env.rpcUrls as Record<number, string>;
  const testnetRpc = rpcUrls[97] || "https://radial-rough-hill.bsc-testnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/";
  
  cachedCustomBscTestnet = {
    ...bscTestnet,
    rpcUrls: {
      default: {
        http: [testnetRpc],
      },
      public: {
        http: [
          testnetRpc,
          "https://data-seed-prebsc-1-s1.binance.org:8545",
          "https://data-seed-prebsc-2-s1.binance.org:8545",
        ],
      },
    },
  };
  
  return cachedCustomBscTestnet;
};

const getCustomBsc = (): AppKitNetwork => {
  // 如果已经缓存，直接返回
  if (cachedCustomBsc !== null) {
    return cachedCustomBsc;
  }
  
  const env = getCurrentEnvironment();
  if (!env) {
    throw new Error('无法获取环境配置');
  }
  const rpcUrls = env.rpcUrls as Record<number, string>;
  const mainnetRpc = rpcUrls[56] || "https://radial-rough-hill.bsc-mainnet.quiknode.pro/d408f021aa939e513cac60a34e1349223cb0b937/";
  
  cachedCustomBsc = {
    ...bsc,
    rpcUrls: {
      default: {
        http: [mainnetRpc],
      },
      public: {
        http: [mainnetRpc],
      },
    },
  };
  
  return cachedCustomBsc;
};

// 获取网络配置 - 使用自定义网络配置（测试网优先）
// 确保所有网络都使用自定义 RPC，而不是 WalletConnect 的默认 RPC
const getNetworks = (): [AppKitNetwork, ...AppKitNetwork[]] => {
  return [getCustomBscTestnet(), getCustomBsc()];
};

// 为了向后兼容，导出函数版本
export const getCustomBscTestnetNetwork = getCustomBscTestnet;
export const getCustomBscNetwork = getCustomBsc;

// 创建元数据对象
const metadata = {
  name: "GBC Mobile",
  description: "WEB3.0 价值互联网的落地应用",
  url: window.location.origin,
  icons: [`${window.location.origin}/favicon.png`]
};

// 创建 Wagmi Adapter
// 注意：所有链上请求都走自己的 RPC（在 wagmi.ts 的 transports 中配置）
// WalletConnect 只负责会话和签名，不提供 RPC
export const createWagmiAdapter = () => {
  return new WagmiAdapter({
    networks: getNetworks(), 
    projectId: PROJECT_ID,
    ssr: true
  });
};

// 为了向后兼容，保留默认导出
export const wagmiAdapter = createWagmiAdapter();

// 创建 AppKit 实例
export const createAppKitInstance = () => {
  // 从环境配置获取默认链ID，决定使用哪个网络作为默认网络
  const { defaultChainId } = getCurrentConfig();
  const networks = getNetworks();
  const defaultNetwork = defaultChainId === 56 ? getCustomBsc() : getCustomBscTestnet();
  
  return createAppKit({
    adapters: [createWagmiAdapter()],
    defaultNetwork: defaultNetwork, // 使用环境配置的默认网络
    networks: networks,
    projectId: PROJECT_ID,
    metadata,
    // 主题配置
    themeMode: "light",
    themeVariables: {
      "--w3m-color-mix": "#4D9AE2",
      "--w3m-color-mix-strength": 40,
      "--w3m-accent": "#4D9AE2",
      "--w3m-border-radius-master": "8px"
    },
    features: {
      analytics: false, // 可选 - 默认为你的云配置
      email: false
    },
    // 连接配置
    enableNetworkSwitch: true,
    // 错误处理配置
    enableInjected: true,
    enableEIP6963: true,
    enableCoinbase: true,
    enableWalletConnect: true,
    debug: true
  });
};

// 延迟初始化 AppKit 实例（用于 TP 浏览器）
export const createDelayedAppKitInstance = async () => {
  // 在 TP 浏览器中等待 Provider 注入
  if (isTPBrowser()) {
    console.log("检测到 TP 浏览器，等待 Provider 注入...");
    try {
      await ensureProviderReady();
      console.log("Provider 已就绪，创建 AppKit 实例");
    } catch (error) {
      console.warn("等待 Provider 注入失败，使用默认配置:", error);
    }
  }

  return createAppKitInstance();
};

// 创建 QueryClient
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10 // 10 minutes
    }
  }
});

// 导出配置
// export const appKit = createAppKitInstance();
