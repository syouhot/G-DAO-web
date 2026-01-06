import { useState, useEffect, useMemo } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { colors } from "../theme/colors";
import { formatAmountWithUnit } from "../utils/format";
import { userApiService, type RewardRecordItem } from "@/service/userApi";
import { useRewardClaim } from "@/hooks/web3";
import { useGbcPrice } from "@/hooks/useGbcPrice";
import { useStaking, STAKING_TYPES, type Position } from "@/hooks/web3";
import accountBG from "@/assets/images/accountBG.svg?url";
import rewardAccountIcon from "@/assets/images/home/rewardAccount.svg";
import showEye from "@/assets/images/home/showEye.svg";
import closeEye from "@/assets/images/home/closeEye.svg";
import usdtIcon from "@/assets/images/usdt-icon.png";
import gbcIcon from "@/assets/images/gbc-icon.png";
import detailsIcon from "@/assets/images/details-icon.png";
import tabLine from "@/assets/images/tabLine.svg";
import lockIcon from "@/assets/images/locked.svg";
import { contractErrorToMessage } from "@/utils/apiErrorHandler";
import { useGetRule } from "@/hooks";
// 标签类型
type TabType = "power" | "promotion" | "identity";

// 标签配置
interface TabConfig {
  id: TabType;
  label: string;
}

interface ClubItem {
  id: string,
  amountKey: RewardsSummaryKeys,
  amount: string,
  icon: string,
  rewardType: string,
  isClaimable?: boolean,
  isIdentityActive?: boolean,
  isLocked?: boolean,
  onClick?: () => void; // 自定义点击处理
}

const tabs: TabConfig[] = [
  { id: "power", label: "积分奖励" },
  { id: "promotion", label: "推广奖励" },
  { id: "identity", label: "身份奖励" }
];

// 奖励汇总数据类型
type RewardsSummaryKeys =
  | "rebateDirectTotal"
  | "rebateTotal"
  | "gbcFeeTotal"
  | "globalDividendTotal"
  | "binaryPointTotal"
  | "nodeBigTotal"
  | "nodeMidTotal"
  | "nodeSmallTotal"
  | "nodeTotal"
  | "clubTotal"
  | "creatorTotal"
  | "serviceTotal"
  | "userReleaseTotal"
  | "merchantReleaseTotal"
  | "merchantAuditTotal"
  | "merchantRecommendTotal"
  | "merchantAuditClubTotal"
  | "rebate";



// 奖励卡片配置
interface RewardCardConfig {
  id: string;
  title: string;
  amountKey: RewardsSummaryKeys;
  icon: string;
  iconAlt: string;
  rewardType?: string; // 用于解锁跳转
  onClick?: () => void; // 自定义点击处理
}
// 奖励卡片配置(目前只有俱乐部适用)
interface RewardCardItemConfig {
  id: string;
  title: string;
  amountKey: RewardsSummaryKeys;
  icon: string;
  iconAlt: string;
  rewardType?: string; // 用于解锁跳转
  items?: ClubItem[];
  onClick?: () => void; // 自定义点击处理
}

// 获取奖励卡片配置
const getRewardCards = (): Record<TabType, RewardCardConfig[] | RewardCardItemConfig[]> => ({
  power: [
    {
      id: "rebateDirect",
      title: "贡献积分奖励",
      amountKey: "userReleaseTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    },
    {
      id: "merchantReleaseTotal",
      title: "易物积分奖励",
      amountKey: "merchantReleaseTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    },
    {
      id: "gbcFee",
      title: "手续费奖励",
      amountKey: "gbcFeeTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    }
  ],
  promotion: [
    {
      id: "rebateTotal",
      title: "加速分红奖",
      amountKey: "rebateTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    },
    {
      id: "globalDividend",
      title: "股东分红",
      amountKey: "globalDividendTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    },
    {
      id: "rebateTotalPromotion",
      title: "领导奖",
      amountKey: "serviceTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    },
    {
      id: "binaryPoint",
      title: "帮扶红利",
      amountKey: "binaryPointTotal",
      icon: gbcIcon,
      iconAlt: "GBC"
    }
  ],
  identity: [
    {
      id: "nodeBigTotal",
      title: "首席耕耘者奖励",
      amountKey: "nodeBigTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "node"
    },
    {
      id: "nodeMidTotal",
      title: "核心耕耘者奖励",
      amountKey: "nodeMidTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "node"
    },
    {
      id: "nodeSmallTotal",
      title: "高级耕耘者奖励",
      amountKey: "nodeSmallTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "node"
    },
    {
      id: "clubTotal",
      title: "俱乐部奖励",
      amountKey: "clubTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "club",
      items: [
        {
          id: "merchantAuditClubTotal",
          amountKey: "merchantAuditClubTotal",
          icon: usdtIcon,
          iconAlt: "USDT",
          rewardType: "club",
        },
        {
          id: "merchantAuditTotal",
          amountKey: "merchantAuditTotal",
          icon: usdtIcon,
          iconAlt: "USDT",
          rewardType: "club",
        },
        {
          id: "merchantRecommendTotal",
          amountKey: "merchantRecommendTotal",
          icon: usdtIcon,
          iconAlt: "USDT",
          rewardType: "club",
        },
      ]
    },
    {
      id: "creatorTotal",
      title: "创客奖励",
      amountKey: "creatorTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "creator",
    },
    {
      id: "serviceTotal",
      title: "服务商奖励",
      amountKey: "serviceTotal",
      icon: usdtIcon,
      iconAlt: "USDT",
      rewardType: "service"
    }
  ]
});

const RewardAccountPage = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { claimReward, isClaiming } = useRewardClaim();
  const { convertGbcToUsdt } = useGbcPrice();
  const { getPositions } = useStaking();
  const [activeTab, setActiveTab] = useState<TabType>("power");
  const [isAmountVisible, setIsAmountVisible] = useState(true);
  // 保存原始奖励记录数据，用于获取 claim_type
  const [rewardRecords, setRewardRecords] = useState<RewardRecordItem[]>([]);
  // 保存质押仓位数据，用于判断身份奖励的解锁状态
  const [positions, setPositions] = useState<Position[]>([]);
  const {getRule } = useGetRule()
  const [rewardsSummary, setRewardsSummary] = useState<{
    claimableToken: string;
    claimableUsdt: string;
    // 积分奖励
    rebateDirectTotal: string; // 加速分红奖励
    rebateTotal: string; // 易物积分奖励/领导奖
    gbcFeeTotal: string; // 手续费奖励
    // 推广奖励
    globalDividendTotal: string; // 股东分红
    binaryPointTotal: string; // 帮扶红利
    // 身份奖励
    nodeBigTotal: string; // 首席耕耘者奖励
    nodeMidTotal: string; // 核心耕耘者奖励
    nodeSmallTotal: string; // 高级耕耘者奖励
    nodeTotal: string; // 耕耘者奖励总和
    clubTotal: string; // 俱乐部奖励
    creatorTotal: string; // 创客奖励
    serviceTotal: string; // 服务商奖励
    userReleaseTotal: string; //贡献积分奖励
    merchantReleaseTotal: string; //易物积分奖励
    merchantAuditTotal: string; //审核商户的奖励
    merchantRecommendTotal: string; //推荐商户的奖励
    merchantAuditClubTotal: string; //审核俱乐部商户的奖励
    rebate: string; // 加速分红奖励
  }>({
    claimableToken: "0.00",
    claimableUsdt: "0.00",
    rebateDirectTotal: "0.00",
    rebateTotal: "0.00",
    gbcFeeTotal: "0.00",
    globalDividendTotal: "0.00",
    binaryPointTotal: "0.00",
    nodeBigTotal: "0.00",
    nodeMidTotal: "0.00",
    nodeSmallTotal: "0.00",
    nodeTotal: "0.00",
    clubTotal: "0.00",
    creatorTotal: "0.00",
    serviceTotal: "0.00",
    userReleaseTotal: "0.00",
    merchantReleaseTotal: "0.00",
    merchantAuditTotal: "0.00",
    merchantRecommendTotal: "0.00",
    merchantAuditClubTotal: "0.00",
    rebate: "0.00",
  });

  // 存储账户摘要数据（用于计算总资产，参考 HomePage）
  const [accountsSummary, setAccountsSummary] = useState<{
    claimableToken: number;
    claimableUsdt: number;
  }>({
    claimableToken: 0,
    claimableUsdt: 0
  });

  // 从奖励记录列表计算汇总数据
  const calculateRewardsSummary = (records: RewardRecordItem[]): {
    claimableToken: string;
    claimableUsdt: string;
    rebateDirectTotal: string;
    rebateTotal: string;
    gbcFeeTotal: string;
    globalDividendTotal: string;
    binaryPointTotal: string;
    nodeBigTotal: string;
    nodeMidTotal: string;
    nodeSmallTotal: string;
    nodeTotal: string;
    clubTotal: string;
    creatorTotal: string;
    serviceTotal: string;
    userReleaseTotal: string;
    merchantReleaseTotal: string;
    merchantAuditTotal: string;
    merchantRecommendTotal: string;
    merchantAuditClubTotal: string;
    rebate: string;
  } => {
    // 初始化汇总对象
    const summary = {
      claimableToken: 0,
      claimableUsdt: 0,
      rebateDirectTotal: 0,
      rebateTotal: 0,
      gbcFeeTotal: 0,
      globalDividendTotal: 0,
      binaryPointTotal: 0,
      nodeBigTotal: 0,
      nodeMidTotal: 0,
      nodeSmallTotal: 0,
      nodeTotal: 0,
      clubTotal: 0,
      creatorTotal: 0,
      serviceTotal: 0,
      userReleaseTotal: 0,
      merchantReleaseTotal: 0,
      merchantAuditTotal: 0,
      merchantRecommendTotal: 0,
      merchantAuditClubTotal: 0,
      rebate:0,
    };

    // 遍历所有奖励记录进行汇总
    records.forEach((record) => {
      // 确保 amount 是数字类型（getRewardsListAll 已经转换过，但这里做双重保险）
      const amount =
        typeof record.amount === "number"
          ? record.amount
          : parseFloat(String(record.amount || 0)) || 0;
      const { type, claim_type } = record;

      // 根据 claim_type 汇总可领取余额
      if (claim_type === 1) {
        // USDT
        summary.claimableUsdt += amount;
      } else if (claim_type === 2) {
        // Token
        summary.claimableToken += amount;
      }

      console.log("🚀 ~ calculateRewardsSummary ~ records:", records);
      // 根据 type 汇总各类奖励
      switch (type) {
        case "rebate_direct":
          // 直推返利 -> 贡献积分奖励/加速分红奖
          summary.rebateDirectTotal += amount;
          break;
        case "rebate":
          // 间推返利 -> 易物积分奖励/领导奖/帮扶红利
          summary.rebate += amount;
          break;
        case "global_dividend":
          // 股东分红
          summary.globalDividendTotal += amount;
          break;
        case "binary_point":
          // 双轨制积分 -> 帮扶红利
          summary.binaryPointTotal += amount;
          break;
        case "platform_node_big":
          // 大节点奖励
          summary.nodeBigTotal += amount;
          break;
        case "platform_node_mid":
          // 中节点奖励
          summary.nodeMidTotal += amount;
          break;
        case "platform_node_small":
          // 小节点奖励
          summary.nodeSmallTotal += amount;
          break;
        case "platform_club":
          // 俱乐部奖励
          summary.clubTotal += amount;
          break;
        case "platform_creator":
          // 创作者奖励
          summary.creatorTotal += amount;
          break;
        case "platform_service":
          // 服务商奖励
          summary.serviceTotal += amount;
          break;
        case "user_release":
          // 用户释放 -> 贡献积分奖励
          summary.userReleaseTotal += amount;
          break;
        case "merchant_release":
          // 商户释放 -> 易物积分奖励
          summary.merchantReleaseTotal += amount;
          break;
        case "gbc_fee":
          // 手续费奖励
          summary.gbcFeeTotal += amount;
          break;
        case "merchant_audit":
          // 审核商户奖励
          summary.merchantAuditTotal += amount;
          break;
        case "merchant_recommend":
          // 推荐商户奖励
          summary.merchantRecommendTotal += amount;
          break;
        case "merchant_audit_club":
          // 俱乐部审核商户奖励
          summary.merchantAuditClubTotal += amount;
          break;
        case "rebate_total":
          // 加速分红奖励
          summary.rebateTotal += amount;
          break;
        // 其他类型暂时忽略（如 power_release_token, power_release_usdt, usdt_purchase 等）
      }
    });

    // 计算耕耘者奖励总和
    summary.nodeTotal = summary.nodeBigTotal + summary.nodeMidTotal + summary.nodeSmallTotal;

    // 转换为字符串并保留2位小数
    // 确保领导奖励（rebateTotal）接口未返回时赋值为0
    const rebateTotalValue = (summary.rebateTotal || 0);

    return {
      claimableToken: Math.floor(summary.claimableToken * 10000) / 10000 + "",
      claimableUsdt: Math.floor(summary.claimableUsdt * 10000) / 10000 + "",
      rebateDirectTotal: Math.floor(summary.rebateDirectTotal * 10000) / 10000 + "",
      rebateTotal: Math.floor(rebateTotalValue * 10000) / 10000 + "", // 领导奖励接口未返回时赋值为0
      gbcFeeTotal: Math.floor(summary.gbcFeeTotal * 10000) / 10000 + "",
      globalDividendTotal: Math.floor(summary.globalDividendTotal * 10000) / 10000 + "",
      binaryPointTotal: Math.floor(summary.binaryPointTotal * 10000) / 10000 + "",
      nodeBigTotal: Math.floor(summary.nodeBigTotal * 10000) / 10000 + "",
      nodeMidTotal: Math.floor(summary.nodeMidTotal * 10000) / 10000 + "",
      nodeSmallTotal: Math.floor(summary.nodeSmallTotal * 10000) / 10000 + "",
      nodeTotal: Math.floor(summary.nodeTotal * 10000) / 10000 + "",
      clubTotal: Math.floor(summary.clubTotal * 10000) / 10000 + "",
      creatorTotal: Math.floor(summary.creatorTotal * 10000) / 10000 + "",
      serviceTotal: Math.floor(summary.serviceTotal * 10000) / 10000 + "",
      userReleaseTotal: Math.floor(summary.userReleaseTotal * 10000) / 10000 + "",
      merchantReleaseTotal: Math.floor(summary.merchantReleaseTotal * 10000) / 10000 + "",
      merchantAuditTotal: Math.floor(summary.merchantAuditTotal * 10000) / 10000 + "",
      merchantRecommendTotal: Math.floor(summary.merchantRecommendTotal * 10000) / 10000 + "",
      merchantAuditClubTotal: Math.floor(summary.merchantAuditClubTotal * 10000) / 10000 + "",
      rebate: Math.floor(summary.rebate * 10000) / 10000 + "",
    };
  };

  // 获取质押仓位数据（用于判断身份奖励的解锁状态）
  useEffect(() => {
    const fetchPositions = async () => {
      if (!isConnected || !address) {
        setPositions([]);
        return;
      }

      try {
        const userPositions = await getPositions(0n, 100, address);
        setPositions(userPositions);
      } catch (error) {
        console.error("获取质押仓位数据失败:", error);
        setPositions([]);
      }
    };

    fetchPositions();
  }, [isConnected, address, getPositions]);

  // 获取奖励汇总数据
  const fetchRewardsSummary = async () => {
    try {
      const [listRes, summaryRes] = await Promise.all([
        userApiService.getRewardsListAll(),
        userApiService.getAccountsSummary()
      ]);

      // 处理账户摘要数据（用于计算总资产，参考 HomePage）
      if (summaryRes && summaryRes.data) {
        setAccountsSummary({
          claimableToken: parseFloat(summaryRes.data.claimable_token || "0") || 0,
          claimableUsdt: parseFloat(summaryRes.data.claimable_usdt || "0") || 0
        });
      }

      // 确保响应数据存在
      if (listRes && listRes.data && Array.isArray(listRes.data)) {

        // 保存原始奖励记录数据
        setRewardRecords(listRes.data);

        // 从列表数据计算汇总
        const calculatedSummary = calculateRewardsSummary(listRes.data);
        
        // 确保领导奖励（rebateTotal）接口未返回时赋值为0
        const safeSummary = {
          ...calculatedSummary,
          rebateTotal: calculatedSummary.rebateTotal || "0.00",
        };

        // 更新状态
        setRewardsSummary(safeSummary);
      } else {
        console.warn("奖励记录列表接口返回数据为空，使用默认值");
      }
    } catch (error) {
      console.error("获取奖励记录列表失败:", error);
      // 保持默认值，不更新状态
    }
  };

  useEffect(() => {
    // 立即获取一次数据
    fetchRewardsSummary();
    // 定期刷新（每 30 秒）
    const interval = setInterval(fetchRewardsSummary, 30000);
    return () => clearInterval(interval);
  }, []);

  // 格式化金额（使用公共方法，支持2-8位小数，带单位）
  const formatRewardAmount = (amount: string): string => {
    return formatAmountWithUnit(amount, 2, 8);
  };

  // 格式化金额（支持隐藏功能）
  const formatAmountWithHide = (amount: string) => {
    const formatted = formatRewardAmount(amount);
    if (isAmountVisible) {
      return formatted;
    }
    // 隐藏时：统一显示5个*号，不暴露数字长度
    return "*****";
  };

  // 计算总资产：参考 HomePage 的奖励账户数据求和
  // 使用 getAccountsSummary 接口返回的 claimable_usdt + (claimable_token转换为USDT价值)
  const totalAssetValue = useMemo(() => {
    const tokenValueInUsdt = parseFloat(convertGbcToUsdt(accountsSummary.claimableToken.toString()));
    const totalValue = accountsSummary.claimableUsdt + tokenValueInUsdt;

    return Math.floor(totalValue * 10000) / 10000 + "";
  }, [accountsSummary.claimableToken, accountsSummary.claimableUsdt, convertGbcToUsdt]);

  // 判断金额是否为0（未解锁状态）
  const isUnlocked = (amount: string): boolean => {
    return parseFloat(amount || "0") > 0;
  };

  // 根据质押仓位数据判断身份奖励的解锁状态（与 IdentityNodePage 保持一致）
  // 判断逻辑：position.amount > position.claimed 为解锁（生效中）
  const isIdentityUnlocked = (config: RewardCardConfig | ClubItem): boolean => {
    if (activeTab !== "identity") {
      // 非身份奖励 tab，使用奖励金额判断
      return isUnlocked(rewardsSummary[config.amountKey]);
    }

    // 身份奖励 tab，根据质押仓位数据判断
    if (!isConnected || !address || positions.length === 0) {
      return false;
    }

    // 根据奖励卡片 ID 映射到质押类型 ID
    const rewardIdToStakingType: Record<string, number> = {
      nodeBigTotal: STAKING_TYPES.LARGE_NODE, // 首席耕耘者
      nodeMidTotal: STAKING_TYPES.MEDIUM_NODE, // 核心耕耘者
      nodeSmallTotal: STAKING_TYPES.SMALL_NODE, // 高级耕耘者
      clubTotal: STAKING_TYPES.CLUB, // 俱乐部
      creatorTotal: STAKING_TYPES.CREATOR, // 创客
      serviceTotal: STAKING_TYPES.SERVICE_PROVIDER, // 服务商
      merchantRecommendTotal: STAKING_TYPES.MERCHANT_RECOMMEND, // 商户推荐奖励 8
      merchantAuditTotal: STAKING_TYPES.MERCHANT_AUDIT, // 商家审核奖励 9
      merchantAuditClubTotal: STAKING_TYPES.MERCHANT_AUDIT_CLUB, // 俱乐部审核商户奖励 10
    };

    const stakingTypeId = rewardIdToStakingType[config.id];
    if (!stakingTypeId) {
      // 如果找不到对应的质押类型，使用奖励金额判断
      return isUnlocked(rewardsSummary[config.amountKey]);
    }

    // 查找对应类型的质押仓位
    const matchingPositions = positions.filter(
      (position) => position.typeId === stakingTypeId
    );

    if (matchingPositions.length === 0) {
      // 没有找到对应的质押仓位，返回未解锁
      return false;
    }

    // 判断是否有有效的质押仓位（position.amount > position.claimed）
    // 与 IdentityNodePage 的判断逻辑保持一致
    return matchingPositions.some(
      (position) => position.amount > position.claimed
    );
  };

  // 奖励类型到身份页面 tab 的映射
  const rewardTypeToTab: Record<string, string> = {
    node: "node", // 耕耘者奖励
    club: "club", // 俱乐部奖励
    creator: "creator", // 创客奖励
    service: "provider" // 服务商奖励
  };

  // 处理去解锁按钮点击
  const handleUnlockClick = (rewardType: string) => {
    const tab = rewardTypeToTab[rewardType];
    if (tab) {
      navigate(`/identity/node?tab=${tab}`);
    } else {
      // 如果没有对应的 tab，跳转到默认身份页面
      navigate("/identity/node");
    }
  };

  // 从奖励记录中获取 claim_type
  // 根据奖励类型（type）从 list-all 返回的数据中查找对应的 claim_type
  const getClaimTypeFromRecords = (rewardType: string): number => {
    // 从原始奖励记录中查找匹配的奖励类型
    const matchedRecord = rewardRecords.find(record => record.type === rewardType);
    if (matchedRecord) {
      return matchedRecord.claim_type;
    }

    // 如果找不到，根据奖励类型推断
    // USDT 类型：rebate, rebate_direct, merchant_recommend, merchant_audit
    // Token 类型：user_release, merchant_release, global_dividend, binary_point, platform_*
    const usdtTypes = ['rebate', 'rebate_direct', 'merchant_recommend', 'merchant_audit'];
    if (usdtTypes.includes(rewardType)) {
      return 1; // USDT
    }

    // 默认为 Token (GBC)
    return 2; // GBC
  };

  // 从奖励记录中获取 amount_wei（用于 claim/sign 接口）
  // 根据奖励类型（type）从 list-all 返回的数据中计算对应的 wei 值
  const getAmountWeiFromRecords = (rewardType: string): string => {
    // 找到所有匹配 rewardType 的记录
    const matchedRecords = rewardRecords.filter(record => record.type === rewardType);

    // 累加所有匹配记录的 amount_wei
    let totalWei = BigInt(0);
    matchedRecords.forEach(record => {
      if (record.amount_wei) {
        try {
          totalWei += BigInt(record.amount_wei);
        } catch (e) {
          console.warn("无法解析 amount_wei:", record.amount_wei, e);
        }
      }
    });

    return totalWei.toString();
  };

  // 奖励卡片 ID 到 type (奖励类型) 的映射
  // USDT: rebate(间推返利), rebate_direct(直推返利), merchant_recommend(商户推荐), merchant_audit(商户审核)
  // Token: user_release(用户释放), merchant_release(商户释放), global_dividend(全网分红), binary_point(双轨积分), platform_*(节点/俱乐部等)
  const rewardIdToType: Record<string, string> = {
    // 积分奖励 (Token类型)
    rebateDirect: "user_release", // 贡献积分奖励 -> 用户释放
    merchantReleaseTotal: "merchant_release", // 易物积分奖励 -> 商户释放
    gbcFee: "gbc_fee", // 手续费奖励
    // 推广奖励 (Token类型)
    rebateDirectPromotion: "rebate_direct", // 加速分红奖 -> 直推返利
    globalDividend: "global_dividend", // 股东分红
    rebateTotalPromotion: "rebate", // 领导奖 -> 间推返利
    binaryPoint: "rebate", // 帮扶红利
    // 身份奖励 (Token类型，platform_*)
    nodeBigTotal: "platform_node_big", // 首席耕耘者奖励
    nodeMidTotal: "platform_node_mid", // 核心耕耘者奖励
    nodeSmallTotal: "platform_node_small", // 高级耕耘者奖励
    clubTotal: "platform_club", // 俱乐部奖励
    creatorTotal: "platform_creator", // 创客奖励
    serviceTotal: "platform_service", // 服务商奖励
    merchantAuditTotal: "merchant_audit",//审核商户的奖励
    merchantRecommendTotal: "merchant_recommend",//推荐商户的奖励
    rebateTotal: "rebate_total",//加速分红奖励
  };

  // 处理领取按钮点击
  const handleClaimClick = async (config: RewardCardConfig | ClubItem) => {
    if (!address) {
      alert("请先连接钱包");
      return;
    }

    // 检查金额是否大于 0
    const amountStr = rewardsSummary[config.amountKey] || "0";
    const amount = parseFloat(amountStr);
    if (amount <= 0) {
      alert("没有可领取的奖励");
      return;
    }

    // 获取 type (奖励类型)，如果映射中没有，使用默认值 "rebate"
    const rewardType = rewardIdToType[config.id] || "rebate";

    // 从 list-all 返回的数据中获取 claim_type，确保与接口返回值保持一致
    const claimType = getClaimTypeFromRecords(rewardType);

    // 从奖励记录中获取 amount_wei（未 formatEther 的字符串，用于 claim/sign 接口）
    const amountWei = getAmountWeiFromRecords(rewardType);

    if (!amountWei || amountWei === "0") {
      alert("没有可领取的奖励");
      return;
    }

    try {
      await claimReward({
        amount: amountWei, // 使用未 formatEther 的 wei 单位字符串
        claimType,
        to: address,
        type: rewardType,
      });

      // 领取成功，刷新数据
      const listRes = await userApiService.getRewardsListAll();
      if (listRes && listRes.data && Array.isArray(listRes.data)) {
        // 保存原始奖励记录数据
        setRewardRecords(listRes.data);

        const calculatedSummary = calculateRewardsSummary(listRes.data);
        setRewardsSummary(calculatedSummary);
      }
      alert("领取成功！");
      //重新刷新页面
      fetchRewardsSummary();
    } catch (error) {
      console.error("领取失败:", error);
      let errorMessage = "操作失败，请稍后重试"
      if (error && error instanceof Error) {
        errorMessage = contractErrorToMessage(error);
      }
      alert(errorMessage);
      // const errorMessage = error instanceof Error ? error.message : "领取失败，请稍后重试";
      // alert(errorMessage);
    }
  };

  // 渲染奖励卡片
  const renderRewardCard = (config: RewardCardConfig) => {
    const amount = rewardsSummary[config.amountKey];
    const isClaimable = isUnlocked(amount); // 可领取：金额 > 0
    // 对于身份奖励 tab，使用质押仓位数据判断解锁状态（与 IdentityNodePage 保持一致）
    // 对于其他 tab，使用奖励金额判断
    const isIdentityActive = activeTab === "identity" ? isIdentityUnlocked(config) : true;
    // 仅身份奖励 tab 存在未解锁状态，且需要根据质押仓位判断
    const isLocked = activeTab === "identity" && !isIdentityActive; // 未解锁：身份奖励 tab 且质押仓位无效

    return (
      <Box
        sx={{
          width: "100%",
          position: "relative"
        }}
      >
        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: "#1D1605",
            fontWeight: 500,
            mb: "14px"
          }}
        >
          {config.title}
        </Typography>

        {/* 卡片内容 */}
        <Box
          sx={{
            width: "100%",
            height: "80px",
            minHeight: "80px",
            borderRadius: "12px",
            border: "1px solid #D1E9FF",
            bgcolor: colors.white,
            display: "flex",
            alignItems: "center",
            px: "14px",
            gap: "12px",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {/* 图标 */}
          <Box
            component={!isLocked ? "img" : "div"}
            src={!isLocked ? config.icon : ""}
            sx={{
              width: "36px",
              height: "36px",
              background: !isLocked ? "transparent" : "#F97B19",
              borderRadius: "50%"
            }}
          />

          {/* 金额 */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "4px"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.textGray,
                fontWeight: 400,
                fontFamily: "monospace"
              }}
            >
              {isAmountVisible ? formatRewardAmount(amount) : "*****"}
            </Typography>
          </Box>

          {/* 按钮 - 可领取状态 */}
          {isClaimable && (
            <Box
              onClick={() => {
                if (config.onClick) {
                  config.onClick();
                } else {
                  handleClaimClick(config);
                }
              }}
              sx={{
                minWidth: "56px",
                height: "25px",
                borderRadius: "30px",
                bgcolor: isClaiming ? "#ccc" : "#B0F9FC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: "16px",
                py: "4px",
                cursor: isClaiming ? "not-allowed" : "pointer",
                opacity: isClaiming ? 0.6 : 1
              }}
            >
              <Typography
                sx={{
                  fontSize: "12px",
                  color: "#273B76",
                  fontWeight: 500
                }}
              >
                {isClaiming ? "领取中..." : "领取"}
              </Typography>
            </Box>
          )}

          {/* Mask层 - 未解锁状态（仅身份奖励 tab） */}
          {isLocked && (
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: "rgba(235, 242, 252, 0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: "14px",
                borderRadius: "12px",
                zIndex: 1
              }}
            >
              {/* 左侧：图标 + 文案 */}
              <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {renderLockIcon()}
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.black,
                    fontWeight: 400
                  }}
                >
                  暂未解锁该身份，无法获取奖励
                </Typography>
              </Box>

              {/* 右侧：黑色背景去解锁按钮 */}
              <Box
                onClick={() => {
                  if (config.rewardType) {
                    handleUnlockClick(config.rewardType);
                  }
                }}
                sx={{
                  minWidth: "68px",
                  height: "25px",
                  borderRadius: "30px",
                  bgcolor: "#B0F9FC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  px: "16px",
                  py: "4px",
                  cursor: "pointer"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: "#273B76",
                    fontWeight: 500
                  }}
                >
                  去解锁
                </Typography>
              </Box>
            </Box>
          )}
        </Box>

      </Box>
    );
  };
  // 渲染奖励卡片（俱乐部）
  const renderRewardCardByClub = (config: RewardCardItemConfig) => {
    const isIdentityActive = activeTab === "identity" ? isIdentityUnlocked(config) : true;
    const isLocked = activeTab === "identity" && !isIdentityActive;
    const entities: ClubItem[] = []
    if (config.items) {
      config.items.forEach((item) => {
        const amount = rewardsSummary[item.amountKey];
        const isIdentityActive = isIdentityUnlocked(config);
        entities.push({
          id: item.id,
          amountKey: item.amountKey,
          amount: amount,
          icon: item.icon,
          rewardType: item.rewardType,
          isClaimable: isUnlocked(amount),
          isIdentityActive: isIdentityActive,    // 对于身份奖励 tab，使用质押仓位数据判断解锁状态（与 IdentityNodePage 保持一致）// 对于其他 tab，
          isLocked: !isIdentityActive // 仅身份奖励 tab 存在未解锁状态，且需要根据质押仓位判断// 未解锁：身份奖励 tab 且质押仓位无效
        });
      })
    }
    return (
      <Box
        sx={{
          width: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: "12px"
        }}
      >
        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: "#1D1605",
            fontWeight: 500,
            mb: "14px"
          }}
        >
          {config.title}
        </Typography>
        {/* 卡片内容 */}

        {/* Mask层 - 未解锁状态（仅身份奖励 tab） */}
        {isLocked ? (
          <Box
            key={config.id}
            sx={{
              width: "100%",
              height: "80px",
              minHeight: "80px",
              borderRadius: "12px",
              border: "1px solid #D1E9FF",
              bgcolor: colors.white,
              display: "flex",
              alignItems: "center",
              px: "14px",
              gap: "12px",
              position: "relative",
              overflow: "hidden"
            }}
          >
            {/* 图标 */}
            <Box
              component={!isLocked ? "img" : "div"}
              src={!isLocked ? config.icon : ""}
              sx={{
                width: "36px",
                height: "36px",
                background: !isLocked ? "transparent" : "#F97B19",
                borderRadius: "50%"
              }}
            />
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: "rgba(235, 242, 252, 0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: "14px",
                borderRadius: "12px",
                zIndex: 1
              }}
            >
              {/* 左侧：图标 + 文案 */}
              <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {renderLockIcon()}
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.black,
                    fontWeight: 400
                  }}
                >
                  暂未解锁该身份，无法获取奖励
                </Typography>
              </Box>

              {/* 右侧：黑色背景去解锁按钮 */}
              <Box
                onClick={() => {
                  if (config.rewardType) {
                    handleUnlockClick(config.rewardType);
                  }
                }}
                sx={{
                  minWidth: "68px",
                  height: "25px",
                  borderRadius: "30px",
                  bgcolor: "#B0F9FC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  px: "16px",
                  py: "4px",
                  cursor: "pointer"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: "#273B76",
                    fontWeight: 500
                  }}
                >
                  去解锁
                </Typography>
              </Box>
            </Box>
          </Box>
        )
          :
          entities &&
          entities.map((item: ClubItem) => (
            <Box key={item.id} sx={{
              width: "100%",
              height: "80px",
              minHeight: "80px",
              borderRadius: "12px",
              border: "1px solid #D1E9FF",
              bgcolor: colors.white,
              display: "flex",
              alignItems: "center",
              px: "14px",
              gap: "12px",
              position: "relative",
              overflow: "hidden"
            }}>
              {/* 图标 */}
              <Box
                component={!isLocked ? "img" : "div"}
                src={!isLocked ? config.icon : ""}
                sx={{
                  width: "36px",
                  height: "36px",
                  background: !isLocked ? "transparent" : "#F97B19",
                  borderRadius: "50%"
                }}
              />
              {/* 金额 */}
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.textGray,
                    fontWeight: 400,
                    fontFamily: "monospace"
                  }}
                >
                  {isAmountVisible ? formatRewardAmount(item.amount) : "*****"}
                </Typography>
              </Box>

              {/* 按钮 - 可领取状态 */}
              {item.isClaimable && (
                <Box
                  onClick={() => {
                    if (item.onClick) {
                      item.onClick();
                    } else {
                      handleClaimClick(item);
                    }
                  }}
                  sx={{
                    minWidth: "56px",
                    height: "25px",
                    borderRadius: "30px",
                    bgcolor: isClaiming ? "#ccc" : "#B0F9FC",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    px: "16px",
                    py: "4px",
                    cursor: isClaiming ? "not-allowed" : "pointer",
                    opacity: isClaiming ? 0.6 : 1
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: "#273B76",
                      fontWeight: 500
                    }}
                  >
                    {isClaiming ? "领取中..." : "领取"}
                  </Typography>
                </Box>
              )}

            </Box>
          ))
        }




      </Box >
    );
  };

  // 渲染锁定图标
  const renderLockIcon = () => (
    <Box
      sx={{
        width: "14px",
        height: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0
      }}
    >
      <img src={lockIcon} />
    </Box>
  );

  return (
    <Box
      sx={{
        height:"auto",
        pb: "20px",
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
            width: "9px",
            height: "18px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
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
            fontWeight: 500,
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          奖励账户
        </Typography>

        {/* 设置按钮 */}
        <Box
          onClick={() => navigate("/reward-account/detail")}
          sx={{
            width: "17px",
            height: "16px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <Box
            component="img"
            src={detailsIcon}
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
          <img src={rewardAccountIcon} />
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
            奖励价值
          </Box>
          <Box
            onClick={() => setIsAmountVisible(!isAmountVisible)}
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
              src={isAmountVisible ? showEye : closeEye}
              alt={isAmountVisible ? "隐藏" : "显示"}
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
            {formatAmountWithHide(totalAssetValue)}
          </Box>
        </Box>
      </Box>

      {/* 标签栏 */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          pb: "20px",
          bgcolor: colors.white,
          borderRadius: "16px",
          overflow: "hidden",
          position: "relative",
          top: "-8px"
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "60px",
            mb: "10px",
            backgroundColor: "#F5F6F8",
            px: "15px",
            pt: "10px"
          }}
        >
          {tabs.map((tab) => (
            <Box
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              sx={{
                position: "relative",
                cursor: "pointer",
                height: "100%",
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                  activeTab === tab.id ? colors.white : "transparent",
                borderRadius: "10px 10px 0 0"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textDark,
                  fontWeight: 400,
                  position: "relative",
                  zIndex: 1
                }}
              >
                {tab.label}
              </Typography>
              {activeTab === tab.id && (
                <img
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    margin: "0 auto",
                    bottom: "10px",
                    height: "20px"
                  }}
                  src={tabLine}
                />
              )}
            </Box>
          ))}
        </Box>

        {/* 奖励列表 */}
        {activeTab === "power" && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              px: "15px"
            }}
          >
            {getRewardCards().power.map((card) => (
              <Box key={card.id}>{renderRewardCard(card)}</Box>
            ))}
          </Box>
        )}

        {/* 推广奖励内容 */}
        {activeTab === "promotion" && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              px: "15px"
            }}
          >
            {getRewardCards().promotion.map((card) => (
              <Box key={card.id}>{renderRewardCard(card)}</Box>
            ))}
          </Box>
        )}

        {/* 身份奖励内容 */}
        {activeTab === "identity" && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              px: "15px"
            }}
          >
            {getRewardCards().identity.map((card) => (
              <Box key={card.id}>{card.id === "clubTotal" ? renderRewardCardByClub(card as RewardCardItemConfig) : renderRewardCard(card as RewardCardConfig)}</Box>
            ))}
          </Box>
        )}
      </Box>
      {/* 规则显示 */}
      <Box sx={{
        mx: "15px",
        bgcolor: colors.white,
        borderRadius: "14px",
        p: "16px",
        mb: "12px",
        mt: "12px",
        whiteSpace: "pre-line"   // 让 \n 被当作换行符渲染
      }}>
        <Typography sx={{ fontWeight: "600", mb: "10px" }}>{"规则:\n"}</Typography>
        {getRule(activeTab)}
      </Box>
    </Box>
  );
};

export default RewardAccountPage;
