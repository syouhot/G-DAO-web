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
import { apiService } from "../service/api";
import { API_ENDPOINTS } from "../config/api";
import { ProfileResponse } from "../service/authApi";
import QRCode from "qrcode";
import drawerBG from "../assets/images/drawerBG.png";

const ReceivePage = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useWallet();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profitRatio, setProfitRatio] = useState(5); // 让利比例，默认5%
  const [inputValue, setInputValue] = useState("5"); // 输入框的值
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Toast提示状态
  const [snackbarMessage, setSnackbarMessage] = useState(""); // Toast提示消息
  const [isSavingRatio, setIsSavingRatio] = useState(false); // 保存让利比例中
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>(""); // 二维码图片数据

  // 获取用户 profile 数据（用于获取让利比例）
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isConnected) {
        return;
      }

      try {
        const response = await apiService.get<ProfileResponse>(
          API_ENDPOINTS.USER.GET_PROFILE
        );
        const profileData = response.data as ProfileResponse;
        // 转换 benefit_ratio 从 string 到 number
        // benefit_ratio 字段：40 表示 4%（百分之四）
        if (
          profileData?.user?.benefit_ratio &&
          typeof profileData.user.benefit_ratio === "string"
        ) {
          setProfitRatio(parseFloat(profileData.user.benefit_ratio) / 10 || 5);
        } else if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'number') {
          setProfitRatio(profileData.user.benefit_ratio / 10 || 5);
        }
      } catch (error) {
        console.error("获取用户 profile 失败:", error);
      }
    };

    fetchProfile();
  }, [isConnected]);

  // 生成二维码
  useEffect(() => {
    const generateQRCode = async () => {
      if (address && isConnected) {
        try {
          // 构建二维码数据：包含收款地址和让利比例
          const qrData = {
            type: "payment",
            recipient: address,
            concessionBps: profitRatio * 100, // 转换为基点（5% = 500 bps）
            timestamp: Date.now()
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
  }, [address, isConnected, profitRatio]);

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
      {/* 标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          py: "10px",
          px: "15px",
          mb: "20px"
        }}
      >
        {/* 返回按钮 */}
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
              d="M8 1L1 9L8 17"
              stroke={colors.textDark}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: "bold",
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          收款
        </Typography>
        <Box />
      </Box>

      {/* 二维码卡片 */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: "40px",
          mb: "40px"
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
              alt="收款二维码"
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
      </Box>

      {/* 让利比例 */}
      <Box
        onClick={() => setDrawerOpen(true)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          px: "15px",
          mb: "20px",
          cursor: "pointer"
        }}
      >
        <Typography
          sx={{
            fontSize: "14px",
            color: colors.textSecondary
          }}
        >
          让利比例
        </Typography>
        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: "bold",
            color: colors.textDark
          }}
        >
          {profitRatio}%
        </Typography>
        {/* 铅笔图标 */}
        <EditIcon
          sx={{
            fontSize: "18px",
            color: colors.textSecondary
          }}
        />
      </Box>

      {/* 提示文字 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "4px",
          px: "15px"
        }}
      >
        <Typography
          sx={{
            fontSize: "14px",
            color: colors.textSecondary
          }}
        >
          仅支持接收
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "600",
            color: colors.textDark
          }}
        >
          USDT
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            color: colors.textSecondary
          }}
        >
          资产
        </Typography>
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

export default ReceivePage;
