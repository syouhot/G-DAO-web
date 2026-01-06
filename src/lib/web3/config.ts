/**
 * Web3 配置层
 * 单一职责：管理 Web3 相关配置
 */
import { mainnet, sepolia, polygon, arbitrum, optimism } from '@reown/appkit/networks'

export const PROJECT_ID = '4da3a9733fc15319e0980865c4d45ab5'

if (!PROJECT_ID) {
  throw new Error('Project ID is not defined. Please set it in the .env file.')
}

export const SUPPORTED_NETWORKS = [mainnet, sepolia, polygon, arbitrum, optimism]

export const APP_METADATA = {
  name: 'G-DAO',
  description: 'Best Practice DApp with React + Tailwind + Reown + Wagmi + Viem + MUI',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://mywebsite.com',
  icons: ['https://avatars.githubusercontent.com/u/179229932'],
} as const

export const APPKIT_THEME = {
  themeMode: 'light' as const,
  themeVariables: {
    // 主色调
    '--w3m-accent': '#2E7CD0',
    '--w3m-background': '#FFFFFF',
    '--w3m-background-color': '#FFFFFF',
    
    // 文字颜色
    '--w3m-color-fg': '#0C1828',
    '--w3m-color-fg-1': '#51678E',
    '--w3m-color-fg-2': '#91A0BB',
    
    // 边框和圆角
    '--w3m-border-radius': '8px',
    '--w3m-border-radius-master': '8px',
    
    // 按钮样式
    '--w3m-button-border-radius': '8px',
    '--w3m-button-hover-highlight-border-radius': '8px',
    
    // 字体
    '--w3m-font-size': '14px',
    '--w3m-font-family': 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
  },
} as const

