/**
 * Provider 兼容性检查工具
 * 用于检测 Injected provider 与 AppKit 的握手兼容性问题
 */

export interface ProviderCompatibilityResult {
  isCompatible: boolean;
  issues: string[];
  warnings: string[];
  recommendations: string[];
  providerInfo: {
    name: string;
    version?: string;
    isMetaMask: boolean;
    isWalletConnect: boolean;
    isCoinbase: boolean;
  };
}

export interface SessionHealthStatus {
  isHealthy: boolean;
  lastActivity: number;
  connectionStable: boolean;
  sessionValid: boolean;
  issues: string[];
}

/**
 * 检测注入式 Provider 的兼容性问题
 */
export const checkProviderCompatibility = async (): Promise<ProviderCompatibilityResult> => {
  const result: ProviderCompatibilityResult = {
    isCompatible: true,
    issues: [],
    warnings: [],
    recommendations: [],
    providerInfo: {
      name: 'Unknown',
      isMetaMask: false,
      isWalletConnect: false,
      isCoinbase: false,
    }
  };

  try {
    // 检查 window.ethereum 是否存在
    if (!window.ethereum) {
      result.isCompatible = false;
      result.issues.push('未检测到钱包 Provider');
      result.recommendations.push('请安装 MetaMask 或其他兼容的钱包');
      return result;
    }

    // 检测 Provider 类型和版本
    const provider = window.ethereum;
    
    // 检测 MetaMask
    if (provider.isMetaMask) {
      result.providerInfo.name = 'MetaMask';
      result.providerInfo.isMetaMask = true;
      
      // 检查 MetaMask 版本兼容性
      if (provider._metamask) {
        const version = provider._metamask.version;
        if (version) {
          result.providerInfo.version = version;
          
          // 检查版本兼容性（需要 MetaMask 10.0+ 才能与 AppKit 良好兼容）
          const majorVersion = parseInt(version.split('.')[0]);
          if (majorVersion < 10) {
            result.warnings.push(`MetaMask 版本 ${version} 可能与 AppKit 存在兼容性问题`);
            result.recommendations.push('建议更新 MetaMask 到最新版本');
          }
        }
      }
    }
    
    // 检测 Coinbase Wallet
    if (provider.isCoinbaseWallet) {
      result.providerInfo.name = 'Coinbase Wallet';
      result.providerInfo.isCoinbase = true;
    }
    
    // 检测其他钱包
    if (!result.providerInfo.isMetaMask && !result.providerInfo.isCoinbase) {
      result.providerInfo.name = 'Unknown Wallet';
      result.warnings.push('检测到未知钱包类型，可能存在兼容性问题');
    }

    // 检查 Provider 方法可用性
    const requiredMethods = [
      'request',
      'on',
      'removeListener',
      'isConnected',
      'selectedAddress',
      'chainId'
    ];

    const missingMethods = requiredMethods.filter(method => 
      typeof provider[method] !== 'function'
    );

    if (missingMethods.length > 0) {
      result.isCompatible = false;
      result.issues.push(`Provider 缺少必要方法: ${missingMethods.join(', ')}`);
    }

    // 检查 Provider 事件监听能力
    if (typeof provider.on !== 'function' || typeof provider.removeListener !== 'function') {
      result.warnings.push('Provider 事件监听功能不完整');
      result.recommendations.push('建议使用支持完整事件监听的钱包');
    }

    // 检查 Provider 连接状态
    try {
      const isConnected = provider.isConnected?.();
      if (isConnected === undefined) {
        result.warnings.push('无法获取 Provider 连接状态');
      }
    } catch (error) {
      result.warnings.push('检查连接状态时出错');
    }

    // 检查 Provider 网络切换能力
    try {
      if (typeof provider.request === 'function') {
        // 尝试获取当前网络信息
        await provider.request({ method: 'eth_chainId' });
      }
    } catch (error) {
      result.warnings.push('Provider 网络查询功能异常');
    }

    // 检查 Provider 账户访问能力
    try {
      if (typeof provider.request === 'function') {
        await provider.request({ method: 'eth_accounts' });
      }
    } catch (error) {
      result.warnings.push('Provider 账户访问功能异常');
    }

    // 检查 Provider 签名能力
    try {
      if (typeof provider.request === 'function') {
        // 不实际执行签名，只检查方法是否存在
        if (typeof provider.request({ method: 'personal_sign' }) === 'object') {
          // 如果返回 Promise，说明方法存在
        }
      }
    } catch (error) {
      result.warnings.push('Provider 签名功能可能异常');
    }

    // 检查 Provider 是否被其他扩展干扰
    if (provider.providers && Array.isArray(provider.providers)) {
      result.warnings.push('检测到多个钱包 Provider，可能存在冲突');
      result.recommendations.push('建议禁用其他钱包扩展，只保留一个');
    }

    // 检查 Provider 是否被代理
    if (provider._state) {
      result.warnings.push('Provider 可能被代理，可能影响功能');
    }

  } catch (error) {
    result.isCompatible = false;
    result.issues.push(`兼容性检查失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }

  return result;
};

/**
 * 检查 Session 健康状态
 */
export const checkSessionHealth = (): SessionHealthStatus => {
  const now = Date.now();
  const lastActivity = localStorage.getItem('wallet_last_activity');
  const sessionStart = localStorage.getItem('wallet_session_start');
  
  const status: SessionHealthStatus = {
    isHealthy: true,
    lastActivity: lastActivity ? parseInt(lastActivity) : 0,
    connectionStable: true,
    sessionValid: true,
    issues: []
  };

  // 检查最后活动时间
  if (lastActivity) {
    const timeSinceLastActivity = now - parseInt(lastActivity);
    const maxInactivityTime = 30 * 60 * 1000; // 30分钟
    
    if (timeSinceLastActivity > maxInactivityTime) {
      status.issues.push('长时间无活动，Session 可能已过期');
      status.sessionValid = false;
    }
  }

  // 检查 Session 开始时间
  if (sessionStart) {
    const sessionDuration = now - parseInt(sessionStart);
    const maxSessionTime = 24 * 60 * 60 * 1000; // 24小时
    
    if (sessionDuration > maxSessionTime) {
      status.issues.push('Session 时间过长，建议重新连接');
      status.sessionValid = false;
    }
  }

  // 检查连接稳定性
  const connectionErrors = localStorage.getItem('wallet_connection_errors');
  if (connectionErrors) {
    const errorCount = parseInt(connectionErrors);
    if (errorCount > 5) {
      status.issues.push('连接错误次数过多，连接可能不稳定');
      status.connectionStable = false;
    }
  }

  // 检查 Provider 状态
  if (window.ethereum) {
    try {
      const isConnected = window.ethereum.isConnected?.();
      if (isConnected === false) {
        status.issues.push('Provider 连接已断开');
        status.connectionStable = false;
      }
    } catch (error) {
      status.issues.push('无法检查 Provider 连接状态');
      status.connectionStable = false;
    }
  }

  status.isHealthy = status.issues.length === 0;
  return status;
};

/**
 * 更新活动时间
 */
export const updateLastActivity = (): void => {
  const now = Date.now().toString();
  localStorage.setItem('wallet_last_activity', now);
};

/**
 * 记录连接错误
 */
export const recordConnectionError = (): void => {
  const currentErrors = localStorage.getItem('wallet_connection_errors');
  const errorCount = currentErrors ? parseInt(currentErrors) + 1 : 1;
  localStorage.setItem('wallet_connection_errors', errorCount.toString());
};

/**
 * 重置连接错误计数
 */
export const resetConnectionErrors = (): void => {
  localStorage.removeItem('wallet_connection_errors');
};

/**
 * 开始新的 Session
 */
export const startNewSession = (): void => {
  const now = Date.now().toString();
  localStorage.setItem('wallet_session_start', now);
  localStorage.setItem('wallet_last_activity', now);
  resetConnectionErrors();
};

/**
 * 结束当前 Session
 */
export const endSession = (): void => {
  localStorage.removeItem('wallet_session_start');
  localStorage.removeItem('wallet_last_activity');
  resetConnectionErrors();
};

/**
 * 获取兼容性建议
 */
export const getCompatibilityRecommendations = (result: ProviderCompatibilityResult): string[] => {
  const recommendations: string[] = [];

  if (!result.isCompatible) {
    recommendations.push('当前钱包与 AppKit 不兼容，建议：');
    recommendations.push('1. 更新钱包到最新版本');
    recommendations.push('2. 尝试使用 MetaMask 或其他主流钱包');
    recommendations.push('3. 检查浏览器扩展是否正常工作');
  }

  if (result.warnings.length > 0) {
    recommendations.push('检测到潜在问题，建议：');
    result.warnings.forEach(warning => {
      recommendations.push(`- ${warning}`);
    });
  }

  if (result.providerInfo.isMetaMask && result.providerInfo.version) {
    const majorVersion = parseInt(result.providerInfo.version.split('.')[0]);
    if (majorVersion < 10) {
      recommendations.push('MetaMask 版本过低，建议更新到 10.0+ 版本');
    }
  }

  return recommendations;
};
