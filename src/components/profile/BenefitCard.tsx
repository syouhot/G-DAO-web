import { Box, Typography, Drawer, Snackbar, Alert, CircularProgress, TextField } from "@mui/material";
import { Link } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { colors } from "../../theme/colors";
import { apiService } from "../../service/api";
import { API_ENDPOINTS } from "../../config/api";
import { useWallet } from "../../hooks/web3/useWallet";
import { useAccount } from "wagmi";
import type { ProfileResponse } from "../../service/authApi";
import { userApiService, type UserInfoResponse } from "../../service/userApi";
import defaultAvatar from "@/assets/images/gbc-icon.png";
import drawerBG from "@/assets/images/drawerBG.png";
import createCommunityIcon from "@/assets/images/profile/createCommunity.svg";
import verifyMerchantIcon from "@/assets/images/profile/verifyMerchant.svg";
import recommendMerchantIcon from "@/assets/images/profile/recommendMerchant.svg";
import { ClaimModal } from "@/components/ClaimModal";
import cardBg from "@/assets/images//card_bg.png";
interface BenefitItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}
interface ChainSourceItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}

interface BenefitCardProps {
  benefits: BenefitItem[];
  inviteLink: string;
  copied: boolean;
  chainSource: ChainSourceItem[];
  onNavigate: (path: string) => void;
  onCopyLink: () => void;
}

interface MerchantApplication {
  id: number;
  applicant_address: string;
  recommender_id: number;
  recommender_role: string;
  auditor_address: string;
  reviewer_id: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface PendingApplicationsResponse {
  applications: MerchantApplication[];
}

export const BenefitCard = ({
  benefits,
  inviteLink,
  copied,
  onNavigate,
  onCopyLink,
  chainSource
}: BenefitCardProps) => {
  const { isConnected } = useWallet();
  const { address } = useAccount();
  // 是否有待审核的商户申请
  const [hasPendingApplications, setHasPendingApplications] = useState(false);
  // 用户 profile 数据
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  // 审核商家抽屉状态
  const [verifyDrawerOpen, setVerifyDrawerOpen] = useState(false);
  // 待审核申请列表
  const [pendingApplications, setPendingApplications] = useState<MerchantApplication[]>([]);
  // 当前选中的申请
  const [currentApplication, setCurrentApplication] = useState<MerchantApplication | null>(null);
  // 申请人详细信息
  const [applicantInfo, setApplicantInfo] = useState<UserInfoResponse | null>(null);
  // 加载申请人信息状态
  const [isLoadingApplicantInfo, setIsLoadingApplicantInfo] = useState(false);
  // 审核状态提示
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');
  // 审核操作loading状态
  const [isProcessing, setIsProcessing] = useState(false);
  // 商户申请弹窗状态
  const [merchantApplyDrawerOpen, setMerchantApplyDrawerOpen] = useState(false);
  // 创客/俱乐部地址
  const [referrerAddress, setReferrerAddress] = useState('');
  // 创客/俱乐部信息
  const [referrerInfo, setReferrerInfo] = useState<{
    address: string;
    formattedAddress: string;
    userId?: number;
    username?: string;
    avatar_url?: string;
  } | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  // 获取用户 profile 数据
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isConnected) {
        setProfile(null);
        return;
      }

      try {
        const response = await apiService.get<ProfileResponse>(
          API_ENDPOINTS.USER.GET_PROFILE
        );
        const profileData = response.data as ProfileResponse;
        // 转换 benefit_ratio 从 string 到 number
        if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
          profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
        }
        setProfile(profileData);
      } catch (error) {
        console.error('获取用户 profile 失败:', error);
        setProfile(null);
      }
    };

    fetchProfile();
  }, [isConnected]);
  // 获取待审核申请列表的函数（可复用）
  const fetchPendingApplications = useCallback(async (): Promise<MerchantApplication[]> => {
    // 如果用户未连接或没有 profile 数据，不调用接口
    if (!isConnected || !profile || !profile.roles) {
      setHasPendingApplications(false);
      setPendingApplications([]);
      return [];
    }

    // 检查用户是否有俱乐部身份
    const hasClubIdentity = profile.roles.some(role => {
      const normalizedCode = role.name.toLowerCase().replace(/[-_]/g, '_');
      return normalizedCode === 'club' && role.active === true;
    });

    // 如果用户没有俱乐部身份，不调用接口
    if (!hasClubIdentity) {
      setHasPendingApplications(false);
      setPendingApplications([]);
      return [];
    }

    try {
      const response = await apiService.get<PendingApplicationsResponse>(
        API_ENDPOINTS.MERCHANT.APPLICATIONS_PENDING
      );
      // 根据接口返回值判断是否存在待审核申请
      // 接口返回的数据结构为 { applications: [...] }
      const applications = response.data?.applications || [];
      if (applications.length > 0) {
        setHasPendingApplications(true);
        setPendingApplications(applications);
        return applications;
      } else {
        setHasPendingApplications(false);
        setPendingApplications([]);
        return [];
      }
    } catch (error) {
      // 接口调用失败时不显示红点
      console.error("查询待审核商户申请失败:", error);
      setHasPendingApplications(false);
      setPendingApplications([]);
      return [];
    }
  }, [isConnected, profile]);

  // 查询是否有待审核的商户申请（仅当用户有俱乐部身份时）
  useEffect(() => {
    fetchPendingApplications();
  }, [fetchPendingApplications]);

  // 打开审核商家抽屉
  const handleOpenVerifyDrawer = async () => {
    // 检查是否有待审核的申请
    if (pendingApplications.length === 0) {
      setSnackbarMessage('暂无待审核的申请');
      setSnackbarSeverity('info');
      setSnackbarOpen(true);
      return;
    }

    const application = pendingApplications[0];
    setCurrentApplication(application);
    setVerifyDrawerOpen(true);

    // 获取申请人详细信息
    if (application.applicant_address) {
      setIsLoadingApplicantInfo(true);
      setApplicantInfo(null);
      try {
        const userInfo = await userApiService.getUserInfo(application.applicant_address);
        setApplicantInfo(userInfo);
      } catch (error) {
        console.error('获取申请人信息失败:', error);
        // 即使获取失败也继续显示，只是不显示详细信息
      } finally {
        setIsLoadingApplicantInfo(false);
      }
    }
  };

  // 关闭审核商家抽屉
  const handleCloseVerifyDrawer = () => {
    setVerifyDrawerOpen(false);
    setCurrentApplication(null);
    setApplicantInfo(null);
  };

  // 处理拒绝申请
  const handleRejectApplication = async () => {
    if (!currentApplication || isProcessing) return;

    setIsProcessing(true);
    try {
      const response = await userApiService.auditMerchantApplication({
        id: currentApplication.id,
        approved: false
      });
      // 审核成功，message为"approved"(通过)或"rejected"(拒绝)
      const message = response.message === 'rejected' ? '已拒绝申请' : '已拒绝申请';
      setSnackbarMessage(message);
      setSnackbarSeverity('success');
      setSnackbarOpen(true);

      // 重新获取待审核申请列表（确保数据同步，可能有新申请）
      const updatedApplications = await fetchPendingApplications();

      // 如果还有待审核的申请，显示下一个，否则关闭抽屉
      if (updatedApplications.length > 0) {
        const nextApplication = updatedApplications[0];
        setCurrentApplication(nextApplication);
        // 获取下一个申请人的详细信息
        if (nextApplication.applicant_address) {
          setIsLoadingApplicantInfo(true);
          setApplicantInfo(null);
          try {
            const userInfo = await userApiService.getUserInfo(nextApplication.applicant_address);
            setApplicantInfo(userInfo);
          } catch (error) {
            console.error('获取申请人信息失败:', error);
          } finally {
            setIsLoadingApplicantInfo(false);
          }
        }
      } else {
        // 没有更多申请，关闭抽屉
        handleCloseVerifyDrawer();
      }
    } catch (error) {
      console.error('拒绝申请失败:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message ||
        (error as { message?: string })?.message ||
        '拒绝申请失败，请重试';
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      setIsProcessing(false);
    }
  };

  // 处理审核通过
  const handleApproveApplication = async () => {
    if (!currentApplication || isProcessing) return;

    setIsProcessing(true);
    try {
      const response = await userApiService.auditMerchantApplication({
        id: currentApplication.id,
        approved: true
      });
      // 审核成功，message为"approved"(通过)或"rejected"(拒绝)
      const message = response.message === 'approved' ? '审核通过' : '审核通过';
      setSnackbarMessage(message);
      setSnackbarSeverity('success');
      setSnackbarOpen(true);

      // 重新获取待审核申请列表（确保数据同步，可能有新申请）
      const updatedApplications = await fetchPendingApplications();

      // 如果还有待审核的申请，显示下一个，否则关闭抽屉
      if (updatedApplications.length > 0) {
        const nextApplication = updatedApplications[0];
        setCurrentApplication(nextApplication);
        // 获取下一个申请人的详细信息
        if (nextApplication.applicant_address) {
          setIsLoadingApplicantInfo(true);
          setApplicantInfo(null);
          try {
            const userInfo = await userApiService.getUserInfo(nextApplication.applicant_address);
            setApplicantInfo(userInfo);
          } catch (error) {
            console.error('获取申请人信息失败:', error);
          } finally {
            setIsLoadingApplicantInfo(false);
          }
        }
      } else {
        // 没有更多申请，关闭抽屉
        handleCloseVerifyDrawer();
      }
    } catch (error) {
      console.error('审核通过失败:', error);
      const errorMessage = (error as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message ||
        (error as { message?: string })?.message ||
        '审核通过失败，请重试';
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      setIsProcessing(false);
    }
  };

  // 检查地址是否有效
  const isValidAddress = (addr: string): boolean => {
    return !!addr && addr.startsWith('0x') && addr.length === 42;
  };

  // 处理粘贴按钮点击
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.startsWith('0x') && text.length === 42) {
        setReferrerAddress(text);
      } else {
        setSnackbarMessage('无效的地址格式');
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('粘贴失败:', error);
      setSnackbarMessage('粘贴失败，请手动输入');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  // 监听创客/俱乐部地址变化，自动获取信息
  useEffect(() => {
    if (!referrerAddress) {
      setReferrerInfo(null);
      return;
    }

    if (!referrerAddress.startsWith('0x') || referrerAddress.length !== 42) {
      setReferrerInfo(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const formattedAddress = `${referrerAddress.slice(0, 6)}...${referrerAddress.slice(-4)}`;

        let userId: number | undefined;
        let username: string | undefined;
        let avatar_url: string | undefined;

        try {
          const userInfo = await userApiService.getUserInfo(referrerAddress);
          userId = userInfo.user.id;
          username = userInfo.user.username;
          avatar_url = userInfo.user.avatar_url;
        } catch (error) {
          console.warn('获取创客/俱乐部用户信息失败，仅使用地址:', error);
        }

        setReferrerInfo({
          address: referrerAddress,
          formattedAddress,
          userId,
          username,
          avatar_url
        });
      } catch (error) {
        console.error('获取创客/俱乐部信息失败:', error);
        setReferrerInfo(null);
      }
    }, 500); // 防抖，500ms后获取

    return () => clearTimeout(timer);
  }, [referrerAddress]);

  // 处理确认申请
  const handleConfirmMerchantApply = async () => {
    if (!isValidAddress(referrerAddress)) {
      setSnackbarMessage('请输入有效的创客/俱乐部地址');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    if (!isConnected || !address) {
      setSnackbarMessage('请先连接钱包');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    try {
      // 商户申请（被推荐）
      await userApiService.merchantRecommend({
        address: address,
        auditor_address: referrerAddress
      });

      // 重新获取profile数据以更新商户身份状态
      try {
        const response = await apiService.get<ProfileResponse>(
          API_ENDPOINTS.USER.GET_PROFILE
        );
        const profileData = response.data as ProfileResponse;
        if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
          profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
        }
        setProfile(profileData);
      } catch (error) {
        console.error('获取用户 profile 失败:', error);
      }

      setSnackbarMessage('申请已提交');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      setMerchantApplyDrawerOpen(false);
      setReferrerAddress('');
      setReferrerInfo(null);
    } catch (error: any) {
      console.error('申请失败:', error);
      const errorMessage = error?.response?.data?.message || error?.message || '申请失败，请重试';
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  // 关闭商户申请弹窗
  const handleCloseMerchantApplyDrawer = () => {
    setMerchantApplyDrawerOpen(false);
    setReferrerAddress('');
    setReferrerInfo(null);
  };

  return (
    <Box>
      {/* 我的权益 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "20px",
          p: "16px",
          mb: "16px",
          position: "relative",
          overflow: "hidden",
          backgroundImage: `url(${cardBg})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Box sx={{
          position: "relative",
          zIndex: 1,
        }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: colors.textDark,
              mb: "16px"
            }}
          >
            我的权益
          </Typography>

          {/* 权益列表 */}
          <Box sx={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap" }}>
            {benefits.map((item) => {
              // 判断是否是"审核商家"，如果是则显示红点
              const isVerifyMerchant = item.id === "verify-merchant";
              const showRedDot = isVerifyMerchant && hasPendingApplications;
              // 审核商家只有在有待审核数据时才可点击
              const isVerifyMerchantClickable = isVerifyMerchant && hasPendingApplications;
              const isItemClickable = item.path || isVerifyMerchantClickable;

              return (
                <Box
                  key={item.id}
                  onClick={() => {
                    // 如果是审核商家，检查是否有待审核数据
                    if (item.id === "verify-merchant") {
                      if (hasPendingApplications && pendingApplications.length > 0) {
                        handleOpenVerifyDrawer();
                      } else {
                        setSnackbarMessage('暂无待审核的申请');
                        setSnackbarSeverity('info');
                        setSnackbarOpen(true);
                      }
                    } else if (item.path) {
                      onNavigate(item.path);
                    }
                  }}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    cursor: isItemClickable ? "pointer" : "default",
                    transition: "all 0.2s",
                    opacity: isVerifyMerchant && !hasPendingApplications ? 0.5 : 1,
                    "&:hover": isItemClickable ? { opacity: 0.8 } : {},
                    position: "relative"
                  }}
                >
                  <Box
                    sx={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      bgcolor: "rgba(255, 255, 255, 0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative"
                    }}
                  >
                    {item.icon}
                    {/* 红点指示器 */}
                    {showRedDot && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: "-2px",
                          right: "-2px",
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          bgcolor: "#FF4444",
                          border: "1.5px solid white",
                          zIndex: 11
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: colors.textDark
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              );
            })}

            {/* 商户申请入口 */}
            <Box
              onClick={() => {
                if (isConnected) {
                  setMerchantApplyDrawerOpen(true);
                  setReferrerAddress('');
                  setReferrerInfo(null);
                } else {
                  setSnackbarMessage('请先连接钱包');
                  setSnackbarSeverity('error');
                  setSnackbarOpen(true);
                }
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                cursor: isConnected ? "pointer" : "default",
                transition: "all 0.2s",
                opacity: isConnected ? 1 : 0.5,
                "&:hover": isConnected ? { opacity: 0.8 } : {},
                position: "relative"
              }}
            >
              <Box
                sx={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  bgcolor: "rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative"
                }}
              >
                <img
                  src={recommendMerchantIcon}
                  alt="商户申请"
                  style={{ width: "32px", height: "32px" }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: "12px",
                  color: colors.textDark
                }}
              >
                商户申请
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      {/* 链上溯源 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "20px",
          p: "16px",
          mb: "16px",
          position: "relative",
          overflow: "hidden",
          backgroundImage: `url(${cardBg})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: colors.textDark,
              mb: "16px"
            }}
          >
            链上溯源
          </Typography>

          {/* 链上溯源列表 */}
          <Box sx={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap" }}>
            {chainSource.map((item) => {
              // 判断是否是"审核商家"，如果是则显示红点
              const isVerifyMerchant = item.id === "verify-merchant";
              const showRedDot = isVerifyMerchant && hasPendingApplications;
              // 审核商家只有在有待审核数据时才可点击
              const isVerifyMerchantClickable = isVerifyMerchant && hasPendingApplications;
              const isItemClickable = item.path || isVerifyMerchantClickable;

              return (
                <Box
                  key={item.id}
                  onClick={() => {
                    // 如果是审核商家，检查是否有待审核数据
                    if (item.id === "verify-merchant") {
                      if (hasPendingApplications && pendingApplications.length > 0) {
                        handleOpenVerifyDrawer();
                      } else {
                        setSnackbarMessage('暂无待审核的申请');
                        setSnackbarSeverity('info');
                        setSnackbarOpen(true);
                      }
                    } else if (item.path) {
                      if (item.path.startsWith("http") || item.path.startsWith("https")) {
                        window.open(item.path, "_blank");
                      } else {
                        onNavigate(item.path);
                      }
                    }
                  }}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    cursor: isItemClickable ? "pointer" : "default",
                    transition: "all 0.2s",
                    opacity: isVerifyMerchant && !hasPendingApplications ? 0.5 : 1,
                    "&:hover": isItemClickable ? { opacity: 0.8 } : {},
                    position: "relative"
                  }}
                >
                  <Box
                    sx={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      bgcolor: "rgba(255, 255, 255, 0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative"
                    }}
                  >
                    {item.icon}
                    {/* 红点指示器 */}
                    {showRedDot && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: "-2px",
                          right: "-2px",
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          bgcolor: "#FF4444",
                          border: "1.5px solid white",
                          zIndex: 11
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: colors.textDark
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* 关于 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "20px",
          p: "16px",
          mb: "16px",
          position: "relative",
          overflow: "hidden",
          backgroundImage: `url(${cardBg})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: colors.textDark,
              mb: "16px"
            }}
          >
            关于
          </Typography>

          {/* 功能列表 */}
          <Box sx={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap" }}>
            {/* 平台介绍 */}
            <Box
              onClick={() => {
                if (onNavigate) {
                  onNavigate("/about");
                }
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": { opacity: 0.8 },
                position: "relative"
              }}
            >
              <Box
                sx={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  bgcolor: "rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative"
                }}
              >
                <img
                  src={createCommunityIcon}
                  alt="平台介绍"
                  style={{ width: "32px", height: "32px" }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: "12px",
                  color: colors.textDark
                }}
              >
                平台介绍
              </Typography>
            </Box>

            {/* 锁仓领取 */}
            <Box
              onClick={() => {
                // window.open("https://tge.gbpay.vip/", "_blank");
                setShowClaimModal(true)
              }}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": { opacity: 0.8 },
                position: "relative"
              }}
            >
              <Box
                sx={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  bgcolor: "rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative"
                }}
              >
                <img
                  src={verifyMerchantIcon}
                  alt="锁仓领取"
                  style={{ width: "32px", height: "32px" }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: "12px",
                  color: colors.textDark
                }}
              >
                锁仓领取
              </Typography>
            </Box>

            <Box sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              width: "50px",
              transition: "all 0.2s",
              "&:hover": { opacity: 0.8 },
              position: "relative"
            }}>
            </Box>
            <Box sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              width: "50px",
              transition: "all 0.2s",
              "&:hover": { opacity: 0.8 },
              position: "relative"
            }}>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 审核商家抽屉 */}
      <Drawer
        anchor="bottom"
        open={verifyDrawerOpen}
        onClose={handleCloseVerifyDrawer}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            bgcolor: colors.white,
            position: "relative",
            minHeight: "50vh",
            maxHeight: "80vh",
            pb: "20px",
            maxWidth: "100%",
            margin: "0 auto",
            width: "100%",
            backgroundImage: `url(${drawerBG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            "@media (min-width: 768px)": {
              maxWidth: "365px"
            }
          }
        }}
        ModalProps={{
          sx: {
            "&": {
              top: "auto"
            },
            "& .MuiBackdrop-root": {
              bgcolor: "rgba(68, 69, 70, 0.6)"
            }
          }
        }}
        sx={{
          zIndex: 1300
        }}
      >
        {/* 标题区域 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mt: "30px",
            mb: "30px",
            px: "20px"
          }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: "bold",
              color: "#1D1605",
              textAlign: "center",
              lineHeight: "28px"
            }}
          >
            审核商家
          </Typography>
          {/* 关闭按钮 */}
          <Box
            onClick={handleCloseVerifyDrawer}
            sx={{
              position: "absolute",
              right: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "24px",
              height: "24px",
              transition: "opacity 0.2s",
              "&:hover": {
                opacity: 0.7
              }
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 1L13 13M13 1L1 13"
                stroke="#1D1605"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>
        </Box>

        {/* 内容区域 */}
        {currentApplication && (
          <Box
            sx={{
              px: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              pb: "120px"
            }}
          >
            {/* 申请人信息展示 */}
            <Box
              sx={{
                mx: "15px",
                borderRadius: "20px",
                bgcolor: colors.white,
                p: "20px",
                position: "relative",
                border: "1px solid #E0E0E0"
              }}
            >
              {isLoadingApplicantInfo ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    py: "40px"
                  }}
                >
                  <CircularProgress size={24} />
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: colors.textSecondary,
                      ml: "12px"
                    }}
                  >
                    加载申请人信息中...
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px"
                  }}
                >
                  {/* 用户头像 */}
                  <Box
                    sx={{
                      width: "49px",
                      height: "49px",
                      borderRadius: "50%",
                      overflow: "hidden",
                      position: "relative",
                      bgcolor: colors.gray,
                      border: `1px solid ${colors.white}`
                    }}
                  >
                    <Box
                      component="img"
                      src={applicantInfo?.user?.avatar_url || defaultAvatar}
                      alt={applicantInfo?.user?.username || '申请人'}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover"
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = defaultAvatar;
                      }}
                    />
                  </Box>

                  {/* 用户信息文本 */}
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: colors.textDark,
                        fontFamily: "PingFangSC",
                        lineHeight: "22px",
                        mb: "6px"
                      }}
                    >
                      {applicantInfo?.user?.username || `${currentApplication.applicant_address.slice(0, 6)}...${currentApplication.applicant_address.slice(-4)}`}
                    </Typography>
                    {applicantInfo?.user?.id && (
                      <Typography
                        sx={{
                          fontSize: "12px",
                          color: colors.textSecondary,
                          fontFamily: "PingFang SC"
                        }}
                      >
                        ID：{applicantInfo.user.id}
                      </Typography>
                    )}
                    <Typography
                      sx={{
                        fontSize: "12px",
                        color: colors.textSecondary,
                        fontFamily: "PingFang SC",
                        mt: "4px",
                        wordBreak: "break-all"
                      }}
                    >
                      地址：{currentApplication.applicant_address ? currentApplication.applicant_address.slice(0, 6) + "..." + currentApplication.applicant_address.slice(-4) : ""}
                    </Typography>
                    {/* {applicantInfo?.user?.level !== undefined && (
                      <Typography
                        sx={{
                          fontSize: "12px",
                          color: colors.textSecondary,
                          fontFamily: "PingFang SC",
                          mt: "4px"
                        }}
                      >
                        等级：{applicantInfo.user.level}
                      </Typography>
                    )} */}
                    {applicantInfo?.user?.referral_code && (
                      <Typography
                        sx={{
                          fontSize: "12px",
                          color: colors.textSecondary,
                          fontFamily: "PingFang SC",
                          mt: "4px"
                        }}
                      >
                        推荐码：{applicantInfo.user.referral_code}
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* 按钮区域 */}
        {currentApplication && (
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              bgcolor: colors.white,
              px: "20px",
              pb: "20px",
              pt: "16px"
            }}
          >
            {/* Tip提示 */}
            <Typography
              sx={{
                fontSize: "12px",
                color: "#91A0BB",
                textAlign: "center",
                mb: "16px"
              }}
            >
              请在48小时内处理该申请，否则申请将会自动驳回
            </Typography>

            {/* 按钮组 */}
            <Box
              sx={{
                display: "flex",
                gap: "12px"
              }}
            >
              {/* 拒绝申请按钮 */}
              <Box
                onClick={isProcessing ? undefined : handleRejectApplication}
                sx={{
                  flex: 1,
                  height: "48px",
                  borderRadius: "32px",
                  bgcolor: "#E0EDFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: isProcessing ? "not-allowed" : "pointer",
                  transition: "opacity 0.2s",
                  opacity: isProcessing ? 0.6 : 1,
                  "&:active": {
                    opacity: isProcessing ? 0.6 : 0.8
                  }
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#005C66"
                  }}
                >
                  拒绝申请
                </Typography>
              </Box>

              {/* 审核通过按钮 */}
              <Box
                onClick={isProcessing ? undefined : handleApproveApplication}
                sx={{
                  flex: 1,
                  height: "48px",
                  borderRadius: "32px",
                  bgcolor: "#5FE7F6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: isProcessing ? "not-allowed" : "pointer",
                  transition: "opacity 0.2s",
                  opacity: isProcessing ? 0.6 : 1,
                  "&:active": {
                    opacity: isProcessing ? 0.6 : 0.8
                  }
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#005C66"
                  }}
                >
                  审核通过
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
      </Drawer>

      {/* 商户申请弹窗 */}
      <Drawer
        anchor="bottom"
        open={merchantApplyDrawerOpen}
        onClose={handleCloseMerchantApplyDrawer}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            bgcolor: colors.white,
            position: "relative",
            height: "50vh",
            pb: "20px",
            maxWidth: "100%",
            margin: "0 auto",
            width: "100%",
            backgroundImage: `url(${drawerBG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            "@media (min-width: 768px)": {
              maxWidth: "365px"
            }
          }
        }}
        ModalProps={{
          sx: {
            "&": {
              top: "auto"
            },
            "& .MuiBackdrop-root": {
              bgcolor: "rgba(68, 69, 70, 0.6)"
            }
          }
        }}
        sx={{
          zIndex: 1300
        }}
      >
        <Box
          sx={{
            minHeight: "60vh",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            pb: "100px"
          }}
        >
          {/* 标题栏 */}
          <Box
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mt: "30px",
              mb: "30px",
              px: "20px"
            }}
          >
            <Typography
              sx={{
                fontSize: "20px",
                fontWeight: "bold",
                color: "#1D1605",
                textAlign: "center",
                lineHeight: "28px"
              }}
            >
              商户申请
            </Typography>
            {/* 关闭按钮 */}
            <Box
              onClick={handleCloseMerchantApplyDrawer}
              sx={{
                position: "absolute",
                right: "20px",
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "24px",
                height: "24px",
                transition: "opacity 0.2s",
                "&:hover": {
                  opacity: 0.7
                }
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 1L13 13M13 1L1 13"
                  stroke="#1D1605"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
          </Box>

          {/* 内容区域 */}
          <Box
            sx={{
              px: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "20px"
            }}
          >
            {/* 创客/俱乐部地址label */}
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "600",
                color: colors.textDark
              }}
            >
              创客/俱乐部地址
            </Typography>

            {/* 输入框和粘贴按钮 */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "12px"
              }}
            >
              <TextField
                value={referrerAddress}
                onChange={(e) => setReferrerAddress(e.target.value)}
                placeholder="请输入或粘贴创客/俱乐部地址"
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    bgcolor: "#F5F6F8",
                    "& fieldset": {
                      border: "none"
                    },
                    "&:hover fieldset": {
                      border: "none"
                    },
                    "&.Mui-focused fieldset": {
                      border: "1px solid #5FE7F6"
                    }
                  },
                  "& input": {
                    fontSize: "14px",
                    color: colors.textDark,
                    py: "12px"
                  }
                }}
              />
              <Box
                onClick={handlePaste}
                sx={{
                  minWidth: "60px",
                  height: "44px",
                  borderRadius: "8px",
                  bgcolor: "#5FE7F6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "opacity 0.2s",
                  "&:active": {
                    opacity: 0.8
                  }
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#005C66"
                  }}
                >
                  粘贴
                </Typography>
              </Box>
            </Box>

            {/* 创客/俱乐部信息展示 */}
            {referrerInfo && (
              <Box
                sx={{
                  mx: "15px",
                  borderRadius: "20px",
                  bgcolor: colors.white,
                  p: "20px",
                  position: "relative"
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px"
                  }}
                >
                  {/* 用户头像 */}
                  <Box
                    sx={{
                      width: "49px",
                      height: "49px",
                      borderRadius: "50%",
                      overflow: "hidden",
                      position: "relative",
                      bgcolor: colors.gray,
                      border: `1px solid ${colors.white}`
                    }}
                  >
                    <Box
                      component="img"
                      src={referrerInfo.avatar_url || defaultAvatar}
                      alt={referrerInfo.username || "创客/俱乐部"}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover"
                      }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = defaultAvatar;
                      }}
                    />
                  </Box>

                  {/* 用户信息文本 */}
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: colors.textDark,
                        fontFamily: "PingFangSC",
                        lineHeight: "22px",
                        mb: "6px"
                      }}
                    >
                      {referrerInfo.username || referrerInfo.formattedAddress}
                    </Typography>
                    {referrerInfo.userId && (
                      <Typography
                        sx={{
                          fontSize: "12px",
                          color: colors.textSecondary,
                          fontFamily: "PingFang SC"
                        }}
                      >
                        ID：{referrerInfo.userId}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            )}
          </Box>

          {/* 确认申请按钮 */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              px: "50px",
              mt: "40px",
              position: "absolute",
              bottom: 10,
              left: 0,
              right: 0,
              width: "100%",
              backgroundColor: "transparent"
            }}
          >
            <Box
              onClick={
                isValidAddress(referrerAddress) ? handleConfirmMerchantApply : undefined
              }
              sx={{
                width: "275px",
                height: "48px",
                borderRadius: "32px",
                bgcolor: isValidAddress(referrerAddress) ? "#5FE7F6" : "#DFE1EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: isValidAddress(referrerAddress)
                  ? "pointer"
                  : "not-allowed",
                transition: "opacity 0.2s",
                opacity: isValidAddress(referrerAddress) ? 1 : 0.6,
                "&:active": {
                  opacity: isValidAddress(referrerAddress) ? 0.8 : 0.6
                }
              }}
            >
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: isValidAddress(referrerAddress) ? "#005C66" : "#94A3B8"
                }}
              >
                确认申请
              </Typography>
            </Box>
          </Box>
        </Box>
      </Drawer>

      {/* 审核状态提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* 领取弹窗 */}
      <ClaimModal
        open={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        onClaimSuccess={() => { }}
      />
    </Box>
  );
};
