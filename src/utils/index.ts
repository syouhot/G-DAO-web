// 检测是否在钱包内置浏览器中
const isWalletBrowser = (): boolean => {
  const userAgent = navigator.userAgent.toLowerCase()
  const walletBrowsers = [
    'metamask', 'trust wallet', 'imtoken', 'tokenpocket', 'bitpie',
    'huobi wallet', 'okx wallet', 'coinbase wallet', 'rainbow',
    'argent', 'gnosis safe', 'walletconnect', 'reown', 'appkit'
  ]
  return walletBrowsers.some(wallet => userAgent.includes(wallet))
}

// 创建临时文本区域并复制
const createTempTextArea = (text: string): boolean => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.cssText = 'position:fixed;left:-999999px;top:-999999px;opacity:0;pointer-events:none'
  textArea.setAttribute('readonly', '')
  textArea.setAttribute('tabindex', '-1')
  
  document.body.appendChild(textArea)
  
  try {
    // 尝试选择文本
    textArea.select()
  } catch {
    try {
      textArea.setSelectionRange(0, textArea.value.length)
    } catch {
      // 如果选择失败，继续尝试复制
    }
  }
  
  // 尝试复制
  let result = false
  try {
    result = document.execCommand('copy')
  } catch {
    // 忽略execCommand错误
  }
  
  // 清理
  document.body.removeChild(textArea)
  return result
}

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    // 方法1: 现代剪贴板API (优先)
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        // 失败时继续尝试其他方法
      }
    }

    // 方法2: 针对钱包内置浏览器的优化处理
    if (isWalletBrowser()) {
      if (createTempTextArea(text)) {
        return true
      }
    }

    // 方法3: 通用降级方案
    if (createTempTextArea(text)) {
      return true
    }

    // 方法4: 尝试非安全上下文的剪贴板API
    if (navigator.clipboard && !window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        // 忽略错误
      }
    }

    return false
    
  } catch {
    return false
  }
}

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

export const formatCurrency = (amount: number, currency = 'USDT'): string => {
  return `${formatNumber(amount)} ${currency}`
}

/**
 * 检测错误是否为用户取消支付/交易
 * @param error 错误对象
 * @returns 如果用户取消了支付，返回 true；否则返回 false
 */
export const isUserCancelledTransaction = (error: unknown): boolean => {
  if (!error) return false

  // 检查错误码（MetaMask 等钱包通常使用 4001 表示用户拒绝）
  const errorObj = error as { code?: number | string; message?: string; reason?: string; shortMessage?: string }
  
  // 检查错误码
  if (errorObj?.code === 4001 || errorObj?.code === '4001') {
    return true
  }

  // 检查错误消息中是否包含取消相关的关键词
  const errorMessage = (
    errorObj?.message || 
    errorObj?.reason || 
    errorObj?.shortMessage || 
    String(error)
  ).toLowerCase()

  const cancelKeywords = [
    'reject',
    'rejected',
    'cancel',
    'cancelled',
    'cancelled by user',
    'user denied',
    'user rejected',
    'denied transaction',
    'user cancelled',
    'user canceled',
    'transaction was rejected',
    'user rejected the request',
    'user denied transaction',
    'action_cancelled',
    'action cancelled'
  ]

  return cancelKeywords.some(keyword => errorMessage.includes(keyword))
}

/**
 * 获取用户友好的错误消息
 * @param error 错误对象
 * @param defaultMessage 默认错误消息
 * @returns 用户友好的错误消息
 */
export const getTransactionErrorMessage = (error: unknown, defaultMessage = '操作失败，请重试'): string => {
  if (isUserCancelledTransaction(error)) {
    return '已取消支付'
  }

  const errorObj = error as { message?: string; reason?: string; shortMessage?: string }
  return errorObj?.message || errorObj?.reason || errorObj?.shortMessage || defaultMessage
}
