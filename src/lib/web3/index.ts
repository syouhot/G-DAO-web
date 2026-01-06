/**
 * Web3 集成层统一导出
 * 单一职责：提供 Web3 相关模块的统一入口
 */
export { PROJECT_ID, SUPPORTED_NETWORKS, APP_METADATA, APPKIT_THEME } from './config'
export {
  createWagmiAdapter,
  getWagmiConfigFromAdapter,
  ensureWagmiConfigSsr,
  initializeAppKit,
  createQueryClient,
} from './init'

