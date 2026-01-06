import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { colors } from "../theme/colors";
import { formatAmount, formatAmountWithUnit } from "../utils/format";
import { userApiService } from "@/service/userApi";
import { formatUnits } from "viem";
import accountBG from "@/assets/images/accountBG.svg?url";
import powerAccountIcon from "@/assets/images/jifenIcon.svg";
import showEye from "@/assets/images/home/showEye.svg";
import closeEye from "@/assets/images/home/closeEye.svg";
import tradeIcon from "@/assets/images/trade-icon.png";
import detailsIcon from "@/assets/images/details-icon.png";
import { useGetRule } from "@/hooks";
// 积分资产卡片配置类型
interface PowerAssetCardConfig {
  id: string;
  label: string;
  iconType: "text" | "image";
  iconContent: string;
  iconBgColor?: string;
  getValue: (summary: { contributionPower: string; tradePower: string; totalAssets: string }) => string;
}

// 页面配置数据
const PAGE_CONFIG = {
  header: {
    title: "积分账户",
    backAction: () => {},
    rightAction: {
      icon: detailsIcon,
      navigateTo: "/power-account/detail"
    }
  },
  summaryCard: {
    title: "积分总量",
    icon: powerAccountIcon,
    backgroundImage: accountBG,
    getValue: (summary: { contributionPower: string; tradePower: string; totalAssets: string }) => summary.totalAssets
  },
  assetsSection: {
    title: "积分资产",
    cards: [
      {
        id: "contribution",
        label: "贡献积分",
        iconType: "text" as const,
        iconContent: "I",
        iconBgColor: "#6284F5",
        getValue: (summary: { contributionPower: string; tradePower: string; totalAssets: string }) => summary.contributionPower
      },
      {
        id: "trade",
        label: "易物积分",
        iconType: "image" as const,
        iconContent: tradeIcon,
        getValue: (summary: { contributionPower: string; tradePower: string; totalAssets: string }) => summary.tradePower
      }
    ] as PowerAssetCardConfig[]
  }
};

const PowerAccountPage = () => {
  const {getRule } = useGetRule()
  const navigate = useNavigate();
  const [accountsSummary, setAccountsSummary] = useState<{
    contributionPower: string;
    tradePower: string;
    totalAssets: string;
  }>({
    contributionPower: "0",
    tradePower: "0",
    totalAssets: "0"
  });
  const [, setIsLoading] = useState(true);
  const [isShow, setIsShow] = useState(true);

  // 格式化金额（支持隐藏功能）
  const formatAmountWithHide = (amount: string) => {
    const formatted = formatPowerAmount(amount);
    if (isShow) {
      return formatted;
    }
    // 隐藏时：统一显示5个*号，不暴露数字长度
    return "*****";
  };

  // 获取账户摘要数据
  useEffect(() => {
    const fetchAccountsSummary = async () => {
      try {
        setIsLoading(true);
        const summaryRes = await userApiService.getAccountsSummary();
        if (summaryRes.data) {
          const data = summaryRes.data;
          
          // 使用精确计算（18位小数）
          // 贡献积分 = user_total_power - user_released_total
          // 易物积分 = merchant_total_power - merchant_released_total
          // 总资产 = 易物积分 + 贡献积分
          
          // 将格式化的字符串值转换为 wei（BigInt），支持小数
          const stringToWei = (value: string): bigint => {
            if (!value || value === "0") return 0n;
            try {
              // 处理可能包含小数的字符串
              const parts = value.split(".");
              const integerPart = parts[0] || "0";
              const decimalPart = parts[1] || "";
              
              // 将小数部分补齐到 18 位
              const paddedDecimal = decimalPart.padEnd(18, "0").slice(0, 18);
              
              // 组合整数和小数部分
              const fullValue = integerPart + paddedDecimal;
              
              return BigInt(fullValue);
            } catch (error) {
              console.error("转换字符串到 wei 失败:", error, value);
              return 0n;
            }
          };

          const calculatePower = (total: string, released: string): string => {
            try {
              const totalWei = stringToWei(total || "0");
              const releasedWei = stringToWei(released || "0");
              const resultWei = totalWei - releasedWei;
              // 如果结果为负数，返回 0
              if (resultWei < 0n) {
                return "0";
              }
              return formatUnits(resultWei, 18);
            } catch (error) {
              console.error("计算积分失败:", error);
              // 如果转换失败，使用简单的数值计算作为后备
              const totalNum = parseFloat(total || "0");
              const releasedNum = parseFloat(released || "0");
              const result = Math.max(0, totalNum - releasedNum);
              return result.toString();
            }
          };

          const contributionPower = calculatePower(
            data.user_total_power || "0",
            data.user_released_total || "0"
          );
          
          const tradePower = calculatePower(
            data.merchant_total_power || "0",
            data.merchant_released_total || "0"
          );

          // 计算总资产 = 易物积分 + 贡献积分
          const calculateTotal = (power1: string, power2: string): string => {
            try {
              const power1Wei = stringToWei(power1 || "0");
              const power2Wei = stringToWei(power2 || "0");
              const totalWei = power1Wei + power2Wei;
              return formatUnits(totalWei, 18);
            } catch (error) {
              console.error("计算总资产失败:", error);
              // 如果转换失败，使用简单的数值计算作为后备
              const power1Num = parseFloat(power1 || "0");
              const power2Num = parseFloat(power2 || "0");
              return (power1Num + power2Num).toString();
            }
          };

          const totalAssets = calculateTotal(contributionPower, tradePower);

          setAccountsSummary({
            contributionPower,
            tradePower,
            totalAssets
          });
        }
      } catch (error) {
        console.error("获取账户摘要失败:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccountsSummary();

    // 定期刷新（每 30 秒）
    const interval = setInterval(fetchAccountsSummary, 30000);
    return () => clearInterval(interval);
  }, []);

  // 格式化金额（使用公共方法，支持2-8位小数，带单位）
  const formatPowerAmount = (amount: string): string => {
    return formatAmountWithUnit(amount, 2, 8);
  };

  // 根据配置渲染积分资产卡片
  const renderPowerAssetCard = (cardConfig: PowerAssetCardConfig) => {
    const value = cardConfig.getValue(accountsSummary);
    
    return (
      <Box
        key={cardConfig.id}
        sx={{
          position: "relative",
          p: "15px",
          borderRadius: "12px",
          bgcolor: colors.white,
          display: "flex",
          alignItems: "center",
          gap: "14px"
        }}
      >
        {/* 左侧图标 */}
        {cardConfig.iconType === "text" ? (
          <Box
            sx={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              bgcolor: cardConfig.iconBgColor || "#6284F5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: colors.white,
              fontSize: "18px",
              fontWeight: "600",
              flexShrink: 0
            }}
          >
            {cardConfig.iconContent}
          </Box>
        ) : (
          <Box
            component="img"
            src={cardConfig.iconContent}
            alt={cardConfig.label}
            sx={{
              width: "36px",
              height: "36px"
            }}
          />
        )}

        {/* 中间文字信息 */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            height: cardConfig.id === "contribution" ? "100%" : "auto",
            display: cardConfig.id === "contribution" ? "flex" : "block",
            alignItems: cardConfig.id === "contribution" ? "center" : "flex-start",
            justifyContent: cardConfig.id === "contribution" ? "space-between" : "flex-start",
            fontSize: "16px",
            fontWeight: "600",
            color: "#1D1605",
            mb: cardConfig.id === "trade" ? "4px" : 0
          }}
        >
          {cardConfig.label}
        </Box>

        {/* 右侧数值信息 */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "4px"
          }}
        >
          <Box
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#060606"
            }}
          >
            {formatPowerAmount(value)}
          </Box>
        </Box>
      </Box>
    );
  };

  // 使用配置数据计算摘要卡片的值
  const summaryValue = useMemo(() => {
    return PAGE_CONFIG.summaryCard.getValue(accountsSummary);
  }, [accountsSummary]);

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
          {PAGE_CONFIG.header.title}
        </Box>

        {/* 右侧菜单按钮 */}
        <Box
          onClick={() => navigate(PAGE_CONFIG.header.rightAction.navigateTo)}
          sx={{
            cursor: "pointer",
            width: "17px",
            height: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Box
            component="img"
            src={PAGE_CONFIG.header.rightAction.icon}
            alt="details"
            sx={{
              width: "17px",
              height: "16px"
            }}
          />
        </Box>
      </Box>

      {/* 资产总价值卡片 */}
      <Box
        sx={{
          mx: "15px",
          mt: "20px",
          p: "16px",
          borderRadius: "14px",
          position: "relative",
          backgroundImage: `url(${PAGE_CONFIG.summaryCard.backgroundImage})`,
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
          <img src={PAGE_CONFIG.summaryCard.icon} />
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
            {PAGE_CONFIG.summaryCard.title}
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
          <Box component="span">
            {formatAmountWithHide(summaryValue)}
          </Box>
        </Box>
      </Box>

      {/* 算力资产部分 */}
      <Box
        sx={{
          py: "15px",
          px: "15px",
          bgcolor: colors.white,
          borderRadius: "16px",
          overflow: "hidden",
          position: "relative",
          top: "-8px",
        }}
      >
        {/* 标题 */}
        <Box
          sx={{
            fontSize: "14px",
            color: "#BEC4D0",
            mb: "15px"
          }}
        >
          {PAGE_CONFIG.assetsSection.title}
        </Box>

        {/* 积分卡片容器 */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "15px"
          }}
        >
          {PAGE_CONFIG.assetsSection.cards.map(renderPowerAssetCard)}
        </Box>
      </Box>
        {/* 规则显示 */}
      <Box sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "12px",
          mt:"12px",
          whiteSpace: "pre-line"   // 让 \n 被当作换行符渲染
        }}>
          <Typography sx={{ fontWeight: "600", mb: "10px" }}>{"规则:\n"}</Typography>
          {getRule("contributeAndChange")}
        </Box>
    </Box>
  );
};

export default PowerAccountPage;
