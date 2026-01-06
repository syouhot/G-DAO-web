// 导出所有providers
export { AppProvider, useAppState, useAppActions, useAppContext } from './AppProvider';
export { WalletProvider, useWalletContext } from './WalletProvider';
export { 
  UnifiedProvider, 
  useUnifiedContext, 
  useAppContext as useUnifiedAppContext,
  useAppState as useUnifiedAppState,
  useAppActions as useUnifiedAppActions,
  useWallet as useUnifiedWallet,
  useUnifiedUser,
  useApp as useUnifiedApp
} from './UnifiedProvider';

// 导出类型
export type { AppState, AppActions, AppContextType } from './AppProvider';
export type { WalletState, WalletActions, WalletContextType } from './WalletProvider';
export type { 
  UnifiedContextType, 
  WalletState as UnifiedWalletState, 
  UserState, 
  AppState as UnifiedAppState, 
  WalletActions as UnifiedWalletActions, 
  UserActions, 
  AppActions as UnifiedAppActions 
} from './UnifiedProvider';


export { HomePageProvider, useHomePageContext } from './HomePageProvider';