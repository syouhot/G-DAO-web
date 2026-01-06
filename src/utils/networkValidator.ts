import { getCurrentConfig, getNetworkInfo, NETWORK_CONFIG } from '../config/environment'

// 网络配置验证结果
export interface NetworkValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
  recommendations: string[]
}

// 验证网络配置
export const validateNetworkConfig = (): NetworkValidationResult => {
  const config = getCurrentConfig()
  const errors: string[] = []
  const warnings: string[] = []
  const recommendations: string[] = []

  // 验证默认链ID
  if (!config.defaultChainId) {
    errors.push('默认链ID未配置')
  } else {
    // 检查链ID是否在支持的网络中
    if (!(config.defaultChainId in NETWORK_CONFIG)) {
      warnings.push(`默认链ID ${config.defaultChainId} 不在预定义的支持网络中`)
    }

    // 获取网络信息
    const networkInfo = getNetworkInfo(config.defaultChainId)
    
    // 检查是否为测试网络
    if (networkInfo.testnet && config.environment === 'production') {
      warnings.push('生产环境使用了测试网络，这可能不是预期的配置')
    }

    // 检查RPC URL配置
    if (config.rpcUrls[config.defaultChainId as keyof typeof config.rpcUrls]) {
      const rpcUrl = config.rpcUrls[config.defaultChainId as keyof typeof config.rpcUrls]
      if (!rpcUrl || rpcUrl === '') {
        errors.push(`链ID ${config.defaultChainId} 的RPC URL未配置`)
      }
    } else {
      warnings.push(`链ID ${config.defaultChainId} 的RPC URL未在环境配置中定义`)
    }

    // 检查浏览器URL配置
    if (config.explorerUrls[config.defaultChainId as keyof typeof config.explorerUrls]) {
      const explorerUrl = config.explorerUrls[config.defaultChainId as keyof typeof config.explorerUrls]
      if (!explorerUrl || explorerUrl === '') {
        warnings.push(`链ID ${config.defaultChainId} 的浏览器URL未配置`)
      }
    } else {
      warnings.push(`链ID ${config.defaultChainId} 的浏览器URL未在环境配置中定义`)
    }
  }

  // 验证合约地址
  if (!config.contractAddress || config.contractAddress === '') {
    errors.push('主合约地址未配置')
  }

  // 验证合约配置
  Object.entries(config.contracts).forEach(([name, address]) => {
    if (!address || address === '') {
      errors.push(`合约 ${name} 地址未配置`)
    } else if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      errors.push(`合约 ${name} 地址格式无效: ${address}`)
    }
  })

  // 验证API配置
  if (!config.apiBaseUrl || config.apiBaseUrl === '') {
    errors.push('API基础URL未配置')
  }

  // 生成建议
  if (config.environment === 'development' && !config.enableDebug) {
    recommendations.push('开发环境建议开启调试模式')
  }

  if (config.environment === 'production' && config.enableDebug) {
    recommendations.push('生产环境建议关闭调试模式')
  }

  if (warnings.length > 0) {
    recommendations.push('请检查网络配置警告，确保配置符合预期')
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    recommendations
  }
}

// 获取网络配置摘要
export const getNetworkConfigSummary = () => {
  const config = getCurrentConfig()
  const networkInfo = getNetworkInfo(config.defaultChainId)
  
  return {
    environment: config.environment,
    defaultChainId: config.defaultChainId,
    networkName: networkInfo.name,
    isTestnet: networkInfo.testnet,
    currency: networkInfo.currency,
    contractCount: Object.keys(config.contracts).length,
    hasValidRpc: !!(config.rpcUrls[config.defaultChainId as keyof typeof config.rpcUrls]),
    hasValidExplorer: !!(config.explorerUrls[config.defaultChainId as keyof typeof config.explorerUrls])
  }
}

// 检查网络配置是否适合当前环境
export const isNetworkConfigSuitableForEnvironment = (): boolean => {
  const config = getCurrentConfig()
  const networkInfo = getNetworkInfo(config.defaultChainId)
  
  // 生产环境不应该使用测试网络
  if (config.environment === 'production' && networkInfo.testnet) {
    return false
  }
  
  // 开发环境可以使用测试网络或主网
  if (config.environment === 'development') {
    return true
  }
  
  // 测试环境建议使用测试网络
  if (config.environment === 'staging' && !networkInfo.testnet) {
    return false
  }
  
  return true
}
