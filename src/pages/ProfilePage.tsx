import { Box } from "@mui/material";
import { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { copyToClipboard } from "../utils";
import { useAppContext } from "../providers/AppProvider";
import { UserInfoCard } from "../components/profile/UserInfoCard";
import { LevelCard } from "../components/profile/LevelCard";
import { OrderCard } from "../components/profile/OrderCard";
import { IdentityCard } from "../components/profile/IdentityCard";
import { BenefitCard } from "../components/profile/BenefitCard";
import { ComingSoonSnackbar } from "../components/profile/ComingSoonSnackbar";
import {
  ORDER_STATUS_CONFIG,
  IDENTITY_CONFIG,
  BENEFIT_CONFIG,
  EXISTING_ROUTES,
  IDENTITY_TYPE_TO_TAB,
  INVITE_LINK_BASE,
  CONSTANTS,
  CHAIN_SOURCE
} from "../components/profile/constants.tsx";
import { useWallet } from "../hooks/web3";
import { apiService } from "../service/api";
import { API_ENDPOINTS } from "../config/api";
import { ProfileResponse } from "../service/authApi";

// 成就图标导入
import peopleAchievementIcon from "@/assets/images/profile/peopleAchievement.png";
import hasPeopleAchievementIcon from "@/assets/images/profile/hasPeopleAchievement.png";
import merchantAchievementIcon from "@/assets/images/profile/merchantAchievement.png";
import hasMerchantAchievementIcon from "@/assets/images/profile/hasMerchantAchievement.png";
import creatorAchievementIcon from "@/assets/images/profile/creatorAchievement.png";
import hasCreatorAchievementIcon from "@/assets/images/profile/hasCreatorAchievement.png";
import clubAchievementIcon from "@/assets/images/profile/clubAchievement.png";
import hasClubAchievementIcon from "@/assets/images/profile/hasClubAchievement.png";
import serviceAchievementIcon from "@/assets/images/profile/serviceAchievement.png";
import hasServiceAchievementIcon from "@/assets/images/profile/hasServiceAchievement.png";
import smallNodeAchievementIcon from "@/assets/images/profile/smallNodeAchievement.png";
import hasSmallNodeAchievementIcon from "@/assets/images/profile/hasSmallNodeAchievement.png";
import middleNodeAchievementIcon from "@/assets/images/profile/middleNodeAchievement.png";
import hasMiddleNodeAchievementIcon from "@/assets/images/profile/hasMiddleNodeAchievement.png";
import bigNodeAchievementIcon from "@/assets/images/profile/bigNodeAchievement.png";
import hasBigNodeAchievementIcon from "@/assets/images/profile/hasBigNodeAchievement.png";

import { VIP_LEVEL_MAX_EXP } from "@/config/constant";
import { formatEther } from "viem";
// 成就类型映射
interface AchievementConfig {
  code: string;
  name: string;
  icon: string;
  hasIcon: string;
}

const ACHIEVEMENT_CONFIGS: AchievementConfig[] = [
  {
    code: "big_node",
    name: "大节点",
    icon: bigNodeAchievementIcon,
    hasIcon: hasBigNodeAchievementIcon
  },
  {
    code: "club",
    name: "俱乐部",
    icon: clubAchievementIcon,
    hasIcon: hasClubAchievementIcon
  },
  {
    code: "creator",
    name: "创客",
    icon: creatorAchievementIcon,
    hasIcon: hasCreatorAchievementIcon
  },
  {
    code: "merchant",
    name: "商家",
    icon: merchantAchievementIcon,
    hasIcon: hasMerchantAchievementIcon
  },
  {
    code: "middle_node",
    name: "中节点",
    icon: middleNodeAchievementIcon,
    hasIcon: hasMiddleNodeAchievementIcon
  },
  {
    code: "people",
    name: "人民",
    icon: peopleAchievementIcon,
    hasIcon: hasPeopleAchievementIcon
  },
  {
    code: "service",
    name: "服务",
    icon: serviceAchievementIcon,
    hasIcon: hasServiceAchievementIcon
  },
  {
    code: "small_node",
    name: "小节点",
    icon: smallNodeAchievementIcon,
    hasIcon: hasSmallNodeAchievementIcon
  }
];

const ProfilePage = () => {
  const navigate = useNavigate();
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [copied, setCopied] = useState(false);
  const { state } = useAppContext();
  const referralCode = state.user.referralCode;
  const { isConnected } = useWallet();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);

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
        if (
          profileData?.user?.benefit_ratio &&
          typeof profileData.user.benefit_ratio === "string"
        ) {
          profileData.user.benefit_ratio =
            parseFloat(profileData.user.benefit_ratio) || 0;
        }
        setProfile(profileData);
      } catch (error) {
        console.error("获取用户 profile 失败:", error);
        setProfile(null);
      }
    };

    fetchProfile();
  }, [isConnected]);

  // 根据 roles 计算成就图标列表
  const achievementIcons = useMemo(() => {
    if (!isConnected) {
      return [];
    }

    // 如果没有profile数据，返回空数组
    if (!profile) {
      return [];
    }

    // 创建成就图标列表，包含激活状态信息
    interface AchievementIconItem {
      icon: string;
      isActive: boolean;
    }

    const activeItems: AchievementIconItem[] = [];
    const inactiveItems: AchievementIconItem[] = [];

    // 遍历所有成就配置（保持配置顺序）
    ACHIEVEMENT_CONFIGS.forEach(config => {
      // people成就特殊处理：基于是否存在邀请码
      if (config.code === "people") {
        const hasInviteCode = profile.user?.referral_code && profile.user.referral_code.trim() !== '';
        if (hasInviteCode) {
          activeItems.push({
            icon: config.hasIcon,
            isActive: true
          });
        } else {
          inactiveItems.push({
            icon: config.icon,
            isActive: false
          });
        }
        return;
      }

      // 其他成就：查找对应的角色（使用 role.name 进行匹配）
      const role = profile.roles?.find(r => {
        const normalizedCode = r.name.toLowerCase().replace(/[-_]/g, "_");
        const normalizedName = r.name.trim();
        const cfgCodeNormalized = config.code.toLowerCase().replace(/[-_]/g, '_');

        return (
          cfgCodeNormalized === normalizedCode ||
          config.name === normalizedName ||
          config.code.toLowerCase() === r.code.toLowerCase() ||
          config.name.toLowerCase() === normalizedName.toLowerCase()
        );
      });

      if (role) {
        // 如果找到角色，根据active状态选择图标
        if (role.active) {
          activeItems.push({
            icon: config.hasIcon,
            isActive: true
          });
        } else {
          inactiveItems.push({
            icon: config.icon,
            isActive: false
          });
        }
      } else {
        // 如果没有找到对应角色，显示未激活图标
        inactiveItems.push({
          icon: config.icon,
          isActive: false
        });
      }
    });

    // 合并：已激活的在前（保持配置顺序），未激活的在后（保持配置顺序）
    const achievementItems = [...activeItems, ...inactiveItems];

    // 返回图标数组
    return achievementItems.map(item => item.icon);
  }, [profile, isConnected]);

  // 模拟数据
  // const currentLevel = 1;
  // const currentExp = 235;
  // const maxExp = 10000;
  const nextLevelExp = 470;

  // 使用真实的用户名，如果没有则使用默认值
  const username = useMemo(() => {
    if (profile?.user?.username) {
      return profile.user.username;
    }
    return "加载中..."; // 默认值
  }, [profile]);
  const walletAddress = useMemo(() => {
    if (profile?.user?.wallet_address) {
      return `${profile.user.wallet_address.slice(0, 7)}...${profile.user.wallet_address.slice(-4)}`;
    }
    return ""; // 默认值
  }, [profile]);

  const currentExp = useMemo(() => {
    let result = ""
    const user = profile?.user
    if (user) {
      try {
        const leftNumber = user.left_team_purchase ? Number(user.left_team_purchase) : 0
        const rightNumber = user.right_team_purchase ? Number(user.right_team_purchase) : 0
        result = leftNumber > rightNumber ? formatEther(BigInt(leftNumber)) : formatEther(BigInt(rightNumber))
      } catch (e) {
        console.log("计算经验值时出错:", e);
      }
    }
    return Number(result);
  }, [profile]);
  //等级计算
  const currentLevel = useMemo(() => {
    let level = 0
    const user = profile?.user
    if (user) {
      try {
        level = user.vip_level ? Number(user.vip_level) : 0
        //获取升级所需经验值
        // maxExp
      } catch (e) {
        console.log("计算经等级时出错:", e);
      }
    }
    return level
  }, [profile])

  //计算经验最大值
  const maxExp = useMemo(() => {
    let level = 0
    const user = profile?.user
    if (user) {
      try {
        level = user.vip_level ? Number(user.vip_level) : 0
      } catch (e) {
        console.log("计算升级所需经验值时出错:", e);
      }
    }
    return VIP_LEVEL_MAX_EXP[level];
  }, [profile])


  // 处理路由跳转
  const handleNavigate = useCallback(
    (path: string) => {
      // 检查是否是查询参数路径（如 /orders?status=pending）
      const basePath = path.split("?")[0];
      if (
        EXISTING_ROUTES.includes(basePath as (typeof EXISTING_ROUTES)[number])
      ) {
        navigate(path);
      } else {
        setShowComingSoon(true);
      }
    },
    [navigate]
  );

  // 处理身份跳转
  const handleIdentityNavigate = useCallback(
    (_path: string, label: string) => {
      const tab = IDENTITY_TYPE_TO_TAB[label];
      if (tab) {
        navigate(`/identity/node?tab=${tab}`);
      } else {
        navigate("/identity/node");
      }
    },
    [navigate]
  );

  // 完整的邀请链接
  const inviteLink = useMemo(() => {
    return referralCode
      ? `${INVITE_LINK_BASE}?ref=${referralCode}`
      : INVITE_LINK_BASE;
  }, [referralCode]);

  // 处理复制邀请链接
  const handleCopyLink = useCallback(async () => {
    const success = await copyToClipboard(inviteLink);
    if (success) {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, CONSTANTS.COPY_FEEDBACK_DURATION);
    }
  }, [inviteLink]);

  // 处理团队详情点击
  const handleTeamDetailClick = useCallback(() => {
    navigate("/team-info");
  }, [navigate]);

  // 处理关闭提示
  const handleCloseComingSoon = useCallback(() => {
    setShowComingSoon(false);
  }, []);

  // 容器样式
  const containerStyles = useMemo(
    () => ({
      width: "100%",
      minHeight: "100vh",
      background: "linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);",
      pb: "50px"
    }),
    []
  );

  return (
    <Box sx={containerStyles}>
      <UserInfoCard username={username} walletAddress={walletAddress} />

      {/* 成就展示 */}
      {/* {isConnected && achievementIcons.length > 0 && (
        <Box
          sx={{
            px: "15px",
            mb: "16px"
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap"
            }}
          >
            {achievementIcons.map((icon, index) => (
              <Box
                key={index}
                sx={{
                  width: "26px",
                  height: "26px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <img
                  src={icon}
                  alt="成就"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </Box>
            ))}
          </Box>
        </Box>
      )} */}

      <LevelCard
        currentLevel={currentLevel}
        currentExp={currentExp}
        maxExp={maxExp}
        nextLevelExp={maxExp - currentExp}
        onTeamDetailClick={handleTeamDetailClick}
      />

      <OrderCard
        orderStatuses={ORDER_STATUS_CONFIG}
        onNavigate={handleNavigate}
      />

      <IdentityCard
        identities={IDENTITY_CONFIG}
        onNavigate={handleIdentityNavigate}
      />

      <BenefitCard
        benefits={BENEFIT_CONFIG}
        chainSource={CHAIN_SOURCE}
        inviteLink={inviteLink}
        copied={copied}
        onNavigate={handleNavigate}
        onCopyLink={handleCopyLink}
      />

      <ComingSoonSnackbar
        open={showComingSoon}
        onClose={handleCloseComingSoon}
      />
    </Box>
  );
};

export default ProfilePage;
