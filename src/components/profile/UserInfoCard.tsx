import { Box, Typography } from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import { useWallet } from "../../hooks/web3";
import { colors } from "../../theme/colors";
import swapIcon from "@/assets/images/profile/swap.svg";
import defaultAvatar from "@/assets/images/gbc-icon.png";
import { apiService } from "../../service/api";
import { API_ENDPOINTS } from "../../config/api";
import { ProfileResponse } from "../../service/authApi";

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

// 成就类型映射
interface AchievementConfig {
  code: string;
  name: string;
  icon: string;
  hasIcon: string;
}

const ACHIEVEMENT_CONFIGS: AchievementConfig[] = [
  {
    code: "people",
    name: "人民",
    icon: peopleAchievementIcon,
    hasIcon: hasPeopleAchievementIcon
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
    code: "club",
    name: "俱乐部",
    icon: clubAchievementIcon,
    hasIcon: hasClubAchievementIcon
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
  },
  {
    code: "middle_node",
    name: "中节点",
    icon: middleNodeAchievementIcon,
    hasIcon: hasMiddleNodeAchievementIcon
  },
  {
    code: "big_node",
    name: "大节点",
    icon: bigNodeAchievementIcon,
    hasIcon: hasBigNodeAchievementIcon
  },

];

interface UserInfoCardProps {
  username: string;
  walletAddress: string;
}

export const UserInfoCard = ({ username, walletAddress }: UserInfoCardProps) => {
  const { isConnected } = useWallet();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 获取用户 profile 数据
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isConnected) {
        setProfile(null);
        return;
      }

      setIsLoading(true);
      try {
        const response = await apiService.get<ProfileResponse>(
          API_ENDPOINTS.USER.GET_PROFILE
        );
        // apiService.get 返回 ApiResponse<T>，data 字段包含实际数据
        const profileData = response.data as ProfileResponse;
        // 转换 benefit_ratio 从 string 到 number
        if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
          profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
        }
        setProfile(profileData);
        console.log("profileData", profileData);
        
      } catch (error) {
        console.error("获取用户 profile 失败:", error);
        setProfile(null);
      } finally {
        setIsLoading(false);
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

    const achievementItems: AchievementIconItem[] = [];

    // 遍历所有成就配置
    ACHIEVEMENT_CONFIGS.forEach(config => {
      // people成就特殊处理：基于是否存在邀请码
      if (config.code === "people") {
        const hasInviteCode = profile.user?.referral_code && profile.user.referral_code.trim() !== '';
        if (hasInviteCode) {
          achievementItems.push({
            icon: config.hasIcon,
            isActive: true
          });
        } else {
          achievementItems.push({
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
          achievementItems.push({
            icon: config.hasIcon,
            isActive: true
          });
        } else {
          achievementItems.push({
            icon: config.icon,
            isActive: false
          });
        }
      } else {
        // 如果没有找到对应角色，显示未激活图标
        achievementItems.push({
          icon: config.icon,
          isActive: false
        });
      }
    });
    // 排序：激活的在前，未激活的在后
    achievementItems.sort((a, b) => {
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      return 0;
    });
console.log("achievementIcons", achievementItems);

    // // 返回图标数组
    return achievementItems.map(item => item.icon);
  }, [profile, isConnected]);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        gap: "12px",
        px: "15px",
        pt: "16px",
        mb: "16px"
      }}
    >
      <Box sx={{ display: "flex", width: "100%", paddingRight: "14px", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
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
            component="img"
            src={profile?.user?.avatar_url || defaultAvatar}
            alt={username}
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

        {/* 用户信息 */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#1C1E23",
              mb: "4px"
            }}
          >
            {username}
          </Typography>
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: "600",
              color: "#7299C8",
              mb: "4px"
            }}
          >
            {walletAddress}
          </Typography>
        </Box>


        {/* 会员标签 */}
        <Box
          sx={{
            px: "12px",
            py: "4px",
            borderRadius: "11px",
            bgcolor: "#F9FCFE",
            display: "flex",
            alignItems: "center",
            gap: "5px"
          }}
        >
          <Box
            sx={{
              width: "6px",
              height: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <img src={swapIcon} alt="" />
          </Box>
          <Typography
            sx={{
              fontSize: "12px",
              color: "#76A3DB"
            }}
          >
            会员
          </Typography>
        </Box>
      </Box>
      {isConnected ? (
        achievementIcons.length > 0 ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "start",
              width: "100%",
              paddingLeft: "6px",
              gap: "6px",
              flexWrap: "wrap"
            }}
          >
            {achievementIcons.map((icon, index) => (
              <Box
                key={index}
                sx={{
                  width: "24px",
                  height: "24px",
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
        ) : (
          <Typography
            sx={{
              fontSize: "14px",
              color: "#7299C8"
            }}
          >
            {isLoading ? "加载中..." : "暂无成就"}
          </Typography>
        )
      ) : (
        <Typography
          sx={{
            fontSize: "14px",
            color: "#7299C8"
          }}
        >
          未连接钱包
        </Typography>
      )}
    </Box>
  );
};
