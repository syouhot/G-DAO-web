import { ThemeProvider, createTheme, CssBaseline, Snackbar, Alert } from '@mui/material'
import { AppRouter } from './router'
import InviteCodeModal from './components/InviteCodeModal'
import HomePage from './pages/HomePage'
import { useInviteCodeModal } from './store/inviteCodeModal'
import AutoAuthProvider from './components/AutoAuthProvider'
import { UnifiedProvider } from './providers/UnifiedProvider'
import { useAutoSwitchChain } from './hooks/web3'
import { getCurrentConfig } from './config/environment'
import { userApiService } from './service/userApi'
import { useState, useEffect, useRef } from 'react'
import { useAppContext, useAppActions } from './providers/AppProvider'
import { useWeb3Account } from './hooks/web3/useWeb3Account'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0ea5e9',
    },
    secondary: {
      main: '#0284c7',
    },
  },
  typography: {
    fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
  },
})

/**
 * App 组件
 * 
 * 使用 UnifiedProvider 统一管理所有 Provider：
 * - QueryClientProvider (最外层)
 * - WagmiProvider (中间层)
 * - AppKitProvider (内层)
 * - AppProvider (最内层，提供应用全局状态)
 * 
 * UnifiedProvider 已经包含了正确的 Provider 嵌套顺序和配置
 */
function App() {
  return (
    <UnifiedProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AutoAuthProvider enabled={true}>
          <AppContent />
        </AutoAuthProvider>
      </ThemeProvider>
    </UnifiedProvider>
  )
}

/**
 * App 内容组件
 * 用于在 Provider 内部使用 hooks
 */
function AppContent() {
  const { isOpen, closeModal, openModal } = useInviteCodeModal()
  const { state, actions } = useAppContext()
  const { isConnected } = useWeb3Account()
  const hasCheckedRef = useRef(false) // 防止重复检查
  // 从环境配置获取默认链ID
  const { defaultChainId } = getCurrentConfig()
  const chainName = defaultChainId === 56 ? 'BSC 主网' : defaultChainId === 97 ? 'BSC 测试网' : `链 ${defaultChainId}`
  

  // 自动切换到环境配置的默认链
  useAutoSwitchChain({
    enabled: true,
    targetChainId: defaultChainId, // 使用环境配置的默认链ID
    onSwitchSuccess: (chainId) => {
      console.log(`✅ 已自动切换到 ${chainName} (Chain ID: ${chainId})`)
    },
    onSwitchError: (error) => {
      console.error('❌ 自动切换链失败:', error)
    },
  })

  useEffect(() => {
    setRefCode(state.refCode)
  }, [state.refCode])
  // 自动检查是否需要绑定邀请码
  // 根据 /api/v1/users/info 接口返回的 user.referrer_id 字段判断
  // referrer_id = 0 或 null 表示没有推荐人，referrer_id > 0 表示有推荐人
  useEffect(() => {
    const { userProfile, isLoading } = state.user

    // 只在以下条件满足时检查：
    // 1. 用户已连接钱包
    // 2. 用户信息已加载完成（不在加载中）
    // 3. 用户信息存在
    if (
      isConnected &&
      !isLoading &&
      userProfile
    ) {
      // 检查 referrer_id 是否为 0 或 null（没有推荐人）
      if (userProfile.referrer_id === null || userProfile.referrer_id === 0) {
        // 如果用户未绑定上级，强制打开弹窗
        // 确保弹窗始终打开，直到绑定成功
        if (!isOpen) {
          console.log('🔔 检测到用户未绑定上级邀请码，强制打开绑定模态框')
          openModal()
          actions.setHomePageAllAmountIsShow(false)
        }
        // 注意：不设置 hasCheckedRef，这样即使弹窗被意外关闭，也会再次打开
      } else {
        // 用户已有上级（referrer_id > 0），关闭弹窗（如果打开的话）并标记为已检查
        if (isOpen) {
          closeModal()
        }
        if (!hasCheckedRef.current) {
          hasCheckedRef.current = true
        }
      }
    }

    // 如果用户断开连接，重置检查标记
    if (!isConnected) {
      hasCheckedRef.current = false
      if (isOpen) {
        closeModal()
      }
    }
  }, [state.user, isConnected, isOpen, openModal, closeModal])
  // 添加 searchParams 到依赖数组
  const [refCode, setRefCode] = useState<string | null>(null)
  const [isBinding, setIsBinding] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'warning' | 'info'>('error')

  const handleSubmit = async (code: string) => {
    if (isBinding) return

    setIsBinding(true)
    try {
      await userApiService.bindReferralCode(code)
      console.log('✅ 邀请码绑定成功:', code)

      // 标记为已检查，防止刷新用户信息时重新打开模态框
      // 因为绑定成功后，referrer_id 应该大于 0
      hasCheckedRef.current = true

      // 先关闭模态框（绑定成功后允许关闭）
      closeModal()

      // 显示成功提示
      setSnackbarMessage('邀请码绑定成功')
      setSnackbarSeverity('success')
      setSnackbarOpen(true)

      // 绑定成功后，刷新用户信息
      if (state.wallet.address) {
        // 使用更优雅的方式刷新用户数据，而不是整个页面重载
        await actions.refreshUserInfo(state.wallet.address)
        // 刷新完成后，如果 referrer_id 大于 0，保持 hasCheckedRef.current = true
        // 如果刷新后仍然是 0 或 null（异常情况），会在下次检查时重新打开
      } else {
        window.location.reload() // 如果没有地址，则重载页面
      }
    } catch (error) {
      console.error('❌ 绑定邀请码失败:', error)
      // 显示错误提示
      let errorMessage = error instanceof Error ? error.message : '绑定邀请码失败，请稍后重试'
      if (error instanceof Error && error.message.includes('referral_code_not_found')) {
        errorMessage = '邀请码无效'
      }
      setSnackbarMessage(errorMessage)
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
      // 绑定失败时，不关闭模态框，让用户可以重试
    } finally {
      setIsBinding(false)
    }
  }

  return (
    <>
      <AppRouter />
      <InviteCodeModal
        open={isOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        refCode={refCode}
      />
      {/* 统一的消息提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ zIndex: 20000 }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{
            width: "100%",
            backgroundColor: snackbarSeverity === 'error' ? '#FFEBEE' : snackbarSeverity === 'success' ? '#E8F5E9' : '#FFF4E5',
            color: snackbarSeverity === 'error' ? '#C62828' : snackbarSeverity === 'success' ? '#2E7D32' : '#FF8C00',
            "& .MuiAlert-icon": {
              color: snackbarSeverity === 'error' ? '#C62828' : snackbarSeverity === 'success' ? '#2E7D32' : '#FF8C00'
            }
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  )
}

export default App

