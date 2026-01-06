// 检测是否在钱包内置浏览器中
export const isInWalletBrowser = (): boolean => {
  const userAgent = navigator.userAgent.toLowerCase()
  
  // 检测常见的钱包内置浏览器标识
  const walletBrowsers = [
    'metamask',
    'trust wallet',
    'imtoken',
    'tokenpocket',
    'bitpie',
    'huobi wallet',
    'okx wallet',
    'coinbase wallet',
    'rainbow',
    'argent',
    'gnosis safe',
    'walletconnect',
    'reown',
    'appkit'
  ]

  return walletBrowsers.some(wallet => userAgent.includes(wallet))
}

// 检测是否在移动设备上
export const isMobileDevice = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

// 检测是否支持Web3功能
export const isWeb3Supported = (): boolean => {
  return typeof window !== 'undefined' && 
         (typeof (window as any).ethereum !== 'undefined' || 
          typeof (window as any).web3 !== 'undefined' ||
          isInWalletBrowser())
}

// 获取当前环境信息
export const getEnvironmentInfo = () => {
  return {
    isWalletBrowser: isInWalletBrowser(),
    isMobile: isMobileDevice(),
    isWeb3Supported: isWeb3Supported(),
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    cookieEnabled: navigator.cookieEnabled,
    onLine: navigator.onLine
  }
}

// 检测是否支持特定功能
export const checkFeatureSupport = () => {
  const features = {
    localStorage: typeof Storage !== 'undefined',
    sessionStorage: typeof sessionStorage !== 'undefined',
    indexedDB: typeof indexedDB !== 'undefined',
    serviceWorker: 'serviceWorker' in navigator,
    pushManager: 'PushManager' in window,
    geolocation: 'geolocation' in navigator,
    webGL: (() => {
      try {
        const canvas = document.createElement('canvas')
        return !!(window.WebGLRenderingContext && 
                 (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')))
      } catch (e) {
        return false
      }
    })(),
    webRTC: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    webAssembly: typeof WebAssembly === 'object'
  }

  return features
}

// 获取推荐的钱包列表
export const getRecommendedWallets = () => {
  const wallets = [
    {
      name: 'MetaMask',
      description: '最受欢迎的以太坊钱包',
      url: 'https://metamask.io',
      icon: '🦊'
    },
    {
      name: 'Trust Wallet',
      description: '币安官方钱包',
      url: 'https://trustwallet.com',
      icon: '🛡️'
    },
    {
      name: 'imToken',
      description: '专业的数字资产管理钱包',
      url: 'https://imtoken.com',
      icon: '🔐'
    },
    {
      name: 'TokenPocket',
      description: '多链数字钱包',
      url: 'https://www.tokenpocket.pro',
      icon: '💼'
    }
  ]

  return wallets
}

// 显示环境检测结果
export const logEnvironmentInfo = () => {
  if (import.meta.env.DEV) {
    console.group('🌍 环境检测结果')
    console.log('环境信息:', getEnvironmentInfo())
    console.log('功能支持:', checkFeatureSupport())
    console.log('推荐钱包:', getRecommendedWallets())
    console.groupEnd()
  }
}
