import { Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useWalletInfo } from "@/hooks/web3";
import { useStaking } from "@/hooks/web3";
import { useGbcPrice } from "@/hooks/useGbcPrice";
import { colors } from "@/theme/colors";
import { formatAmountWithUnit as formatAmountUtil, formatAmountWithUnit, formatAmountWithUnit2 } from "@/utils/format";
import { userApiService } from "@/service/userApi";
import { formatEther, formatUnits } from "viem";
import { ClaimFloatButton } from "@/components/ClaimFloatButton";
import { ClaimModal } from "@/components/ClaimModal";
import { useSearchParams } from "react-router-dom";
import payLogo from "@/assets/images/home/payLogo.svg";
import receiveLogo from "@/assets/images/home/receiveLogo.svg";
import powerLogo from "@/assets/images/home/powerLogo.svg";
import swapLogo from "@/assets/images/home/swapLogo.svg";
import identityLogo from "@/assets/images/home/identityLogo.svg";
import walletAccountIcon from "@/assets/images/home/walletAccount.svg";
import powerAccountIcon from "@/assets/images/home/powerAccount.svg";
import rewardAccountIcon from "@/assets/images/home/rewardAccount.svg";
import pledgedAccountIcon from "@/assets/images/home/pledgedAccount.svg";
import shopTitle from "@/assets/images/home/shopTitle.svg";
import showEye from "@/assets/images/home/showEye.svg";
import closeEye from "@/assets/images/home/closeEye.svg";
import shop1 from "@/assets/images/mock/shop1.png";
import shop2 from "@/assets/images/mock/shop2.png";
import shop3 from "@/assets/images/mock/shop3.png";
import shop4 from "@/assets/images/mock/shop4.png";
import shop5 from "@/assets/images/mock/shop5.png";
import accountBg from "@/assets/images/home/accountBg.png";
import blueRightArrow from "@/assets/images/home/blueRightArrow.svg";
import purpleRightArrow from "@/assets/images/home/purpleRightArrow.svg";
import shopBg from "@/assets/images/homeShopBG.svg";
import group1 from "@/assets/images/mock/group1.png";
import group2 from "@/assets/images/mock/group2.png";
import group3 from "@/assets/images/mock/group3.png";
import { useAppActions } from '@/providers/AppProvider'
import { convertPositionToPledgeInfo } from "@/pages/PledgedAccountPage";
// 功能入口配置
interface FeatureEntry {
  id: string;
  title: string;
  icon: string;
  iconAlt: string;
  path?: string;
  enabled: boolean;
  isExternal?: boolean;
}

const featureEntries: FeatureEntry[] = [
  // {
  //   id: "payment",
  //   title: "付款",
  //   icon: payLogo,
  //   iconAlt: "付款",
  //   path: "/payment",
  //   enabled: true
  // },
  // {
  //   id: "receive",
  //   title: "收款",
  //   icon: receiveLogo,
  //   iconAlt: "收款",
  //   path: "/receive",
  //   enabled: true
  // },
  {
    id: "power",
    title: "红包",
    icon: powerLogo,
    iconAlt: "红包",
    path: "/power-red-packet/receive",
    enabled: true
  },
  {
    id: "swap",
    title: "SWAP",
    icon: swapLogo,
    iconAlt: "SWAP",
    path: "https://pancakeswap.finance/swap?chain=bsc&chainOut=bsc&inputCurrency=0x55d398326f99059fF775485246999027B3197955&outputCurrency=0xa4e15FAD680C0b747bdf7727f121dE426fD23d65&exactAmount=&exactField=INPUT",
    enabled: true,
    isExternal: true
  },
  {
    id: "identity",
    title: "身份",
    icon: identityLogo,
    iconAlt: "身份",
    path: "/identity/node",
    enabled: true
  },
  {
    id: "shop",
    title: "易物",
    icon: swapLogo,
    iconAlt: "易物",
    path: "/shop",
    enabled: true
  }
];

// 账户详情卡片配置（初始值，会在组件中动态更新）
const getInitialAccountCards = () => [
  {
    id: "wallet",
    title: "钱包账户",
    amount: "0.00",
    icon: walletAccountIcon,
    iconAlt: "钱包账户",
    path: "/wallet-account"
  },
  {
    id: "reward",
    title: "奖励账户",
    amount: "0.00",
    icon: rewardAccountIcon,
    iconAlt: "奖励账户",
    path: "/reward-account"
  },
  {
    id: "power-account",
    title: "积分账户",
    amount: "0.00",
    icon: powerAccountIcon,
    iconAlt: "积分账户",
    path: "/power-account"
  },
  {
    id: "pledged",
    title: "质押账户",
    amount: "0.00",
    icon: pledgedAccountIcon,
    iconAlt: "质押账户",
    path: "/pledged-account"
  }
];

// 精选店铺配置
interface FeaturedShop {
  id: number;
  name: string;
  image: string;
}

const featuredShops: FeaturedShop[] = [
  { id: 1, name: "飞马黄金专卖店", image: shop1 },
  { id: 2, name: "可力倍旗舰店", image: shop2 },
  { id: 3, name: "中华康灸直营店", image: shop3 },
  { id: 4, name: "泰皇肌密", image: shop4 },
  { id: 5, name: "肉苁蓉", image: shop5 }
];

// 热门群组配置
interface HotGroup {
  id: string;
  name: string;
  description: string;
  members: number;
  heat: number;
  avatar: string; // 主头像URL
}

export const hotGroups: HotGroup[] = [
  {
    id: "1",
    name: "G-DAO 第一群",
    description: "进来聊聊吧～",
    members: 13,
    heat: 1243,
    avatar: group1
  },
  {
    id: "2",
    name: "G-DAO 第二群",
    description: "进来聊聊吧～",
    members: 134,
    heat: 23222,
    avatar: group2
  },
  {
    id: "3",
    name: "G-DAO 第三群",
    description: "进来聊聊吧～",
    members: 2,
    heat: 44322,
    avatar: group3
  }
];

export type { HotGroup };

const HomePage = () => {
  const { setRefCode, setHomePageAllAmountIsShow, getHomePageAllAmountIsShow } = useAppActions();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showProfitModal, setShowProfitModal] = useState(false);
  // 使用钱包信息 Hook
  const { getWalletInfo, isConnected, address } = useWalletInfo();
  // 使用质押合约 Hook
  const { getPositions ,getClaimableOfByIndex} = useStaking();
  // 使用 GBC 价格 Hook
  const { convertGbcToUsdt } = useGbcPrice();
  // 存储原始数值（number 类型），避免重复转换
  const [walletInfo, setWalletInfo] = useState<{
    nativeBalance: number;
    gbcBalance: number;
    usdtBalance: number;
  }>({
    nativeBalance: 0,
    gbcBalance: 0,
    usdtBalance: 0
  });
  const [stakingValue, setStakingValue] = useState<number>(0);
  const [accountsSummary, setAccountsSummary] = useState<{
    totalPower: number;
    claimableToken: number;
    claimableUsdt: number;
    userTotalPower: string;
    userReleasedTotal: string;
    merchantTotalPower: string;
    merchantReleasedTotal: string;
  }>({
    totalPower: 0,
    claimableToken: 0,
    claimableUsdt: 0,
    userTotalPower: "0",
    userReleasedTotal: "0",
    merchantTotalPower: "0",
    merchantReleasedTotal: "0"
  });
  const [isLoading, setIsLoading] = useState(true);
  const [yesterdayRevenue, setYesterdayRevenue] = useState<string>("0.00");
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [showAmount, setShowAmount] = useState(false);
  const { convertUsdtToGbc } = useGbcPrice();
  const changeShow = async () => {
    const value = await getHomePageAllAmountIsShow()
    setShowAmount(!value)
    setHomePageAllAmountIsShow(!value)
  }
  //获取url中关于邀请码的参数信息
  useEffect(() => {
    const refParam = searchParams.get('ref');
    refParam ? setRefCode(refParam) : setRefCode("");
  }, [searchParams, setRefCode]) // 添加 searchParams 到依赖数组

  // 获取钱包信息和账户摘要
  useEffect(() => {
    const fetchWalletInfo = async () => {
      if (!isConnected || !address) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const [info, positions, summaryRes] = await Promise.all([
          getWalletInfo(),
          getPositions(0n, 100, address),
          userApiService.getAccountsSummary()
        ]);
        console.log("positions", positions);
        
        // 存储原始数值（number 类型），不进行格式化，避免重复转换
        const usdtValue = parseFloat(info.usdtBalanceFormatted) || 0;
        const gbcValue = parseFloat(info.gbcBalanceFormatted) || 0;
        const nativeValue = parseFloat(info.nativeBalanceFormatted) || 0;

        // 质押账户金额：使用 positions 数据总和计算
        // initialValueUSDE8 是每个质押的初始 USDT 价值，精度为 1e8
        // const totalValueUSDE8 = positions.reduce(
        //   (sum, position) => sum + position.initialValueUSDE8,
        //   0n
        // );
        // const totalValueUSDT = positions.reduce(
        //   (sum, position) => sum + position.initialValueUSDE8,
        //   0n
        // );
        //  const stakeValueNum =
        //   totalValueUSDE8 > 0n ? Number(formatEther(totalValueUSDE8)) : 0;
        // console.log("stakeValueNum", stakeValueNum);
        //更正上面的运算逻辑
        const convertedData = await Promise.all(
          positions.map(async (position, idx) => {
            const claimableAmount = await getClaimableOfByIndex(BigInt(idx), address);
            return convertPositionToPledgeInfo(position, idx, claimableAmount, convertGbcToUsdt);
          })
        );
        console.log("convertedData33333", convertedData);
        const remainingAmountBefore = convertedData.reduce(
          (sum, pledgeInfo) => sum + BigInt(pledgeInfo.remainingAmountBefore),
          0n
        );
        const claimableAmountBigInt = convertedData.reduce(
          (sum, pledgeInfo) => sum + BigInt(pledgeInfo.claimableAmountBigInt),
          0n
        );
         
       const stakeValueNum = remainingAmountBefore + claimableAmountBigInt;
       console.log("剩余数量总和", remainingAmountBefore);
       console.log("可领取数量总和", claimableAmountBigInt);
       console.log("质押账户总和", stakeValueNum);
        
        
        // const gbcTotalValue =await convertUsdtToGbc(stakeValueNum.toString())
        // setStakingValue(Number(await convertUsdtToGbc(stakeValueNum.toString()))||0)
        setWalletInfo({
          nativeBalance: nativeValue,
          gbcBalance: gbcValue,
          usdtBalance: usdtValue
        });
        //20251225显示从ustd转为gbc
        // setStakingValue(stakeValueNum);
        
        const formatStakingValueGBC = Number(formatEther(stakeValueNum))
        console.log("formatStakingValueGBC", formatStakingValueGBC);
        setStakingValue(formatStakingValueGBC)

        // 设置账户摘要数据（存储原始数值）
        if (summaryRes && summaryRes.data) {
          setAccountsSummary({
            totalPower: parseFloat(summaryRes.data.total_power || "0") || 0,
            claimableToken: parseFloat(summaryRes.data.claimable_token || "0") || 0,
            claimableUsdt: parseFloat(summaryRes.data.claimable_usdt || "0") || 0,
            userTotalPower: summaryRes.data.user_total_power || "0",
            userReleasedTotal: summaryRes.data.user_released_total || "0",
            merchantTotalPower: summaryRes.data.merchant_total_power || "0",
            merchantReleasedTotal: summaryRes.data.merchant_released_total || "0"
          });
        }
      } catch (error) {
        console.error("获取钱包信息失败:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWalletInfo();

    // 定期刷新钱包信息（每 30 秒）
    // const interval = setInterval(fetchWalletInfo, 30000);
    // return () => clearInterval(interval);
  }, [isConnected, address, convertUsdtToGbc, formatAmountWithUnit]);

  // 获取昨日收益数据
  useEffect(() => {
    const fetchYesterdayRevenue = async () => {
      try {
        const response = await userApiService.getYesterdaySummary();
        if (response && response.data && response.data.total_usdt) {
          // 格式化total_usdt为两位小数
          const totalUsdt = parseFloat(response.data.total_usdt) || 0;
          setYesterdayRevenue(totalUsdt.toFixed(2));
        } else {
          setYesterdayRevenue("0.00");
        }
      } catch (error) {
        console.error("获取昨日收益失败:", error);
        setYesterdayRevenue("0.00");
      }
    };

    fetchYesterdayRevenue();
  }, []);

  // 计算积分账户总资产（参考 /power-account 页面的计算方式）
  const calculatePowerAccountTotal = useMemo(() => {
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

    // 贡献积分 = user_total_power - user_released_total
    const contributionPower = calculatePower(
      accountsSummary.userTotalPower,
      accountsSummary.userReleasedTotal
    );

    // 易物积分 = merchant_total_power - merchant_released_total
    const tradePower = calculatePower(
      accountsSummary.merchantTotalPower,
      accountsSummary.merchantReleasedTotal
    );

    // 总资产 = 易物积分 + 贡献积分
    const totalAssets = calculateTotal(contributionPower, tradePower);

    return parseFloat(totalAssets) || 0;
  }, [accountsSummary.userTotalPower, accountsSummary.userReleasedTotal, accountsSummary.merchantTotalPower, accountsSummary.merchantReleasedTotal]);

  // 账户卡片数据（动态计算）
  const accountCards = useMemo(() => {
    const cards = getInitialAccountCards();

    // 更新钱包账户金额（GBC的usdt值 + usdt数量）
    // 直接使用 number 类型进行计算，无需 parseFloat
    const gbcValueInUsdt = parseFloat(convertGbcToUsdt(walletInfo.gbcBalance));
    const walletAccountValue = gbcValueInUsdt + walletInfo.usdtBalance;
    cards[0].amount = walletAccountValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    // 更新奖励账户金额（使用 claimable_usdt + claimable_token转换为USDT价值）
    const tokenValueInUsdt = parseFloat(convertGbcToUsdt(accountsSummary.claimableToken.toString()));
    const rewardAccountValue = accountsSummary.claimableUsdt + tokenValueInUsdt;
    cards[1].amount = rewardAccountValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    // 更新积分账户金额（使用和 /power-account 页面相同的计算方式：贡献积分 + 易物积分）
    cards[2].amount = calculatePowerAccountTotal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    // 更新质押账户金额（使用 Staking 合约的 stakeValueUSDE8）
    cards[3].amount = stakingValue.toString()
    console.log("cards", cards);

    return cards;
  }, [walletInfo, stakingValue, accountsSummary, convertGbcToUsdt, calculatePowerAccountTotal]);

  // 格式化数字显示（支持隐藏功能）
  const formatAmount = (amount: string) => {
    const formatted = formatAmountUtil(amount);
    if (getHomePageAllAmountIsShow()) {
      return formatted;
    }
    // 隐藏时：统一显示5个*号，不暴露数字长度
    return "*****";
  };

  // 格式化总价值（钱包账户 + 积分账户 + 奖励账户 + 质押账户）
  const formattedTotalValue = useMemo(() => {
    // 钱包账户 = GBC的usdt值 + usdt数量
    // 直接使用 number 类型进行计算，无需 parseFloat
    const gbcValueInUsdt = parseFloat(convertGbcToUsdt(walletInfo.gbcBalance));
    const walletAccountValue = gbcValueInUsdt + walletInfo.usdtBalance;

    // 奖励账户 = claimable_usdt + (claimable_token转换为USDT价值)
    const tokenValueInUsdt = parseFloat(convertGbcToUsdt(accountsSummary.claimableToken.toString()));
    const rewardAccountValue = accountsSummary.claimableUsdt + tokenValueInUsdt;
    const stakingValueUsdt = parseFloat(convertGbcToUsdt(stakingValue.toString()));
    console.log("钱包账户", walletAccountValue);
    console.log("奖励账户", rewardAccountValue);
    console.log("质押账户", stakingValue);
    console.log("质押账户USDT价值", stakingValueUsdt);
        
    // 总资产 = 钱包账户 + 积分账户（使用计算出的总资产）+ 奖励账户 + 质押账户USDT价值
    // const totalValue1 = walletAccountValue + calculatePowerAccountTotal + rewardAccountValue + stakingValue;
    const totalValue = walletAccountValue + rewardAccountValue + stakingValueUsdt;

    return totalValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }, [walletInfo.gbcBalance, walletInfo.usdtBalance, accountsSummary.claimableToken, accountsSummary.claimableUsdt, stakingValue, convertGbcToUsdt]);

  // 计算可领取总金额（USDT）
  const totalClaimableUsdt = useMemo(() => {
    const tokenValueInUsdt = parseFloat(convertGbcToUsdt(accountsSummary.claimableToken.toString()));
    return accountsSummary.claimableUsdt + tokenValueInUsdt;
  }, [accountsSummary.claimableToken, accountsSummary.claimableUsdt, convertGbcToUsdt]);

  // 判断是否有可领取内容
  const hasClaimableRewards = useMemo(() => {
    return accountsSummary.claimableToken > 0 || accountsSummary.claimableUsdt > 0 || true;
  }, [accountsSummary.claimableToken, accountsSummary.claimableUsdt]);

  // 处理领取成功后的刷新
  const handleClaimSuccess = async () => {
    if (!isConnected || !address) return;

    try {
      const summaryRes = await userApiService.getAccountsSummary();
      if (summaryRes && summaryRes.data) {
        setAccountsSummary(prev => ({
          ...prev,
          claimableToken: parseFloat(summaryRes.data.claimable_token || "0") || 0,
          claimableUsdt: parseFloat(summaryRes.data.claimable_usdt || "0") || 0
        }));
      }
    } catch (error) {
      console.error("刷新账户摘要失败:", error);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        position: "relative"
      }}
    >
      {/* 资产总价值卡片 */}
      <Box
        sx={{
          mx: "18px",
          mt: "16px",
          mb: "16px",
          p: "16px",
          borderRadius: "14px",
          position: "relative",
          backgroundImage: `url(${accountBg})`,
          backgroundSize: "100% 98%",
          backgroundRepeat: "no-repeat"
        }}
      >
        {/* 资产总价值标题 */}
        <Box
          sx={{ display: "flex", alignItems: "center", gap: "8px", mb: "12px" }}
        >
          <Box
            component="span"
            sx={{
              fontSize: "14px",
              color: colors.textGray
            }}
          >
            资产总价值
          </Box>
          <Box
            onClick={changeShow}
            sx={{
              width: "16px",
              height: "16px",
              borderRadius: "3px",
              bgcolor: colors.white,
              opacity: 0.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer"
            }}
          >
            {/* 眼睛图标 */}
            <img
              src={showAmount ? showEye : closeEye}
              alt={showAmount ? "隐藏" : "显示"}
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
            mb: "16px"
          }}
        >
          {isLoading ? (
            <Box component="span">加载中...</Box>
          ) : (
            <Box component="span">${formattedTotalValue}</Box>
          )}
        </Box>

        {/* 昨日收益 */}
        <Box
          sx={{
            // background: "linear-gradient(to right, #F5F9FD 5%, #EDF6FF 46%)",
            background: "rgba(232, 251, 255, 0.67)",
            borderRadius: "8px",
            p: "12px",
            border: `1px solid ${colors.white}`,
            position: "relative",
            overflow: "hidden"
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "6px"
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              <Box
                sx={{
                  fontSize: "14px",
                  color: colors.textGray
                }}
              >
                昨日收益
              </Box>
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  setShowProfitModal(true);
                }}
                sx={{
                  width: "16px",
                  height: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: colors.textGray
                }}
              >
                <HelpOutlineIcon sx={{ fontSize: "16px" }} />
              </Box>
            </Box>
            <Box
              sx={{
                fontSize: "16px",
                color: colors.textGray,
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              <Box component="span" sx={{ fontSize: "14px" }}>
                +
              </Box>
              <Box component="span">${formatAmount(yesterdayRevenue)}</Box>
            </Box>
          </Box>
        </Box>
      </Box>
      {/* 功能入口 */}
      <Box
        sx={{
          bgcolor: "#fff",
          minHeight: "67vh"
        }}
      >
        <Box sx={{ px: "26px", mb: "0px" }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: "16px",
            }}
          >
            {featureEntries.map((feature) => (
              <Box
                key={feature.id}
                onClick={() => {
                  if (!feature.enabled || !feature.path) return;

                  // 外部链接直接打开
                  if (feature.isExternal) {
                    window.open(feature.path, "_blank");
                    return;
                  }

                  // 付款按钮先跳转到扫描页面，再跳转到付款页面
                  if (feature.id === "payment") {
                    navigate(`/scan?to=${encodeURIComponent(feature.path)}`);
                  } else {
                    navigate(feature.path);
                  }
                }}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  px: "10px",
                  gap: "10px",
                  cursor: feature.enabled ? "pointer" : "default",
                  opacity: feature.enabled ? 1 : 0.6
                }}
              >
                <Box
                  sx={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "5px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <img src={feature.icon} alt={feature.iconAlt} />
                </Box>
                <Box
                  component="span"
                  sx={{
                    fontSize: "14px",
                    color: colors.textGray
                  }}
                >
                  {feature.title}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* 账户分布 */}
        <Box sx={{ px: "18px", mb: "16px" }}>
          <Box
            component="h3"
            sx={{
              fontSize: "16px",
              fontWeight: "bold",
              color: colors.textDark,
              mb: "16px"
            }}
          >
            账户分布
          </Box>

          {/* 账户详情卡片 */}
          <Box
            sx={{
              display: "flex",
              gap: "15px",
              overflowX: "auto",
              pb: "8px",
              "&::-webkit-scrollbar": {
                display: "none"
              },
              scrollbarWidth: "none"
            }}
          >
            {accountCards.map((account, index) => (
              <Box
                key={account.id}
                onClick={() => {
                  if (account.path) {
                    navigate(account.path);
                  }
                }}
                sx={{
                  minWidth: "100px",
                  height: "63px",
                  borderRadius: "6px",
                  bgcolor:
                    index % 2 == 0
                      ? colors.accountCardOneBg
                      : colors.accountCardTwoBg,
                  p: "10px",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  overflow: "hidden",
                  gap: "5px",
                  cursor: account.path ? "pointer" : "default"
                }}
              >
                <Box
                  component="span"
                  sx={{
                    fontSize: "14px",
                    color: colors.textDark,
                    display: "block"
                  }}
                >
                  {account.title}
                </Box>
                <Box
                  sx={{
                    fontSize: "12px",
                    color: colors.textGray,
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    position: "relative",
                    zIndex: 3
                  }}
                >
                  {account.id !== "power-account" && account.id !== "pledged" && <Box component="span">$</Box>}
                  <Box component="span">{formatAmount(account.amount)}</Box>
                </Box>
                {/* 右下角悬浮图片元素 */}
                <Box
                  sx={{
                    position: "absolute",
                    right: "4px",
                    bottom: "4px",
                    width: "25px",
                    height: "25px",
                    zIndex: 1
                  }}
                >
                  <img
                    src={account.icon}
                    alt={account.iconAlt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain"
                    }}
                  />
                </Box>
                {/* 右上角悬浮图片元素 */}
                <Box
                  sx={{
                    position: "absolute",
                    right: "0px",
                    top: "0px",
                    width: "30px",
                    height: "21px",
                    zIndex: 1
                  }}
                >
                  <img
                    src={index % 2 == 0 ? blueRightArrow : purpleRightArrow}
                    alt={account.iconAlt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain"
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* 精选店铺 */}
        <Box sx={{ px: "18px", mb: "16px" }}>
          <Box
            component="h3"
            sx={{
              fontSize: "16px",
              fontWeight: "bold",
              color: colors.textDark,
              mb: "16px"
            }}
          >
            线下服务
          </Box>
          <Box
            sx={{
              p: "12px",
              pb:"0px",
              mb: "16px",
              backgroundImage: `url(${shopBg})`,
              backgroundSize: "cover",
              backgroundPosition: "center 0px",
              backgroundRepeat: "no-repeat",
              borderRadius: "14px"
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <img src={shopTitle} alt="" style={{top: "-6px",position: "relative"}}/>
              <Box
                onClick={() => navigate("/shop")}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                  top: "-12px",
                  zIndex: 1,
                  "&:active": {
                    opacity: 0.8
                  }
                }}
              >
                <Box
                  component="span"
                  sx={{
                    fontSize: "14px",
                    color: colors.textGray
                  }}
                >
                  查看更多
                </Box>
                <svg width="3" height="6" viewBox="0 0 3 6" fill="none">
                  <path
                    d="M0 0L3 3L0 6"
                    stroke={colors.textGray}
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Box>
            </Box>

            <Box
              sx={{
                px: "12px",
                py:"14px"
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: "10px",
                  overflowX: "auto",
                  "&::-webkit-scrollbar": {
                    display: "none"
                  },
                  scrollbarWidth: "none"
                }}
              >
                {/* 店铺卡片 */}
                {featuredShops.map((shop) => (
                  <Box
                    key={shop.id}
                    onClick={() => navigate(`/shop/${shop.id}`)}
                    sx={{
                      minWidth: "94px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      "&:active": {
                        opacity: 0.8
                      }
                    }}
                  >
                    <img
                      src={shop.image}
                      alt={shop.name}
                      style={{
                        width: "90px",
                        height: "90px",
                        borderRadius: "13px",
                        border: `2px solid ${colors.white}`
                      }}
                    />
                    <Box
                      component="span"
                      sx={{
                        fontSize: "14px",
                        color: colors.textDark,
                        textAlign: "center",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "100%"
                      }}
                    >
                      {shop.name.length > 6 ? `${shop.name.slice(0, 6)}…` : shop.name}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* 热门群组 */}
        <Box sx={{ px: "18px", mb: "16px" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: "12px"
            }}
          >
            <Box
              component="h3"
              sx={{
                fontSize: "16px",
                fontWeight: "bold",
                color: colors.textDark
              }}
            >
              热门群组
            </Box>
            <Box
              onClick={() => navigate("/club")}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:active": {
                  opacity: 0.8
                }
              }}
            >
              <Box
                component="span"
                sx={{
                  fontSize: "14px",
                  color: colors.textGray
                }}
              >
                更多
              </Box>
              <svg width="3" height="6" viewBox="0 0 3 6" fill="none">
                <path
                  d="M0 0L3 3L0 6"
                  stroke={colors.textGray}
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
          </Box>

          {/* 群组列表 */}
          {hotGroups.map((group) => (
            <Box
              key={group.id}
              // onClick={() => navigate(`/club/${group.id}`)}
              onClick={() => {}}
              sx={{
                bgcolor: colors.white,
                borderRadius: "12px",
                p: "12px",
                mb: "12px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:active": {
                  opacity: 0.8
                }
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {/* 群组头像 */}
                <Box
                  sx={{
                    width: "50px",
                    height: "50px",
                    borderRadius: "25px",
                    bgcolor: colors.gray,
                    flexShrink: 0,
                    position: "relative",
                    overflow: "hidden",
                    backgroundImage: `url(${group.avatar})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center"
                  }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: colors.textDark,
                      mb: "4px"
                    }}
                  >
                    {group.name}
                  </Box>
                  <Box
                    sx={{
                      fontSize: "10px",
                      color: colors.textSecondary
                    }}
                  >
                    {group.description}
                  </Box>
                  {/* 人数 */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Box
                      component="span"
                      sx={{
                        fontSize: "10px",
                        color: colors.black
                      }}
                    >
                      {group.members}
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        fontSize: "14px",
                        color: colors.textSecondary
                      }}
                    >
                      人在线
                    </Box>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: "8px"
                  }}
                >
                  {/* 收益 */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M7 0L8.5 5H13L9.5 8L11 13L7 10L3 13L4.5 8L1 5H5.5L7 0Z"
                        fill={colors.orange}
                      />
                    </svg>
                    <Box
                      component="span"
                      sx={{
                        fontSize: "12px",
                        color: colors.orange,
                        fontWeight: "500"
                      }}
                    >
                      {group.heat.toLocaleString()}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 昨日收益弹窗 */}
      {showProfitModal && (
        <Box
          onClick={() => setShowProfitModal(false)}
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "rgba(68, 69, 70, 0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: "20px"
          }}
        >
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{
              width: "80vw",
              maxWidth: "344px",
              borderRadius: "12px",
              bgcolor: colors.white,
              border: "1px solid transparent",
              p: "15px 12px",
              position: "relative"
            }}
          >
            {/* 标题 */}
            <Box
              sx={{
                fontSize: "16px",
                color: "#1C1E23",
                opacity: 0.4,
                mb: "17px",
                textAlign: "center",
                pt: "10px"
              }}
            >
              昨日收益数据来源于账户昨日所有收益
            </Box>

            {/* 说明文字 */}
            <Box
              sx={{
                fontSize: "16px",
                color: "#1C1E23",
                mb: "25px",
                textAlign: "center"
              }}
            >
              积分收益+团队收益+身份收益
            </Box>

            {/* 分割线 */}
            <Box
              sx={{
                height: "1px",
                bgcolor: "#E5E5E5",
                mb: "15px",
                mx: "auto"
              }}
            />

            {/* 了解更多按钮 */}
            <Box
              onClick={() => setShowProfitModal(false)}
              sx={{
                fontSize: "16px",
                color: "#0D2A50",
                textAlign: "center",
                cursor: "pointer",
                fontWeight: 500
              }}
            >
              了解更多
            </Box>
          </Box>
        </Box>
      )}

      {/* 领取浮窗 */}
      {/* {isConnected && hasClaimableRewards && (
        <ClaimFloatButton
          onClick={() => setShowClaimModal(true)}
          claimableAmount={totalClaimableUsdt}
        />
      )} */}

      {/* 领取弹窗 */}
      <ClaimModal
        open={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        onClaimSuccess={handleClaimSuccess}
      />
    </Box>
  );
};

export default HomePage;
