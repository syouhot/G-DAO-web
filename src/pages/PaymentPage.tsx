import {
  Box,
  Typography,
  Drawer,
  TextField,
  Snackbar,
  Alert
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { colors } from "../theme/colors";
import { useRedEnvelope } from "../hooks/web3";
import { useWalletInfo } from "../hooks/web3";
import { useWallet } from "../hooks/web3";
import { usePaymentCheck } from "../hooks/web3";
import { useGbcPrice } from "../hooks/useGbcPrice";
import { userApiService } from "../service/userApi";
import {
  isUserCancelledTransaction,
  getTransactionErrorMessage
} from "../utils";
import { apiService } from "../service/api";
import { API_ENDPOINTS } from "../config/api";
import { ProfileResponse } from "../service/authApi";
import drawerBG from "../assets/images/drawerBG.png";
import usdtIcon from "@/assets/images/usdt-icon.png";
import gbcIcon from "@/assets/images/gbc-icon.png";
import { CONTRACT_ADDRESSES } from '@/utils/contracts'
const PaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // 从 URL 参数获取初始金额
  const initialAmountParam = searchParams.get("amount");
  //20251226从消费金额改成让利金额
  const [amount, setAmount] = useState(initialAmountParam || "0");

  // 从 URL 参数获取收款人信息
  const recipient = searchParams.get("recipient") as `0x${string}` | null;
  const concessionBpsParam = searchParams.get("concessionBps");
  const initialConcessionBps = useMemo(() => {
    return concessionBpsParam ? parseInt(concessionBpsParam, 10) : 0.05;
  }, [concessionBpsParam]);
  const initialConcessionPercent = useMemo(() => {
    return initialConcessionBps / 100;
  }, [initialConcessionBps]);

  // 让利比例相关状态
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profitRatio, setProfitRatio] = useState(initialConcessionPercent); // 让利比例，默认从URL参数获取
  const [inputValue, setInputValue] = useState(
    initialConcessionPercent.toString()
  ); // 输入框的值
  const [snackbarOpen, setSnackbarOpen] = useState(false); // Toast提示状态
  const [snackbarMessage, setSnackbarMessage] = useState(""); // Toast提示消息
  const [confirmDrawerOpen, setConfirmDrawerOpen] = useState(false); // 确认弹窗抽屉状态
  const [isSavingRatio, setIsSavingRatio] = useState(false); // 保存让利比例中
  const [isProcessing, setIsProcessing] = useState(false); // 是否正在处理交易
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null); // 防抖定时器
  const hasTriggeredRef = useRef(false); // 是否已触发过交易
  const isProcessingRef = useRef(false); // 用于在防抖回调中访问最新的处理状态

  // 使用 GBC 价格 Hook
  const { convertUsdtToGbc } = useGbcPrice();

  // 计算当前的让利基点
  const currentConcessionBps = profitRatio * 100;

  // 使用红包合约 Hook
  const { sendPowerEnvelope, isPending, isConfirming, isConfirmed } = useRedEnvelope();

  // 获取收款人信息（如果有地址）
  const { getWalletInfo } = useWalletInfo();
  const { isConnected, address } = useWallet();
  const { checkPayment } = usePaymentCheck();
  const [recipientInfo, setRecipientInfo] = useState<{
    address: string;
    formattedAddress: string;
    userId?: number;
    username?: string;
  } | null>(null);

  // 钱包余额状态
  const [walletBalance, setWalletBalance] = useState<{
    usdt: string;
    gbc: string;
  }>({
    usdt: "0.00",
    gbc: "0.00"
  });

  // Profile 数据状态（用于获取手续费率）
  const [profile, setProfile] = useState<ProfileResponse | null>(null);

  // 获取收款人信息
  useEffect(() => {
    const fetchRecipientInfo = async () => {
      if (recipient) {
        try {
          // 格式化地址显示
          const formattedAddress = `${recipient.slice(
            0,
            6
          )}...${recipient.slice(-4)}`;

          // 调用 API 获取用户信息（包括用户ID和用户名）
          let userId: number | undefined;
          let username: string | undefined;

          try {
            const userInfo = await userApiService.getUserInfo(recipient);
            userId = userInfo.user.id;
            username = userInfo.user.username;
          } catch (error) {
            console.warn("获取收款人用户信息失败，仅使用地址:", error);
          }

          setRecipientInfo({
            address: recipient,
            formattedAddress,
            userId,
            username
          });
        } catch (error) {
          console.error("获取收款人信息失败:", error);
        }
      }
    };

    fetchRecipientInfo();
  }, [recipient]);

  // 获取钱包余额
  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (!isConnected || !address) {
        setWalletBalance({ usdt: "0.00", gbc: "0.00" });
        return;
      }
      try {
        const info = await getWalletInfo();
        setWalletBalance({
          usdt: parseFloat(info.usdtBalanceFormatted).toFixed(2),
          gbc: parseFloat(info.gbcBalanceFormatted).toFixed(2)
        });
      } catch (error) {
        console.error("获取钱包余额失败:", error);
        setWalletBalance({ usdt: "0.00", gbc: "0.00" });
      }
    };

    fetchWalletBalance();
  }, [isConnected, address, getWalletInfo]);

  // 获取用户 profile 数据（用于获取手续费率）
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
        // benefit_ratio 字段：40 表示 4%（百分之四）
        if (
          profileData?.user?.benefit_ratio &&
          typeof profileData.user.benefit_ratio === "string"
        ) {
          setProfitRatio(parseFloat(profileData.user.benefit_ratio) / 100 || 5);
        } else if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'number') {
          setProfitRatio(profileData.user.benefit_ratio / 100 || 5);
        }
        setProfile(profileData);
      } catch (error) {
        console.error("获取用户 profile 失败:", error);
        setProfile(null);
      }
    };

    fetchProfile();
  }, [isConnected]);

  // 当抽屉打开时，同步输入框的值
  useEffect(() => {
    if (drawerOpen) {
      setInputValue(profitRatio.toString());
    }
  }, [drawerOpen, profitRatio]);

  // 支付成功后，清空历史数据并跳转至首页
  useEffect(() => {
    if (isConfirmed) {
      // 清空所有状态数据
      setAmount("0");
      setRecipientInfo(null);
      setConfirmDrawerOpen(false);
      setIsProcessing(false);
      isProcessingRef.current = false;
      hasTriggeredRef.current = false;

      // 使用 replace 跳转到首页，避免浏览器返回事件又后退至支付页面
      // navigate("/", { replace: true });
    }
  }, [isConfirmed, navigate]);

  // 当交易状态变化时，更新处理状态
  useEffect(() => {
    if (isPending || isConfirming) {
      setIsProcessing(true);
      isProcessingRef.current = true;
    }
  }, [isPending, isConfirming]);

  // 当交易失败或取消时，重置状态
  useEffect(() => {
    if (!isPending && !isConfirming && !isConfirmed && isProcessing) {
      // 延迟重置，给用户看到错误提示的时间
      const timer = setTimeout(() => {
        setIsProcessing(false);
        isProcessingRef.current = false;
        hasTriggeredRef.current = false;
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isPending, isConfirming, isConfirmed, isProcessing]);

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 处理让利比例输入变化
  const handleProfitInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 允许空值、数字和小数点
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setInputValue(value);
    }
  };

  // 处理让利比例输入失焦，验证并限制范围
  const handleProfitInputBlur = () => {
    const numValue = parseFloat(inputValue);
    if (isNaN(numValue) || numValue < 5 || numValue > 20) {
      // 不满足条件时显示toast提示
      setSnackbarOpen(true);
      return;
    }
    setInputValue(numValue.toString());
  };

  // 处理让利比例确认按钮
  const handleProfitConfirm = async () => {
    const numValue = parseFloat(inputValue);
    console.log(
      "🚀 ~ handleProfitConfirm ~ numValue:",
      isNaN(numValue) || numValue < 5 || numValue > 20
    );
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
      // setSnackbarOpen(true);
    } catch (error: any) {
      console.error("设置让利比例失败:", error);
      setSnackbarMessage(error?.message || "设置让利比例失败，请稍后重试");
      setSnackbarOpen(true);
    } finally {
      setIsSavingRatio(false);
    }
  };

  // 格式化金额显示
  const formatAmount = (value: string) => {
    if (!value || value === "") return "0";
    // 移除前导零（除了小数点前只有一个0的情况）
    if (value === "0" || value === "0.") return value;
    const cleaned = value.replace(/^0+(?=\d)/, "");
    return cleaned || "0";
  };

  // 处理输入变化
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许数字和小数点，最多两位小数
    if (value === "" || value === "0") {
      setAmount("0");
      return;
    }
    // 验证格式：数字，可选小数点，最多两位小数
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
    }
  };

  // 处理输入焦点
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === "0") {
      e.target.select();
    }
  };

  // 处理失焦，如果为空则恢复为0
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (!e.target.value || e.target.value === "") {
      setAmount("0");
    }
  };

  // 计算让利金额（USDT）(弃用。amount原是消费金额定义)
  const calculateConcessionAmount = () => {
    const amountValue = parseFloat(amount) || 0;
    const concessionAmount = (amountValue / profitRatio) / 100;
    return concessionAmount.toString();
  };
  //计算消费金额（USDT）
  const calculateConsumptionAmount = () => {
    const amountValue = parseFloat(amount) || 0;
    const consumptionAmount = (amountValue / (profitRatio / 100));
    
    return consumptionAmount.toString();
  };

  // 计算手续费
  const calculateFee = () => {
    const amountValue = parseFloat(amount) || 0;
    // 从 profile 获取手续费率，如果未获取到则使用默认值 5%
    // fee_percent 是百分比数字（如 5 表示 5%），需要除以 100 
    const feePercent = profile?.fee_percent ?? 5;
    const feeRate = feePercent / 100; // 转换为小数（如 5 -> 0.05）
    const feeUSDT = Number(amountValue) * feeRate;
    // 使用 GBC 价格接口进行换算
    const feeGBC = convertUsdtToGbc(feeUSDT);
    return {
      usdt: feeUSDT.toFixed(2),
      gbc: feeGBC
    };
  };

  const feeInfo = calculateFee();

  // 处理确认发送按钮点击（带防抖）
  const handleConfirmSend = useCallback(async () => {
    // 防抖：清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // 如果正在处理或已触发过，则忽略
    if (isProcessingRef.current || hasTriggeredRef.current) {
      return;
    }

    // 防抖：延迟执行
    debounceTimerRef.current = setTimeout(async () => {
      // 再次检查是否正在处理（使用 ref 获取最新值）
      if (isProcessingRef.current || hasTriggeredRef.current) {
        return;
      }

      // 标记已触发
      hasTriggeredRef.current = true;
      setIsProcessing(true);
      isProcessingRef.current = true;
      setConfirmDrawerOpen(false);

      if (!recipient) {
        alert("缺少收款人信息");
        setIsProcessing(false);
        isProcessingRef.current = false;
        hasTriggeredRef.current = false;
        return;
      }

      const amountValue = parseFloat(amount);
      if (!amountValue || amountValue <= 0) {
        alert("请输入有效的金额");
        setIsProcessing(false);
        isProcessingRef.current = false;
        hasTriggeredRef.current = false;
        return;
      }

      try {
        // 1. 使用统一的支付前检查 hook
        const feeGBC = parseFloat(feeInfo.gbc);
        // 计算消费金额（USDT）
        // const amount = calculateConsumptionAmount()
        //获取让利金额（USDT）
        const checkResult = await checkPayment({
          checkUSDT: true,
          checkGBC: true,
          usdtAmount: amount,
          gbcSpender: CONTRACT_ADDRESSES.RED_ENVELOPE,
          usdtSpender: CONTRACT_ADDRESSES.RED_ENVELOPE,
          gbcAmount: feeGBC.toString(),
          autoApprove: true,
          waitForApproval: true
        });

        // 2. 检查是否通过
        if (!checkResult.success) {
          alert(checkResult.error);
          setIsProcessing(false);
          isProcessingRef.current = false;
          hasTriggeredRef.current = false;
          return;
        }

        // 3. 所有检查通过，使用 useRedEnvelope 的方法发送红包
        const concessionBps = Math.round(profitRatio * 100); // 转换为基点
        console.log(
          "🚀 ~ PaymentPage ~ recipient, concessionBps, amount:",
          recipient,
          concessionBps,
          amount
        );
        
        await sendPowerEnvelope(recipient, concessionBps, calculateConsumptionAmount());

        // 等待交易确认后可以跳转或显示成功提示
        // isPending, isConfirming, isConfirmed 状态可用于 UI 反馈
      } catch (error) {
        console.error("发送失败:", error);

        // 检查是否为用户取消支付
        if (isUserCancelledTransaction(error)) {
          alert("已取消支付");
        } else {
          const errorMessage = getTransactionErrorMessage(
            error,
            "发送失败，请重试"
          );
          alert(errorMessage);
        }

        // 重置状态，允许重试
        setIsProcessing(false);
        isProcessingRef.current = false;
        hasTriggeredRef.current = false;
      }
    }, 300); // 300ms 防抖延迟
  }, [recipient, amount, feeInfo.gbc, profitRatio, checkPayment, sendPowerEnvelope]);

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);",
        position: "relative"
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
          px: "15px"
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
          付款
        </Typography>
        <Box />
      </Box>
      <Box sx={{
        mt: "50px",
        mx: "15px",
        mb: "10px",
        fontWeight: "bold",
      }}>

        设置让利金额
      </Box>
      {/* 金额输入区域 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "23px",
          mb: "40px",
        }}
      >
        <Box
          component="input"
          type="text"
          inputMode="decimal"
          value={formatAmount(amount)}
          onChange={handleAmountChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          sx={{
            fontSize: "32px",
            fontWeight: "bold",
            color: colors.textDark,
            textAlign: "right",
            border: "none",
            outline: "none",
            background: "transparent",
            width: "auto",
            minWidth: "60px",
            maxWidth: "200px",
            padding: 0,
            margin: 0,
            fontFamily: "inherit",
            "&::placeholder": {
              color: colors.textGray,
              opacity: 0.5
            },
            "&::-webkit-inner-spin-button": {
              display: "none"
            },
            "&::-webkit-outer-spin-button": {
              display: "none"
            }
          }}
          placeholder="0"
        />
        <Typography
          sx={{
            fontSize: "32px",
            fontWeight: "bold",
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          USDT
        </Typography>
      </Box>

      {/* 收款人信息卡片 */}
      <Box
        sx={{
          mx: "15px",
          mb: "15px",
          p: "20px",
          borderRadius: "12px",
          bgcolor: colors.white,
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          mt: "80px"
        }}
      >
        {/* 收款人信息 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: "space-between"
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flex: 1,
              minWidth: 0
            }}
          >
            {/* 头像 */}
            <Box
              sx={{
                width: "49px",
                height: "49px",
                borderRadius: "50%",
                flexShrink: 0,
                position: "relative",
                overflow: "hidden",
                border: `2px solid ${colors.white}`
              }}
            >
              {/* 这里可以添加头像图片 */}
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  bgcolor: colors.gray,
                  borderRadius: "50%"
                }}
              >
                {
                  (recipientInfo?.username || recipientInfo?.formattedAddress) &&
                  <img
                    src={usdtIcon}
                    alt="平台介绍"
                    style={{ width: "100%", height: "100%" }}
                  />
                }
              </Box>
            </Box>

            {/* 用户信息 */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: "bold",
                  color: colors.textDark,
                  mb: "4px"
                }}
              >
                {recipientInfo?.username || recipientInfo?.formattedAddress || "收款地址"}
              </Typography>
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textSecondary,
                  wordBreak: "break-all"
                }}
              >
                {recipientInfo?.userId ? `ID: ${recipientInfo.userId}` : (recipientInfo?.address || "未设置")}
              </Typography>
            </Box>
          </Box>

          {/* 发送人标签 */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              收款人
            </Typography>
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          mx: "15px"
        }}
      >
        {/* 让利金额展示 */}
        {currentConcessionBps > 0 && parseFloat(amount) > 0 && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              消费金额
            </Typography>
            <Typography
              sx={{
                fontSize: "16px",
                color: colors.textDark
              }}
            >
              {parseFloat(calculateConsumptionAmount())} USD
            </Typography>
          </Box>
        )}

        {/* 让利比例信息 */}
        {currentConcessionBps > 0 && (
          <Box
            onClick={() => setDrawerOpen(true)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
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
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "16px",
                  color: "#3ABCF6"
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
          </Box>
        )}

        {/* 手续费展示 */}
        {parseFloat(amount) > 0 && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              手续费
            </Typography>
            <Typography
              sx={{
                fontSize: "16px",
                color: colors.textDark
              }}
            >
              {feeInfo.gbc} GBC
            </Typography>
          </Box>
        )}

        {/* 钱包余额展示 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between"
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              color: colors.textSecondary
            }}
          >
            钱包余额
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px"
            }}
          >
            <Typography
              sx={{
                fontSize: "16px",
                color: colors.textDark
              }}
            >
              {walletBalance.usdt} USDT
            </Typography>
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              {walletBalance.gbc} GBC
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 确认发送按钮 */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          px: "50px",
          mt: "50px",
          mb: "20px"
        }}
      >
        <Box
          onClick={() => {
            if (!recipient) {
              alert("缺少收款人信息");
              return;
            }

            const amountValue = parseFloat(amount);
            if (!amountValue || amountValue <= 0) {
              alert("请输入有效的金额");
              return;
            }

            // 打开确认弹窗
            setConfirmDrawerOpen(true);
          }}
          sx={{
            width: "100%",
            maxWidth: "275px",
            height: "48px",
            borderRadius: "32px",
            bgcolor: "#5FE7F6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor:
              isPending || isConfirming || !recipient
                ? "not-allowed"
                : "pointer",
            border: "1px solid transparent",
            backdropFilter: "blur(54.4px)",
            transition: "all 0.3s ease",
            opacity: isPending || isConfirming || !recipient ? 0.6 : 1,
            "&:hover": {
              opacity: isPending || isConfirming || !recipient ? 0.6 : 0.8
            },
            "&:active": {
              opacity: isPending || isConfirming || !recipient ? 0.6 : 0.6
            }
          }}
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "500",
              color: "#005C66"
            }}
          >
            {isPending
              ? "提交中..."
              : isConfirming
                ? "确认中..."
                : isConfirmed
                  ? "发送成功"
                  : "确认发送"}
          </Typography>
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
            onChange={handleProfitInputChange}
            onBlur={handleProfitInputBlur}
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
            onClick={handleProfitConfirm}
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

      {/* 确认发送抽屉 */}
      <Drawer
        anchor="bottom"
        open={confirmDrawerOpen}
        onClose={() => setConfirmDrawerOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            bgcolor: colors.white,
            position: "relative",
            maxHeight: "80vh",
            pb: "20px",
            maxWidth: "100%",
            margin: "0 auto",
            width: "100%",
            backgroundImage: `url(${drawerBG})`,
            backgroundSize: "100% 100%",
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
            mb: "30px",
            lineHeight: "28px"
          }}
        >
          确认发送
        </Typography>

        {/* 内容区域 */}
        <Box
          sx={{
            px: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "20px"
          }}
        >
          {/* 收款人信息 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              border: `2px solid #eef7fe`,
              padding: "12px",
              borderRadius: "12px"
            }}
          >
            <Box sx={{ display: "flex", flex: 1, flexDirection: "row", alignItems: "center", gap: "8px" }}>
              {/* 头像 */}
              <Box
                sx={{
                  width: "49px",
                  height: "49px",
                  borderRadius: "50%",
                  bgcolor: colors.gray,
                  flexShrink: 0,
                  position: "relative",
                  overflow: "hidden",
                  border: `2px solid ${colors.white}`
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    bgcolor: colors.gray,
                    borderRadius: "50%"
                  }}
                >
                  <img
                    src={usdtIcon}
                    alt="平台介绍"
                    style={{ width: "100%", height: "100%" }}
                  />
                </Box>
              </Box>

              {/* 用户信息 */}
              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    color: colors.textDark,
                    mb: "4px"
                  }}
                >
                  {recipientInfo?.username || recipientInfo?.formattedAddress || "收款地址"}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.textSecondary
                  }}
                >
                  {recipientInfo?.userId ? `ID: ${recipientInfo.userId}` : (recipientInfo?.address || "未设置")}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ color: colors.textSecondary }}>
              接收人
            </Box>
          </Box>

          {/* 用户贡献积分 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              用户贡献积分
            </Typography>
            <Typography
              sx={{
                fontSize: "16px",
                color: colors.textSecondary,
                fontWeight: "600"
              }}
            >
              {(parseFloat(amount) * 5).toFixed(2)}
            </Typography>
          </Box>

          {/* 易物积分 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textSecondary
              }}
            >
              您的易物积分
            </Typography>
            <Typography
              sx={{
                fontSize: "16px",
                color: colors.textSecondary,
                fontWeight: "600"
              }}
            >
              {(parseFloat(amount) * 2).toFixed(2)}
            </Typography>
          </Box>
        </Box>

        {/* 确认按钮 */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            px: "50px",
            mt: "40px"
          }}
        >
          <Box
            onClick={handleConfirmSend}
            sx={{
              width: "275px",
              height: "48px",
              borderRadius: "32px",
              bgcolor: "#5FE7F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: isPending || isConfirming || isProcessing || hasTriggeredRef.current ? "not-allowed" : "pointer",
              transition: "opacity 0.2s",
              opacity: isPending || isConfirming || isProcessing || hasTriggeredRef.current ? 0.6 : 1,
              "&:active": {
                opacity: isPending || isConfirming || isProcessing || hasTriggeredRef.current ? 0.6 : 0.8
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
              {isPending || isConfirming
                ? "发送中"
                : isConfirmed
                  ? "发送成功"
                  : "确认发送"}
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
          severity="warning"
          sx={{
            width: "100%",
            backgroundColor: "#FFF4E5",
            color: "#FF8C00",
            "& .MuiAlert-icon": {
              color: "#FF8C00"
            }
          }}
        >
          仅支持设置比例为5%-20%
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PaymentPage;
