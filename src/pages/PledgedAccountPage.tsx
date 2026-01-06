import { useState, useEffect, useMemo } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { colors } from "../theme/colors";
import { formatAmountWithUnit as formatAmountUtil } from "../utils/format";
import { useStaking, STAKING_TYPES, type Position } from "@/hooks/web3";
import { formatEther } from "viem";
import bigNode from "@/assets/images/identity/bigNode.svg";
import mediumNode from "@/assets/images/identity/middleNode.png";
import smallNode from "@/assets/images/identity/smallNode.svg";
import serviceIcon from "@/assets/images/identity/serviceIcon.svg";
import clubIcon from "@/assets/images/identity/clubIcon.svg";
import merchantIcon from "@/assets/images/identity/merchantIcon.svg";
import showEye from "@/assets/images/home/showEye.svg";
import closeEye from "@/assets/images/home/closeEye.svg";
import pledgedAccountIcon from "@/assets/images/profile/pledgedAccountIcon.svg";
import accountBG from "@/assets/images/accountBG.svg?url";
import gbcIcon from "@/assets/images/gbc-icon.png";
import detailsIcon from "@/assets/images/details-icon.png";
import { useGbcPrice } from "@/hooks/useGbcPrice";
import { useWaitForTransactionReceipt } from 'wagmi'

// 质押状态类型
type PledgeStatus = "active" | "expired";

// 质押类型
type PledgeType =
  | "large-node" // 首席耕耘者质押
  | "medium-node" // 核心耕耘者质押
  | "creator" // 创客质押
  | "service-provider" // 服务商质押
  | "club" // 俱乐部质押
  | "merchant"; // 商户质押

// 字段显示配置
interface FieldConfig {
  key: string; // 字段键名
  label: string; // 字段标签
  value: string | undefined; // 字段值
  show: boolean; // 是否显示
  format?: "amount" | "datetime" | "text"; // 格式化类型
  currency?: string; // 货币单位（用于金额类型）
}

// 质押信息接口
interface PledgeInfo {
  id: string;
  type: PledgeType;
  typeName: string; // 显示名称
  status: PledgeStatus;
  stakedAmount: string; // 质押金额
  remainingAmount: string; // 剩余释放量
  remainingAmountBefore:string|bigint; // 剩余释放量（原始值）
  claimableAmount: string; // 可领取金额（格式化后的字符串）
  claimableAmountBigInt: bigint; // 可领取金额（原始 bigint 值，用于判断）
  startTime: string; // 开始时间
  endTime: string; // 结束时间
  releaseRule: string; // 释放规则
  equivalentAmount?: string; // 约等于USDT金额
  positionIndex: number; // 仓位索引，用于领取
  allAmount: string; // 资产总价值
}

// 根据 typeId 获取质押类型信息
const getPledgeTypeInfo = (
  typeId: number
): { type: PledgeType; typeName: string } => {
  switch (typeId) {
    case STAKING_TYPES.LARGE_NODE:
      return { type: "large-node", typeName: "首席耕耘者质押" };
    case STAKING_TYPES.MEDIUM_NODE:
      return { type: "medium-node", typeName: "核心耕耘者质押" };
    case STAKING_TYPES.SMALL_NODE:
      return { type: "creator", typeName: "高级耕耘者质押" };
    case STAKING_TYPES.SERVICE_PROVIDER:
      return { type: "service-provider", typeName: "服务商质押" };
    case STAKING_TYPES.CLUB:
      return { type: "club", typeName: "俱乐部质押" };
    case STAKING_TYPES.CREATOR:
      return { type: "creator", typeName: "创客质押" };
    case STAKING_TYPES.MERCHANT:
      return { type: "merchant", typeName: "商户质押" };
    default:
      return { type: "creator", typeName: "未知质押" };
  }
};

// 格式化时间戳为日期时间字符串
const formatTimestamp = (timestamp: bigint): string => {
  const date = new Date(Number(timestamp) * 1000);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// 将 Position 转换为 PledgeInfo
export const convertPositionToPledgeInfo = (
  position: Position,
  index: number,
  claimableAmount: bigint,
  convertGbcToUsdt: (gbcAmount: string) => string
): PledgeInfo => {
  const { type, typeName } = getPledgeTypeInfo(position.typeId);
  const now = BigInt(Math.floor(Date.now() / 1000));
  const status: PledgeStatus = now < position.endAt ? "active" : "expired";

  // 质押金额（GBC，18位精度）- 使用 formatEther 处理18位小数
  const stakedAmount = formatAmountUtil(formatEther(position.amount));

  // 可领取金额格式化
  const claimableAmountFormatted = formatAmountUtil(formatEther(claimableAmount));

  // 剩余释放量 = 总数 - 可领取 - 已领取（都是 bigint，18位精度）
  // 确保结果不为负数
  const remainingAmount =
    position.amount > position.claimed + claimableAmount
      ? position.amount - position.claimed - claimableAmount
      : 0n;

  const allAmount = remainingAmount + claimableAmount;

  const remainingAmountFormatted = formatEther(remainingAmount);
  const remainingAmountBefore = remainingAmount;

  // 开始时间和结束时间
  const startTime = formatTimestamp(position.startAt);
  const endTime = formatTimestamp(position.endAt);

  // 释放规则：根据 rateBpsPerDay 计算（基点/天，1基点=0.01%）
  const ratePercent = Number(position.rateBpsPerDay) / 100;
  const releaseRule = `每日线性解锁 ${ratePercent.toFixed(1)}%`;
  console.log("allAmount", allAmount);
  console.log("formatEther(allAmount)", formatEther(allAmount));
  console.log("convertGbcToUsdt", convertGbcToUsdt(formatEther(allAmount)));

  //todo
  return {
    id: index.toString(),
    type,
    typeName,
    status,
    stakedAmount,
    remainingAmount: remainingAmountFormatted,
    remainingAmountBefore: remainingAmountBefore,
    claimableAmount: claimableAmountFormatted,
    claimableAmountBigInt: claimableAmount,
    startTime,
    endTime,
    releaseRule,
    positionIndex: index,
    allAmount: convertGbcToUsdt(formatEther(allAmount))//目前是gbc 需要转usdt
  };
};

// 质押卡片组件
interface PledgeCardProps {
  pledge: PledgeInfo;
  onClaim: (index: number) => Promise<void>;
  isClaiming: boolean;
}

const PledgeCard = ({ pledge, onClaim, isClaiming }: PledgeCardProps) => {
  // 格式化时间：将 "2025-1-4 23:23:45" 拆分为日期和时间
  const formatDateTime = (dateTime: string) => {
    const [date, time] = dateTime.split(" ");
    return { date, time };
  };

  // 根据质押类型获取图标
  const getIcon = (type: PledgeType) => {
    // 根据类型映射到对应的图标文件
    const iconMap: Record<PledgeType, string> = {
      "large-node": bigNode,
      "medium-node": mediumNode,
      creator: smallNode, // 创客使用高级耕耘者图标
      "service-provider": serviceIcon,
      club: clubIcon,
      merchant: merchantIcon
    };

    const iconSrc = iconMap[type];

    return (
      <Box
        sx={{
          width: "36px",
          height: "36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0
        }}
      >
        <img src={iconSrc} alt={pledge.typeName} width="36px" height="36px" />
      </Box>
    );
  };

  // 生成字段配置数组（数据驱动）
  const getFieldConfigs = (): FieldConfig[] => {
    const startDateTime = formatDateTime(pledge.startTime);
    const endDateTime = formatDateTime(pledge.endTime);

    return [
      {
        key: "stakedAmount",
        label: "质押数量",
        value: pledge.stakedAmount,
        show: true,
        format: "amount",
        currency: "GBC"
      },
      {
        key: "remainingAmount",
        label: "剩余数量",
        value: pledge.remainingAmount,
        show: true,
        format: "amount",
        currency: "GBC"
      },
      {
        key: "claimableAmount",
        label: "可领取数量",
        value: pledge.claimableAmount,
        show: true,
        format: "amount",
        currency: "GBC"
      },
      {
        key: "startTime",
        label: "开始时间",
        value: `${startDateTime.date} ${startDateTime.time}`,
        show: true,
        format: "datetime"
      },
      {
        key: "endTime",
        label: "结束时间",
        value: `${endDateTime.date} ${endDateTime.time}`,
        show: true,
        format: "datetime"
      },
      {
        key: "releaseRule",
        label: "释放规则",
        value: pledge.releaseRule,
        show: true,
        format: "text"
      }
    ];
  };

  // 渲染字段值
  const renderFieldValue = (field: FieldConfig) => {
    if (!field.value) return null;

    switch (field.format) {
      case "amount":
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "500",
                fontFamily: "DIN, sans-serif",
                color: colors.textGray
              }}
            >
              {field.value}
            </Typography>
            {field.currency && (
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: colors.textGray
                }}
              >
                {field.currency}
              </Typography>
            )}
          </Box>
        );

      case "datetime": {
        const [date, time] = field.value.split(" ");
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: "#3D3D3D"
              }}
            >
              {date}
            </Typography>
            <Typography
              sx={{
                fontSize: "14px",
                color: "#3D3D3D"
              }}
            >
              {time}
            </Typography>
          </Box>
        );
      }

      case "text":
        return (
          <Typography
            sx={{
              fontSize: "14px",
              color: "#3D3D3D",
              textAlign: "right",
              maxWidth: "182px"
            }}
          >
            {field.value}
          </Typography>
        );

      default:
        return (
          <Typography
            sx={{
              fontSize: "14px",
              color: "#3D3D3D"
            }}
          >
            {field.value}
          </Typography>
        );
    }
  };

  return (
    <Box
      sx={{
        borderRadius: "10px",
        border: "1px solid #D1E9FF",
        overflow: "hidden"
      }}
    >
      {/* 卡片头部 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: "15px",
          py: "22px",
          position: "relative"
        }}
      >
        {/* 左侧图标和标题 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "15px"
          }}
        >
          {getIcon(pledge.type)}
          <Typography
            sx={{
              fontSize: "15px",
              fontWeight: "600",
              color: "#3D3D3D"
            }}
          >
            {pledge.typeName}
          </Typography>
        </Box>

        {/* 状态标签 */}
        <Box
          sx={{
            px: "16px",
            py: "4px",
            borderRadius: "5px",
            bgcolor:
              pledge.status === "active"
                ? "rgba(235, 242, 252, 0.9216)"
                : "#5FE7F6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: "600",
              color: pledge.status === "active" ? "#3F75FF" : "#005C66"
            }}
          >
            {pledge.status === "active" ? "生效中" : "已失效"}
          </Typography>
        </Box>
      </Box>

      {/* 分隔线 */}
      <Box
        sx={{
          height: "1px",
          bgcolor: "#EEEEEE",
          mx: "15px"
        }}
      />

      {/* 卡片内容 - 数据驱动渲染 */}
      <Box
        sx={{
          px: "15px",
          py: "15px",
          display: "flex",
          flexDirection: "column",
          gap: "15px"
        }}
      >
        {getFieldConfigs()
          .filter((field) => field.show)
          .map((field) => (
            <Box
              key={field.key}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  color: "#999999"
                }}
              >
                {field.label}
              </Typography>
              {renderFieldValue(field)}
            </Box>
          ))}
      </Box>

      {/* 领取按钮 */}
      <Box
        sx={{
          px: "15px",
          pb: "15px",
          display: "flex",
          justifyContent: "center"
        }}
      >
        <Box
          onClick={async () => {
            if (pledge.claimableAmountBigInt > 0n && !isClaiming) {
              await onClaim(pledge.positionIndex);
            }
          }}
          sx={{
            width: "274px",
            height: "48px",
            borderRadius: "32px",
            bgcolor: "#5FE7F6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: pledge.claimableAmountBigInt > 0n && !isClaiming ? "pointer" : "not-allowed",
            opacity: pledge.claimableAmountBigInt > 0n && !isClaiming ? 1 : 0.5,
            transition: "opacity 0.2s",
            pointerEvents: pledge.claimableAmountBigInt > 0n && !isClaiming ? "auto" : "none"
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: "#005C66"
            }}
          >
            {isClaiming ? "领取中..." : "领取"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const PledgedAccountPage = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { getPositions, getClaimableOfByIndex, claimPosition,hash,isPending } = useStaking();
  const [isAssetExpanded, setIsAssetExpanded] = useState(false);
  const [isShow, setIsShow] = useState(true);
  const [pledgeData, setPledgeData] = useState<PledgeInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalAssetValue, setTotalAssetValue] = useState<string|number>("0");
  const [totalAssetValueUSDT, setTotalAssetValueUSDT] = useState<string|number>("0");
  const [claimingIndex, setClaimingIndex] = useState<number | null>(null);
  const { convertGbcToUsdt } = useGbcPrice();
  const {
    isSuccess: isConfirmed,
  } = useWaitForTransactionReceipt({
    hash,
  })
  useEffect(() => {
    if (isConfirmed) {
      updateData()
      alert("领取成功");
    }
  }, [isConfirmed]);
  // 获取质押数据和总资产
  useEffect(() => {
    const fetchPledgeData = async () => {
      if (!isConnected || !address) {
        setPledgeData([]);
        setTotalAssetValue("0");
        setTotalAssetValueUSDT("0");
        return;
      }

      try {
        setIsLoading(true);
        await updateData()
        
        // 计算总资产价值：使用 convertedData 对应的 positions 数据总和
        // initialValueUSDE8 是每个质押的初始 USDT 价值，精度为 1e8
        // const totalValueUSDE8 = positions.reduce(
        //   (sum, position) => sum + position.initialValueUSDE8,
        //   0n
        // );
        // const totalValue =
        //   totalValueUSDE8 > 0n ? Number(formatEther(totalValueUSDE8)) : 0;
        //上面算的不对,
        // setTotalAssetValue(convertedData.reduce((sum, pledge) => sum + Number(pledge.allAmount), 0));
        
      } catch (error) {
        console.error("获取质押数据失败:", error);
        setPledgeData([]);
        setTotalAssetValue("0");
        setTotalAssetValueUSDT("0");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPledgeData();
  }, [isConnected, address, getPositions, getClaimableOfByIndex, convertGbcToUsdt]);
  const updateData = async() => { 
    // 领取成功后刷新数据
    const positions = await getPositions(0n, 100, address);
    const convertedData = await Promise.all(
      positions.map(async (position, idx) => {
        const claimableAmount = await getClaimableOfByIndex(BigInt(idx), address);
        return convertPositionToPledgeInfo(position, idx, claimableAmount, convertGbcToUsdt);
      })
    );
    setPledgeData(convertedData);
    
    positions.length > 0 ? setTotalAssetValue(convertedData.reduce((sum, pledge) => sum + Number(pledge.remainingAmount), 0)) : setTotalAssetValue("0");
    positions.length > 0 ? setTotalAssetValueUSDT(convertedData.reduce((sum, pledge) => sum + Number(pledge.remainingAmountBefore), 0)) : setTotalAssetValueUSDT("0");
  }
  // 领取指定仓位的质押
  const handleClaim = async (index: number) => {
    if (!address || claimingIndex !== null) return;

    try {
      setClaimingIndex(index);
      await claimPosition(BigInt(index));
      //更新数据
      await updateData()
    } catch (error) {
      console.error("领取失败:", error);
    } finally {
      setClaimingIndex(null);
    }
  };

  // 格式化金额（支持隐藏功能）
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
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill="#1D1605"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "17px",
            fontWeight: "500",
            color: "#1D1605",
            textAlign: "center"
          }}
        >
          质押账户
        </Typography>

        {/* 右侧菜单按钮 */}
        <Box
          onClick={() => navigate("/pledge-account/detail")}
          sx={{
            cursor: "pointer",
            width: "17px",
            height: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Box />
        </Box>
      </Box>
      {/* 资产总价值卡片 */}
      {/* <Box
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
          <img src={pledgedAccountIcon} />
        </Box>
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
            资产总价值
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
          <Box component="span">{formatAmount(totalAssetValue.toFixed(2))}</Box>
        </Box>
      </Box> */}

      {/* 资产卡片 */}
      <Box
        sx={{
          mt: "10px",
          mb: "15px",
          bgcolor: colors.white,
          borderRadius: "16px",
          overflow: "hidden",
          position: "relative",
          top: "-8px"
        }}
      >
        {/* 资产标题栏 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: "15px",
            py: "15px"
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark
            }}
          >
            质押数量
          </Typography>
        </Box>

        {/* 资产内容（展开时显示） */}
        <Box
          sx={{
            px: "15px",
            py: "20px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderBottom: "1px solid #EEEEEE",
            mb: "15px"
          }}
        >
          <Box sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width:"100%",
            gap: "12px"
          }}>

            {/* GBC图标 */}
            <Box
              sx={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                bgcolor: "#F97B19",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}
            >
              <img src={gbcIcon} alt="GBC" />
            </Box>

            {/* GBC信息 */}
            <Box sx={{ flex: 1 }}>
              <Typography
                sx={{
                  fontSize: "17px",
                  fontWeight: "500",
                  color: "#1D1605",
                }}
              >
                GBC
              </Typography>
            </Box>
          </Box>
          <Box sx={{display:"flex",flexDirection:"column",alignItems:"flex-end",pt:"12px"}}>
            <Box>{totalAssetValue}</Box>
            <Box sx={{ color: colors.textSecondary }}>{`≈${convertGbcToUsdt(formatEther(BigInt(totalAssetValueUSDT)))}$`}</Box>
          </Box>
        </Box>
        {/* 质押详情标题 */}
        <Box
          sx={{
            px: "15px",
            mb: "15px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark
            }}
          >
            质押详情
          </Typography>
          <Box
            onClick={() => setIsAssetExpanded(!isAssetExpanded)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              cursor: "pointer"
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                color: colors.textGray
              }}
            >
              {isAssetExpanded ? "收起" : "展开"}
            </Typography>
            <svg
              width="3"
              height="6"
              viewBox="0 0 3 6"
              fill="none"
              style={{
                transform: isAssetExpanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.3s"
              }}
            >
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

        {/* 质押卡片列表 */}
        {isAssetExpanded && (
          <Box
            sx={{
              px: "15px",
              display: "flex",
              flexDirection: "column",
              gap: "15px",
              pb: "15px"
            }}
          >
            {isLoading ? (
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textGray,
                  textAlign: "center",
                  py: "20px"
                }}
              >
                加载中...
              </Typography>
            ) : pledgeData.length === 0 ? (
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textGray,
                  textAlign: "center",
                  py: "20px"
                }}
              >
                暂无质押数据
              </Typography>
            ) : (
              pledgeData.map((pledge) => (
                <PledgeCard
                  key={pledge.id}
                  pledge={pledge}
                  onClaim={handleClaim}
                  isClaiming={claimingIndex === pledge.positionIndex}
                />
              ))
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default PledgedAccountPage;
