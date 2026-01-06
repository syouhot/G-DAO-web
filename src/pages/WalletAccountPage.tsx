import { Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { colors } from "../theme/colors";
import { formatAmountWithUnit as formatAmountUtil } from "../utils/format";
import { useWalletInfo } from "@/hooks/web3";
import { useGbcPrice } from "@/hooks/useGbcPrice";
import showEye from "@/assets/images/home/showEye.svg";
import closeEye from "@/assets/images/home/closeEye.svg";
import usdtIcon from "@/assets/images/usdt-icon.png";
import accountBG from "@/assets/images/accountBG.svg?url";
import walletAccountIcon from "@/assets/images/walletIcon.svg";
import gbcIcon from "@/assets/images/gbc-icon.png";

const WalletAccountPage = () => {
  const navigate = useNavigate();
  const [isShow, setIsShow] = useState(true);

  // 使用钱包信息 Hook
  const { getWalletInfo, isConnected, address } = useWalletInfo();
  // 使用 GBC 价格 Hook
  const { convertGbcToUsdt } = useGbcPrice();
  const [walletInfo, setWalletInfo] = useState<{
    gbcBalance: string;
    usdtBalance: string;
  }>({
    gbcBalance: "0.00",
    usdtBalance: "0.00"
  });
  const [isLoading, setIsLoading] = useState(true);

  // 获取钱包信息
  useEffect(() => {
    const fetchWalletInfo = async () => {
      if (!isConnected || !address) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const info = await getWalletInfo();

        // 格式化余额
        const usdtFormatted = parseFloat(info.usdtBalanceFormatted).toFixed(2);
        const gbcFormatted = parseFloat(info.gbcBalanceFormatted).toFixed(2);

        setWalletInfo({
          gbcBalance: gbcFormatted,
          usdtBalance: usdtFormatted
        });
      } catch (error) {
        console.error("获取钱包信息失败:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWalletInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address]);

  // 实时计算总价值（USDT余额 + GBC余额转换为USDT价值）
  // 使用 useMemo 确保当 GBC 价格更新时，总价值会自动重新计算
  const totalValue = useMemo(() => {
    const usdtBalance = parseFloat(walletInfo.usdtBalance) || 0;
    // 使用 GBC 价格接口进行换算，确保使用真实数据
    const gbcValueInUsdt = parseFloat(convertGbcToUsdt(walletInfo.gbcBalance)) || 0;
    const total = usdtBalance + gbcValueInUsdt;
    return total.toFixed(2);
  }, [walletInfo.usdtBalance, walletInfo.gbcBalance, convertGbcToUsdt]);

  // 格式化数字显示（支持隐藏功能）
  const formatAmount = (amount: string) => {
    const formatted = formatAmountUtil(amount);
    if (isShow) {
      return formatted;
    }
    // 隐藏时：统一显示5个*号，不暴露数字长度
    return "*****";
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
      {/* 顶部标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: "10px",
          px: "15px",
          width: "100%"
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
              stroke="#1D1605"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Box
          sx={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#1D1605",
            textAlign: "center"
          }}
        >
          钱包账户
        </Box>
        <Box />
      </Box>

      {/* 资产总价值卡片 */}
      <Box
        sx={{
          mx: "15px",
          mt: "20px",
          p: "16px",
          borderRadius: "14px",
          position: "relative",
          backgroundImage: `url(${accountBG})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          overflow: "hidden"
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: "17px",
            bottom: "17px",
            width: "45px",
            zIndex: 0
          }}
        >
          <img src={walletAccountIcon} />
        </Box>
        {/* 资产总价值标题 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            mb: "12px",
            position: "relative",
            zIndex: 1
          }}
        >
          <Box
            component="span"
            sx={{
              fontSize: "14px",
              color: colors.textGray
            }}
          >
            资产价值
          </Box>
          <Box
            onClick={() => setIsShow(!isShow)}
            sx={{
              width: "16px",
              height: "16px",
              borderRadius: "3px",
              bgcolor: colors.white,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer"
            }}
          >
            {/* 眼睛图标 */}
            <img
              src={isShow ? showEye : closeEye}
              alt={isShow ? "隐藏" : "显示"}
              style={{
                width: "16px",
                height: "16px"
              }}
            />
          </Box>
        </Box>

        {/* 资产总价值金额 */}
        <Box
          sx={{
            fontSize: "22px",
            fontWeight: "bold",
            color: colors.primary,
            display: "flex",
            alignItems: "baseline",
            gap: "4px",
            position: "relative",
            zIndex: 1
          }}
        >
          <Box component="span" sx={{ fontSize: "22px" }}>
            $
          </Box>
          <Box component="span">
            {isLoading ? "加载中..." : formatAmount(totalValue)}
          </Box>
        </Box>
      </Box>

      {/* 资产列表 */}
      <Box
        sx={{
          px: "15px",
          py: "15px",
          bgcolor: colors.white,
          borderRadius: "16px",
          overflow: "hidden",
          position: "relative",
          top: "-8px"
        }}
      >
        {/* 资产标题 */}
        <Box
          sx={{
            fontSize: "14px",
            color: "#BEC4D0",
            mb: "15px",
            fontWeight: "600"
          }}
        >
          资产
        </Box>

        {/* USDT 资产项 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            mb: "20px"
          }}
        >
          {/* USDT 图标 */}
          <Box
            component="img"
            src={usdtIcon}
            alt="USDT"
            sx={{
              width: "36px",
              height: "36px",
              mr: "15px"
            }}
          />

          {/* USDT 名称 */}
          <Box
            sx={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#1D1605",
              flex: 1
            }}
          >
            USDT
          </Box>

          {/* USDT 金额 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: "4px"
            }}
          >
            <Box
              component="span"
              sx={{
                fontSize: "14px",
                color: "black"
              }}
            >
              $
            </Box>
            <Box
              component="span"
              sx={{
                fontSize: "14px",
                color: "black"
              }}
            >
              {formatAmount(walletInfo.usdtBalance)}
            </Box>
          </Box>
        </Box>

        {/* GBC 资产项 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center"
          }}
        >
          {/* GBC 图标 */}
          {/* <Box
            sx={{
              width: "36px",
              height: "36px",
              borderRadius: "18px",
              bgcolor: "#F97B19",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mr: "15px",
              position: "relative"
            }}
          >
            <Box
              sx={{
                fontSize: "12px",
                fontWeight: "bold",
                color: colors.white
              }}
            >
              G
            </Box>
          </Box> */}
          <Box
            component="img"
            src={gbcIcon}
            alt="GBC"
            sx={{
              width: "36px",
              height: "36px",
              mr: "15px"
            }}
          />

          {/* GBC 名称 */}
          <Box
            sx={{
              fontSize: "18px",
              fontWeight: "600",
              color: "#1D1605",
              flex: 1
            }}
          >
            GBC
          </Box>

          {/* GBC 金额和数量 */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px"
            }}
          >
            {/* GBC 数量 */}
            <Box
              sx={{
                fontSize: "14px",
                color: "#060606"
              }}
            >
              {formatAmount(walletInfo.gbcBalance)}
            </Box>
            {/* GBC 金额 */}
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: "4px"
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: "14px",
                  color: "#91A0BB"
                }}
              >
                $
              </Box>
              <Box
                component="span"
                sx={{
                  fontSize: "14px",
                  color: "#91A0BB"
                }}
              >
                {formatAmount(convertGbcToUsdt(walletInfo.gbcBalance))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default WalletAccountPage;
