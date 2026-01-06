/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_DEFAULT_CHAIN_ID: string
  readonly VITE_CONTRACT_ADDRESS: string
  readonly VITE_PROJECT_ID: string
  readonly VITE_ENABLE_DEBUG: string
  readonly VITE_ENABLE_LOGGING: string
  readonly VITE_ENABLE_ANALYTICS: string
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_VERSION: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// 全局环境变量
declare global {
  const __APP_ENV__: string
  const __BUILD_TIME__: string
}
