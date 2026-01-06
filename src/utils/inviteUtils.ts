// 邀请链接工具类
export class InviteUtils {
  private static readonly INVITE_BASE_URL = 'https://gbpay.vip'
  private static readonly INVITE_PATH = '/'
  
  /**
   * 生成邀请链接
   * @param inviteCode 邀请码
   * @param platform 平台类型
   * @param customMessage 自定义消息
   * @returns 完整的邀请链接
   */
  static generateInviteLink(
    inviteCode: string,
    platform: 'web' | 'mobile' | 'social' = 'web',
    customMessage?: string
  ): string {
    const baseUrl = this.INVITE_BASE_URL
    const path = this.INVITE_PATH
    
    let url = `${baseUrl}${path}?ref=${encodeURIComponent(inviteCode)}`
    
    if (platform !== 'web') {
      url += `&platform=${platform}`
    }
    
    if (customMessage) {
      url += `&message=${encodeURIComponent(customMessage)}`
    }
    
    return url
  }

  /**
   * 生成短链接（模拟）
   * @param fullUrl 完整链接
   * @returns 短链接
   */
  static generateShortLink(fullUrl: string): string {
    // 这里可以集成短链接服务，如bit.ly等
    // 目前返回模拟的短链接
    const hash = this.generateHash(fullUrl)
    return `${this.INVITE_BASE_URL}/s/${hash}`
  }

  /**
   * 生成二维码数据URL
   * @param inviteLink 邀请链接
   * @returns 二维码数据URL
   */
  static async generateQRCode(inviteLink: string): Promise<string> {
    try {
      // 这里可以集成二维码生成库，如qrcode.js
      // 目前返回模拟的二维码数据
      const qrData = `data:image/svg+xml;base64,${btoa(`
        <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="200" fill="white"/>
          <text x="100" y="100" text-anchor="middle" fill="black">邀请链接</text>
          <text x="100" y="120" text-anchor="middle" fill="gray" font-size="12">${inviteLink}</text>
        </svg>
      `)}`
      
      return qrData
    } catch (error) {
      console.error('生成二维码失败:', error)
      return ''
    }
  }

  /**
   * 生成分享文本
   * @param inviteCode 邀请码
   * @param platform 平台类型
   * @param customMessage 自定义消息
   * @returns 分享文本
   */
  static generateShareText(
    inviteCode: string,
    platform: 'web' | 'mobile' | 'social' = 'web',
    customMessage?: string
  ): string {
    const baseText = `🎉 邀请您加入GBC生态！\n\n使用我的邀请码：${inviteCode}\n\n`
    
    let platformText = ''
    switch (platform) {
      case 'mobile':
        platformText = '📱 移动端专属邀请\n'
        break
      case 'social':
        platformText = '🌐 社交平台邀请\n'
        break
      default:
        platformText = '💻 网页端邀请\n'
    }
    
    const rewardText = '🎁 注册即可获得丰厚奖励！\n\n'
    const linkText = `🔗 邀请链接：${this.generateInviteLink(inviteCode, platform, customMessage)}`
    
    let finalText = baseText + platformText + rewardText + linkText
    
    if (customMessage) {
      finalText = `${customMessage}\n\n${finalText}`
    }
    
    return finalText
  }

  /**
   * 解析邀请链接
   * @param inviteLink 邀请链接
   * @returns 解析结果
   */
  static parseInviteLink(inviteLink: string): {
    inviteCode: string
    platform: 'web' | 'mobile' | 'social'
    customMessage?: string
    isValid: boolean
  } {
    try {
      const url = new URL(inviteLink)
      const inviteCode = url.searchParams.get('ref') || url.searchParams.get('code')
      const platform = url.searchParams.get('platform') as 'web' | 'mobile' | 'social' || 'web'
      const customMessage = url.searchParams.get('message')
      
      if (!inviteCode) {
        return {
          inviteCode: '',
          platform: 'web',
          isValid: false
        }
      }
      
      return {
        inviteCode,
        platform,
        customMessage: customMessage || undefined,
        isValid: true
      }
    } catch (error) {
      return {
        inviteCode: '',
        platform: 'web',
        isValid: false
      }
    }
  }

  /**
   * 验证邀请码格式
   * @param inviteCode 邀请码
   * @returns 是否有效
   */
  static validateInviteCode(inviteCode: string): boolean {
    // 邀请码格式验证规则
    // 1. 长度在6-20个字符之间
    // 2. 只能包含字母、数字、下划线
    // 3. 不能以数字开头
    const pattern = /^[a-zA-Z_][a-zA-Z0-9_]{5,19}$/
    return pattern.test(inviteCode)
  }

  /**
   * 生成邀请码
   * @returns 生成的邀请码
   */
  static generateInviteCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_'
    let result = ''
    
    // 首字符不能是数字
    result += chars.charAt(Math.floor(Math.random() * 53)) // 0-52是字母和下划线
    
    // 生成剩余字符
    for (let i = 1; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    
    return result
  }

  /**
   * 获取邀请链接统计信息
   * @param inviteCode 邀请码
   * @returns 统计信息
   */
  static getInviteLinkStats(inviteCode: string): {
    totalClicks: number
    totalRegistrations: number
    conversionRate: number
    lastActivity: string
  } {
    // 这里可以从localStorage或API获取统计数据
    // 目前返回模拟数据
    const stats = localStorage.getItem(`invite_stats_${inviteCode}`)
    
    if (stats) {
      return JSON.parse(stats)
    }
    
    return {
      totalClicks: 0,
      totalRegistrations: 0,
      conversionRate: 0,
      lastActivity: new Date().toISOString()
    }
  }

  /**
   * 记录邀请链接点击
   * @param inviteCode 邀请码
   */
  static recordInviteClick(inviteCode: string): void {
    const stats = this.getInviteLinkStats(inviteCode)
    stats.totalClicks++
    stats.lastActivity = new Date().toISOString()
    stats.conversionRate = stats.totalRegistrations / stats.totalClicks
    
    localStorage.setItem(`invite_stats_${inviteCode}`, JSON.stringify(stats))
  }

  /**
   * 记录邀请注册成功
   * @param inviteCode 邀请码
   */
  static recordInviteRegistration(inviteCode: string): void {
    const stats = this.getInviteLinkStats(inviteCode)
    stats.totalRegistrations++
    stats.lastActivity = new Date().toISOString()
    stats.conversionRate = stats.totalRegistrations / stats.totalClicks
    
    localStorage.setItem(`invite_stats_${inviteCode}`, JSON.stringify(stats))
  }

  /**
   * 生成哈希值
   * @param input 输入字符串
   * @returns 哈希值
   */
  private static generateHash(input: string): string {
    let hash = 0
    if (input.length === 0) return hash.toString()
    
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // 转换为32位整数
    }
    
    return Math.abs(hash).toString(36)
  }

  /**
   * 获取邀请链接的社交媒体分享配置
   * @param inviteCode 邀请码
   * @param platform 平台类型
   * @returns 分享配置
   */
  static getSocialShareConfig(
    inviteCode: string,
    platform: 'web' | 'mobile' | 'social' = 'web'
  ): {
    title: string
    description: string
    url: string
    image?: string
  } {
    const inviteLink = this.generateInviteLink(inviteCode, platform)
    
    return {
      title: '🎉 邀请您加入GBC生态！',
      description: `使用我的邀请码：${inviteCode}，注册即可获得丰厚奖励！`,
      url: inviteLink,
      image: `${this.INVITE_BASE_URL}/images/invite-share.jpg`
    }
  }

  /**
   * 复制邀请链接到剪贴板
   * @param inviteLink 邀请链接
   * @returns 是否成功
   */
  static async copyToClipboard(inviteLink: string): Promise<boolean> {
    // 导入主工具函数以避免重复代码
    const { copyToClipboard: mainCopyToClipboard } = await import('./index')
    return mainCopyToClipboard(inviteLink)
  }
}

// 导出工具类实例
export const inviteUtils = new InviteUtils()

