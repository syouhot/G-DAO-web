import {
  Box,
  Typography,
  Drawer,
  TextField,
  Snackbar,
  Alert
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { colors } from "../theme/colors";
import { useWallet } from "../hooks/web3";
import { userApiService } from "../service/userApi";
import QRCode from "qrcode";
import { apiService } from "../service/api";
import { API_ENDPOINTS } from "../config/api";
import { ProfileResponse } from "../service/authApi";
import defaultAvatar from "@/assets/images/gbc-icon.png";
import drawerBG from "../assets/images/drawerBG.png";
import { useProfileResponseStore } from "../store";

const PowerRedPacketReceivePage = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useWallet();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profitRatio, setProfitRatio] = useState(5); // 让利比例，默认5%
  const [inputValue, setInputValue] = useState("5"); // 输入框的值
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Toast提示状态
  const [snackbarMessage, setSnackbarMessage] = useState(""); // Toast提示消息
  const [isSavingRatio, setIsSavingRatio] = useState(false); // 保存让利比例中
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>(""); // 二维码图片数据
  const [isMerchant, setIsMerchant] = useState(false); // 是否是商户
  const [profile, setProfile] = useState<ProfileResponse | null>(null); // 用户 profile 数据
  const profileResponse = useProfileResponseStore((state) => state.profileResponse);
  const setProfileResponse = useProfileResponseStore((state) => state.setProfileResponse);
  // 模拟用户数据（用于显示，如果 profile 数据未加载则使用）
  const userData = {
    nickname: profile?.user?.username || "这是用户昵称",
    id: profile?.user?.id?.toString() || "1313155678",
    avatar: profile?.user?.avatar_url || defaultAvatar,
    address: address || "0X...23"
  };

  // 获取用户 profile 数据并检查是否是商户
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isConnected || !address) {
        setIsMerchant(false);
        setProfile(null);
        return;
      }
      let profileData: ProfileResponse | null = null
      //添加缓存读取逻辑
      if (profileResponse?.user?.id) {
        profileData = profileResponse
      } else {
        try {
          const response = await apiService.get<ProfileResponse>(
            API_ENDPOINTS.USER.GET_PROFILE
          );
          // apiService.get 返回 ApiResponse<T>，data 字段包含实际数据
          profileData = response.data as ProfileResponse;
          setProfileResponse(profileData)

        } catch (error) {
          console.error("获取用户 profile 失败:", error);
          setIsMerchant(false);
          setProfile(null);
        }
      }
      // 转换 benefit_ratio 从 string 到 number
      // benefit_ratio 字段：40 表示 4%（百分之四）
      if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
        profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
      }
      // 设置让利比例（从后端获取）
      if (profileData?.user?.benefit_ratio) {
        const ratio = typeof profileData.user.benefit_ratio === 'number'
          ? profileData.user.benefit_ratio
          : parseFloat(profileData.user.benefit_ratio) || 0;
        setProfitRatio(ratio / 10 || 5);
      }
      setProfile(profileData);
      setIsMerchant(profileData?.is_merchant || false);


    };

    fetchProfile();
  }, [isConnected, address]);

  // 生成二维码
  useEffect(() => {
    const generateQRCode = async () => {
      if (address && isConnected && profile?.user) {
        try {
          // 构建二维码数据：包含用户昵称、用户ID和钱包地址
          const qrData = {
            type: "power-red-packet",
            username: profile.user.username || "", // 用户昵称
            userId: profile.user.id || 0, // 用户ID
            address: address // 钱包地址
          };

          // 将数据编码为 JSON 字符串
          const qrDataString = JSON.stringify(qrData);

          const dataUrl = await QRCode.toDataURL(qrDataString, {
            width: 300,
            margin: 2,
            color: {
              dark: "#000000",
              light: "#FFFFFF"
            }
          });
          setQrCodeDataUrl(dataUrl);
        } catch (error) {
          console.error("生成二维码失败:", error);
        }
      }
    };

    generateQRCode();
  }, [address, isConnected, profile]);

  // 当抽屉打开时，同步输入框的值
  useEffect(() => {
    if (drawerOpen) {
      setInputValue(profitRatio.toString());
    }
  }, [drawerOpen, profitRatio]);

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 允许空值、数字和小数点
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setInputValue(value);
    }
  };

  // 处理输入失焦，验证并限制范围
  const handleInputBlur = () => {
    const numValue = parseFloat(inputValue);
    if (isNaN(numValue) || numValue < 5 || numValue > 20) {
      // 不满足条件时显示toast提示
      setSnackbarOpen(true);
      return;
    }
    setInputValue(numValue.toString());
  };

  // 处理确认按钮
  const handleConfirm = async () => {
    const numValue = parseFloat(inputValue);
    // 校验：必须是有效数字且在5%-20%范围内
    if (isNaN(numValue) || numValue < 5 || numValue > 20) {
      // 不满足条件时显示toast提示
      setSnackbarMessage("让利比例必须在 5% 到 20% 之间");
      setSnackbarOpen(true);
      return;
    }

    try {
      setIsSavingRatio(true);
      // 调用设置让利比例接口
      await userApiService.setBenefitRatio(numValue);
      // 满足条件时保存并关闭抽屉
      setProfitRatio(numValue);
      setDrawerOpen(false);
      setSnackbarMessage("让利比例设置成功");
      setSnackbarOpen(true);
    } catch (error: any) {
      console.error("设置让利比例失败:", error);
      setSnackbarMessage(error?.message || "设置让利比例失败，请稍后重试");
      setSnackbarOpen(true);
    } finally {
      setIsSavingRatio(false);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "50px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 顶部导航栏 */}
      <Box
        sx={{
          position: "relative",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          py: "10px",
          px: "15px"
        }}
      >
        {/* 左侧：返回按钮 */}
        <Box
          onClick={() => navigate(-1)}
          sx={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px"
          }}
        >
          <svg width="9" height="18" viewBox="0 0 9 18" fill="none">
            <path
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill={colors.black}
            />
          </svg>
        </Box>

        {/* 中间：标题 */}
        <Typography
          sx={{
            fontSize: "17px",
            fontWeight: "500",
            color: colors.textDark,
            fontFamily: "PingFangSC",
            lineHeight: "21px",
            textAlign: "center"
          }}
        >
          红包
        </Typography>

        <Box />
      </Box>

      {/* 接收/发送按钮 - 仅隐藏文字，保持高度 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "95px",
          mb: "18px",
          justifyContent: "center",
          height: "24px"
        }}
      >
        {/* 接收按钮 */}
        <Box
          onClick={() => {
            if (isMerchant) {
              // 处理接收逻辑
            }
          }}
          sx={{
            cursor: isMerchant ? "pointer" : "default",
            transition: "opacity 0.2s",
            "&:active": {
              opacity: isMerchant ? 0.7 : 1
            }
          }}
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#4B5563",
              fontFamily: "PingFang SC",
              visibility: isMerchant ? "visible" : "hidden"
            }}
          >
            接收
          </Typography>
        </Box>

        {/* 发送按钮 */}
        <Box
          onClick={() => {
            if (isMerchant) {
              // 参考付款按钮逻辑：先跳转到扫描页面，再跳转到发送页面
              navigate(`/scan?to=${encodeURIComponent("/payment")}`);
            }
          }}
          sx={{
            cursor: isMerchant ? "pointer" : "default",
            transition: "opacity 0.2s",
            "&:active": {
              opacity: isMerchant ? 0.7 : 1
            }
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              color: colors.textSecondary,
              fontFamily: "PingFang SC",
              visibility: isMerchant ? "visible" : "hidden"
            }}
          >
            发送
          </Typography>
        </Box>
      </Box>

      {/* 二维码卡片 */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          mb: "66px"
        }}
      >
        <Box
          sx={{
            width: "300px",
            height: "300px",
            borderRadius: "18px",
            bgcolor: colors.white,
            position: "relative",
            overflow: "hidden",
            p: "16px"
          }}
        >
          {/* 二维码图片 */}
          {qrCodeDataUrl ? (
            <Box
              component="img"
              src={qrCodeDataUrl}
              alt="积分红包二维码"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "contain"
              }}
            />
          ) : (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: colors.textSecondary
              }}
            >
              {isConnected ? "生成二维码中..." : "请先连接钱包"}
            </Box>
          )}

        </Box>
        <Box sx={{mt:"12px"}}>红包码</Box>
      </Box>
      {/* 用户信息卡片 */}
      <Box
        sx={{
          mx: "15px",
          borderRadius: "12px",
          bgcolor: colors.white,
          p: "20px",
          position: "relative"
        }}
      >
        {/* 用户信息 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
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
              src={userData.avatar}
              alt={userData.nickname}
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
              {userData.nickname}
            </Typography>
            <Typography
              sx={{
                fontSize: "12px",
                color: colors.textSecondary,
                fontFamily: "PingFang SC"
              }}
            >
              ID：{userData.id}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 让利比例设置抽屉 */}
      <Drawer
        anchor="bottom"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            height: "322px",
            borderRadius: "20px 20px 0 0",
            bgcolor: colors.white,
            position: "relative",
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
        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: "bold",
            color: "#1D1605",
            textAlign: "center",
            mt: "30px",
            mb: "52px",
            lineHeight: "28px"
          }}
        >
          设置让利比例
        </Typography>

        {/* 当前比例输入 */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mb: "14px"
          }}
        >
          <TextField
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            inputProps={{
              style: {
                fontSize: "36px",
                fontWeight: "bold",
                color: "#1D1605",
                textAlign: "center",
                padding: 0,
                lineHeight: "39px"
              },
              min: 20,
              max: 80,
              step: 0.1
            }}
            sx={{
              width: "120px",
              "& .MuiOutlinedInput-root": {
                "& fieldset": {
                  border: "none"
                },
                "&:hover fieldset": {
                  border: "none"
                },
                "&.Mui-focused fieldset": {
                  border: "none"
                },
                "& input": {
                  textAlign: "center",
                  padding: 0,
                  // 隐藏数字输入框的上下箭头
                  "&::-webkit-outer-spin-button, &::-webkit-inner-spin-button":
                  {
                    WebkitAppearance: "none",
                    margin: 0
                  },
                  // Firefox
                  "&[type=number]": {
                    MozAppearance: "textfield"
                  }
                }
              }
            }}
            type="number"
            variant="outlined"
            autoFocus
          />
          <Typography
            sx={{
              fontSize: "36px",
              fontWeight: "bold",
              color: "#1D1605",
              ml: "4px",
              lineHeight: "39px"
            }}
          >
            %
          </Typography>
        </Box>

        {/* 提示文字 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: "#91A0BB",
            textAlign: "center",
            mb: "61px",
            lineHeight: "21px"
          }}
        >
          仅支持设置比例为5%-20%
        </Typography>

        {/* 确认按钮 */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            px: "50px"
          }}
        >
          <Box
            onClick={handleConfirm}
            sx={{
              width: "275px",
              height: "48px",
              borderRadius: "32px",
              bgcolor: "#5FE7F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              backdropFilter: "blur(54.4px)",
              transition: "opacity 0.2s",
              "&:active": {
                opacity: 0.8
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
              确认
            </Typography>
          </Box>
        </Box>
      </Drawer>

      {/* Toast提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarMessage.includes("成功") ? "success" : "warning"}
          sx={{
            width: "100%",
            backgroundColor: snackbarMessage.includes("成功") ? "#E8F5E9" : "#FFF4E5",
            color: snackbarMessage.includes("成功") ? "#2E7D32" : "#FF8C00",
            "& .MuiAlert-icon": {
              color: snackbarMessage.includes("成功") ? "#2E7D32" : "#FF8C00"
            }
          }}
        >
          {snackbarMessage || "仅支持设置比例为5%-20%"}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PowerRedPacketReceivePage;
