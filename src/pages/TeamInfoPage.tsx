import { useState, useEffect, useMemo, useCallback } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors } from "../theme/colors";
import { useAccount } from "wagmi";
import { useWallet } from "../hooks/web3";
import { apiService } from "../service/api";
import { API_ENDPOINTS } from "../config/api";
import { copyToClipboard } from "../utils";
import { INVITE_LINK_BASE } from "../components/profile/constants";
import lever1 from "@/assets/images/profile/lever1.svg";
import defaultAvatar from "@/assets/images/gbc-icon.png";
import { formatEther } from "viem";

// API响应类型定义
interface BinaryAreaStats {
  members: number;
  performance: string;
}

interface BinaryStats {
  large_area: BinaryAreaStats;
  left_area: BinaryAreaStats;
  right_area: BinaryAreaStats;
  small_area: BinaryAreaStats;
}

interface ReferrerInfo {
  id: number;
  referral_code: string;
  username: string;
  wallet_address: string;
}

interface TeamStats {
  direct_referrals: number;
  total_members: number;
}

interface UserInfo {
  avatar_url: string;
  id: number;
  level: number;
  referral_code: string;
  username: string;
  vip_level: number;
  wallet_address: string;
}

interface TeamInfoResponse {
  binary_stats: BinaryStats;
  referrer_info: ReferrerInfo;
  team_stats: TeamStats;
  user_info: UserInfo;
}

const TeamInfoPage = () => {
  const navigate = useNavigate();
  const { address } = useAccount();
  const { isConnected } = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // 团队数据
  const [teamData, setTeamData] = useState<TeamInfoResponse | null>(null);

  // 从API获取团队数据
  useEffect(() => {
    const fetchTeamInfo = async () => {
      if (!isConnected || !address) {
        setTeamData(null);
        return;
      }

      setIsLoading(true);
      try {
        const response = await apiService.get<TeamInfoResponse>(
          API_ENDPOINTS.USER.GET_TEAM_INFO
        );
        setTeamData(response.data as TeamInfoResponse);
      } catch (error) {
        console.error("获取团队信息失败:", error);
        setTeamData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeamInfo();
  }, [isConnected, address]);

  // 格式化用户名（添加@前缀，中间部分用*隐藏）
  const formatUsername = (username: string) => {
    if (!username) return "@";
    if (username.startsWith("@")) return username;
    return `@${username}`;
  };

  // 格式化地址（显示前几位和后几位，中间用*隐藏）
  const formatAddress = (address: string) => {
    if (!address) return "";
    if (address.length <= 8) return address;
    return `${address.slice(0, 4)}****${address.slice(-4)}`;
  };

  const userInfo = teamData?.user_info;
  const referrerInfo = teamData?.referrer_info;
  const teamStats = teamData?.team_stats;
  const binaryStats = teamData?.binary_stats;

  const username = userInfo?.username
    ? formatUsername(userInfo.username)
    : "@X130****3456";
  const referrerUsername = referrerInfo?.username
    ? formatUsername(referrerInfo.username)
    : "Y353****4445";
  const teamLevel = userInfo?.vip_level ?? 1;
  const totalMembers = teamStats?.total_members ?? 0;
  const directReferrals = teamStats?.direct_referrals ?? 0;
  const largeAreaMembers = binaryStats?.large_area?.members ?? 0;
  const largeAreaPerformance = binaryStats?.large_area?.performance ?? "0";
  const smallAreaMembers = binaryStats?.small_area?.members ?? 0;
  const smallAreaPerformance = binaryStats?.small_area?.performance ?? "0";

  // 完整的邀请链接
  const inviteLink = useMemo(() => {
    const referralCode = userInfo?.referral_code;
    return referralCode
      ? `${INVITE_LINK_BASE}?ref=${referralCode}`
      : INVITE_LINK_BASE;
  }, [userInfo?.referral_code]);

  // 处理复制邀请链接
  const handleCopyLink = useCallback(async () => {
    const success = await copyToClipboard(inviteLink);
    if (success) {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  }, [inviteLink]);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "100px",
        // paint_65:6946 - 背景渐变
        background: "linear-gradient(177deg, #E5F8FC 0%, #F5F6F8 29%)"
      }}
    >
      {/* 标题栏背景 */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "44px",
          // paint_1:1217 - 标签栏背景
          bgcolor: "#E5F2FD",
          opacity: 0.1
        }}
      />

      {/* 标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "44px",
          px: "15px",
          position: "relative",
          zIndex: 1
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
            width: "9px",
            height: "18px"
          }}
        >
          <svg width="9" height="18" viewBox="0 0 9 18" fill="none">
            <path
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill="#001F2A"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            // font_1:1226 - 标题字体
            fontSize: "17px",
            fontWeight: "500",
            fontFamily: "PingFangSC",
            lineHeight: "21px",
            // paint_65:7015 - 标题颜色
            color: "#001F2A",
            textAlign: "center"
          }}
        >
          团队信息
        </Typography>
        <Box sx={{ width: "9px" }} />
      </Box>

      {/* 用户信息区域 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: "10px",
          px: "15px",
          pb: "15px"
        }}
      >
        {/* 头像 */}
        <Box
          sx={{
            width: "49px",
            height: "49px",
            borderRadius: "50%",
            overflow: "hidden",
            position: "relative",
            flexShrink: 0,
            // paint_1:0410 - 白色背景
            bgcolor: "#FFFFFF"
          }}
        >
          <Box
            component="img"
            src={userInfo?.avatar_url || defaultAvatar}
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

        {/* 用户信息文本 */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* 用户名和等级标签 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              mb: "6px"
            }}
          >
            {/* 等级标签 */}
            <Box
              sx={{
                backgroundImage: `url(${lever1})`,
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
                px: "6px",
                py: "2px",
                minWidth: "40px",
                height: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Typography
                sx={{
                  fontSize: "8px",
                  fontWeight: "600",
                  color: "#006CF9",
                  fontStyle: "italic"
                }}
              >
                lv.{teamLevel}
              </Typography>
            </Box>

            {/* 用户名 */}
            <Typography
              sx={{
                // font_1:0341 - 用户名字体
                fontSize: "16px",
                fontWeight: "600",
                fontFamily: "PingFangSC",
                lineHeight: "22px",
                // paint_1:1267 - 用户名颜色（小程序黑）
                color: "#1C1E23"
              }}
            >
              {username}
            </Typography>
          </Box>

          {/* 推荐人信息 */}
          <Typography
            sx={{
              // font_65:7095 - 推荐人字体
              fontSize: "12px",
              fontWeight: "500",
              fontFamily: "PingFang SC",
              lineHeight: "22px",
              // paint_4:6929 - 推荐人颜色
              color: "#7299C8"
            }}
          >
            推荐人：{referrerUsername}
          </Typography>
        </Box>
      </Box>

      {/* 邀请链接区域 */}
      <Box
        sx={{
          mx: "15px",
          mb: "16px",
          display: "flex",
          flexDirection: "column",
          width: "calc(100% - 30px)",
          gap: "8px",
          outline: "1px solid #005C66",
          borderRadius: "8px"
        }}
      >
        <Box sx={{ display: "flex", width: "100%" }}>
          <Box
            sx={{
              bgcolor: "#5FE7F6",
              color: "#005C66",
              px: "12px",
              py: "10px",
              borderRadius: "8px 0 0 8px",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              fontWeight: "500"
            }}
          >
            邀请链接
          </Box>
          <Box
            sx={{
              flex: 1,
              borderRadius: "0 8px 8px 0",
              px: "8px",
              py: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >
            <Box
              component="input"
              type="text"
              value={inviteLink}
              readOnly
              sx={{
                color: "#005C66",
                fontSize: "14px",
                bgcolor: "transparent",
                border: "none",
                outline: "none",
                flex: 1,
                cursor: "text",
                userSelect: "text",
                WebkitUserSelect: "text",
                MozUserSelect: "text"
              }}
              aria-label="邀请链接"
            />
            <Box
              component="button"
              onClick={handleCopyLink}
              sx={{
                width: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                border: "none",
                bgcolor: "transparent",
                "&:hover": {
                  opacity: 0.8
                },
                transition: "opacity 0.2s"
              }}
              aria-label="复制邀请链接"
            >
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-13/N1G15OTCXB.svg"
                alt="Copy"
                style={{ width: "20px", height: "20px" }}
              />
            </Box>
          </Box>
        </Box>
        {copied && (
          <Typography
            sx={{
              textAlign: "center",
              color: "#10B981",
              fontSize: "12px",
              mb: "8px"
            }}
          >
            链接已复制到剪贴板！
          </Typography>
        )}
      </Box>

      {/* 团队数据卡片 */}
      <Box
        sx={{
          mx: "15px",
          // paint_1:0410 - 白色背景
          bgcolor: "#FFFFFF",
          borderRadius: "12px",
          p: "16px",
          mb: "16px"
        }}
      >
        {/* 标题 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            mb: "16px"
          }}
        >
          <Box
            sx={{
              width: "16px",
              height: "16px",
              position: "relative"
            }}
          >
            <Box
              sx={{
                width: "16px",
                height: "16px",
                borderRadius: "2px",
                // paint_1:0460 - 灰色占位
                bgcolor: "#fff",
                position: "relative"
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  top: "3px",
                  left: "3px",
                  width: "10px",
                  height: "10px"
                }}
              >
                <Box
                  sx={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    // paint_65:6973 - 图标填充色
                    bgcolor: "#77F1FF",
                    position: "absolute",
                    top: "3px",
                    left: "3px"
                  }}
                />
                <Box
                  sx={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    border: "1px solid #001F2A",
                    position: "absolute",
                    top: 0,
                    left: 0
                  }}
                />
              </Box>
            </Box>
          </Box>
          <Typography
            sx={{
              // font_1:0454 - 标题字体
              fontSize: "14px",
              fontWeight: "600",
              fontFamily: "PingFang SC",
              // paint_65:6968 - 标题颜色
              color: "#001F2A"
            }}
          >
            团队数据
          </Typography>
        </Box>

        {/* 数据项 */}
        <Box
          sx={{
            display: "flex",
            gap: "15px"
          }}
        >
          {/* 团队总量 */}
          <Box
            sx={{
              flex: 1,
              height: "65px",
              borderRadius: "8px",
              border: "1px solid #EFF4FC",
              display: "flex",
              alignItems: "center",
              p: "12px",
              gap: "8px",
              position: "relative"
            }}
          >
            {/* 图标 */}
            <Box
              sx={{
                width: "38px",
                height: "38px",
                borderRadius: "44px",
                // paint_65:6961 - 图标背景
                bgcolor: "#EFF4FC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: "8px"
              }}
            >
              <svg width="17" height="14" viewBox="0 0 17 14" fill="none">
                <path
                  d="M16.3307 4.95499L12.5542 1.21329C11.9285 0.593338 10.914 0.593338 10.2883 1.21329L9.1553 2.33581L7.26699 0.464962C6.64138 -0.154987 5.62695 -0.154987 5.00119 0.464962L0.469317 4.95499C-0.156439 5.57494 -0.156439 6.58007 0.469317 7.19998L7.26699 13.935C7.89272 14.555 8.90729 14.555 9.5329 13.935L15.1977 8.3225L16.3307 7.19998C16.9564 6.58003 16.9564 5.57491 16.3307 4.95499ZM13.3095 8.69665L12.9318 9.07085L12.1765 8.32249C11.968 8.11584 11.6298 8.11584 11.4212 8.32249C11.2126 8.52913 11.2126 8.86417 11.4212 9.07085L12.1765 9.81915L11.4212 10.5675L9.91066 9.07085C9.70202 8.86417 9.36394 8.86417 9.1553 9.07085C8.94667 9.27747 8.94667 9.61252 9.1553 9.81915L10.6659 11.3158L9.91066 12.0641L7.64471 9.81917C7.43608 9.61254 7.09799 9.61254 6.88936 9.81917C6.68072 10.0258 6.68072 10.3609 6.88936 10.5675L9.1553 12.8125L8.77767 13.1867C8.56904 13.3933 8.23095 13.3933 8.02231 13.1867L1.22466 6.45166C1.01602 6.245 1.01602 5.90998 1.22466 5.70332L5.7564 1.2133C5.96503 1.00666 6.30313 1.00666 6.51176 1.2133L8.40009 3.08415L7.64473 3.83247C7.01899 4.45242 7.01899 5.45756 7.64473 6.07751L8.40009 6.8258C9.0257 7.44577 10.0401 7.44577 10.6659 6.8258L11.4212 6.07751L13.3095 7.94832C13.518 8.15495 13.518 8.49 13.3095 8.69665ZM15.5753 6.45166L14.4424 7.57418L13.3095 6.45166L11.7988 4.95499C11.5903 4.74835 11.2522 4.74832 11.0436 4.95499L10.6659 5.32914L9.91064 6.0775C9.70201 6.28414 9.36392 6.28414 9.15528 6.0775L8.40007 5.32914C8.19144 5.12251 8.19144 4.78746 8.40007 4.58083L9.15528 3.83247L11.0436 1.96163C11.2521 1.755 11.5903 1.755 11.7988 1.96163L12.5542 2.70995L15.5753 5.70328C15.784 5.90999 15.784 6.245 15.5753 6.45166Z"
                  fill="#1764F9"
                />
              </svg>
            </Box>
            <Box>
              <Typography
                sx={{
                  // font_65:7020 - 标签字体
                  fontSize: "11px",
                  fontWeight: "500",
                  fontFamily: "PingFang SC",
                  // paint_1:0456 - 标签颜色
                  color: "#51678E",
                  mb: "4px"
                }}
              >
                团队总量
              </Typography>
              <Typography
                sx={{
                  // font_65:6993 - 数值字体
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  // paint_65:6968 - 数值颜色
                  color: "#001F2A"
                }}
              >
                {totalMembers}
              </Typography>
            </Box>
          </Box>

          {/* 直推地址 */}
          <Box
            sx={{
              flex: 1,
              height: "65px",
              borderRadius: "8px",
              border: "1px solid #EFF4FC",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              p: "12px",
              position: "relative"
            }}
          >
            {/* 图标 */}
            <Box
              sx={{
                width: "38px",
                height: "38px",
                borderRadius: "44px",
                bgcolor: "#EFF4FC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: "8px"
              }}
            >
              <svg width="16" height="14" viewBox="0 0 16 14" fill="none">
                <path
                  d="M15.9158 4.95499L12.1393 1.21329C11.5136 0.593338 10.4991 0.593338 9.8734 1.21329L8.7404 2.33581L6.85209 0.464962C6.22648 -0.154987 5.21205 -0.154987 4.58629 0.464962L0.054417 4.95499C-0.571259 5.57494 -0.571259 6.58007 0.054417 7.19998L6.85209 13.935C7.47782 14.555 8.49239 14.555 9.118 13.935L14.7828 8.3225L15.9158 7.19998C16.5415 6.58003 16.5415 5.57491 15.9158 4.95499ZM12.8946 8.69665L12.5169 9.07085L11.7616 8.32249C11.553 8.11584 11.2148 8.11584 11.0062 8.32249C10.7976 8.52913 10.7976 8.86417 11.0062 9.07085L11.7616 9.81915L11.0062 10.5675L9.49566 9.07085C9.28702 8.86417 8.94894 8.86417 8.7403 9.07085C8.53167 9.27747 8.53167 9.61252 8.7403 9.81915L10.2509 11.3158L9.49566 12.0641L7.22971 9.81917C7.02108 9.61254 6.68299 9.61254 6.47436 9.81917C6.26572 10.0258 6.26572 10.3609 6.47436 10.5675L8.7403 12.8125L8.36267 13.1867C8.15404 13.3933 7.81595 13.3933 7.60731 13.1867L0.80966 6.45166C0.60102 6.245 0.60102 5.90998 0.80966 5.70332L5.3414 1.2133C5.55003 1.00666 5.88813 1.00666 6.09676 1.2133L7.98509 3.08415L7.22973 3.83247C6.60399 4.45242 6.60399 5.45756 7.22973 6.07751L7.98509 6.8258C8.6107 7.44577 9.6251 7.44577 10.2509 6.8258L11.0062 6.07751L12.8946 7.94832C13.103 8.15495 13.103 8.49 12.8946 8.69665ZM15.1603 6.45166L14.0274 7.57418L12.8946 6.45166L11.3838 4.95499C11.1753 4.74835 10.8372 4.74832 10.6286 4.95499L10.2509 5.32914L9.49564 6.0775C9.28701 6.28414 8.94892 6.28414 8.74028 6.0775L7.98507 5.32914C7.77644 5.12251 7.77644 4.78746 7.98507 4.58083L8.74028 3.83247L10.6286 1.96163C10.8371 1.755 11.1753 1.755 11.3838 1.96163L12.1393 2.70995L15.1603 5.70328C15.369 5.90999 15.369 6.245 15.1603 6.45166Z"
                  fill="#1764F9"
                />
              </svg>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: "500",
                  fontFamily: "PingFang SC",
                  color: "#51678E",
                  mb: "4px"
                }}
              >
                直推地址
              </Typography>
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                {directReferrals}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 团队业绩卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: "#FFFFFF",
          borderRadius: "12px",
          p: "16px",
          mb: "16px"
        }}
      >
        {/* 标题 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            mb: "16px"
          }}
        >
          <Box
            sx={{
              width: "16px",
              height: "16px",
              position: "relative"
            }}
          >
            <Box
              sx={{
                width: "16px",
                height: "16px",
                borderRadius: "2px",
                bgcolor: "#fff",
                position: "relative"
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  top: "3px",
                  left: "3px",
                  width: "10px",
                  height: "10px"
                }}
              >
                <Box
                  sx={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    bgcolor: "#77F1FF",
                    position: "absolute",
                    top: "3px",
                    left: "3px"
                  }}
                />
                <Box
                  sx={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    border: "1px solid #001F2A",
                    position: "absolute",
                    top: 0,
                    left: 0
                  }}
                />
              </Box>
            </Box>
          </Box>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              fontFamily: "PingFang SC",
              color: "#001F2A"
            }}
          >
            团队业绩
          </Typography>
        </Box>

        {/* 数据项 */}
        <Box
          sx={{
            display: "flex",
            gap: "15px",
            flexDirection:"column"
          }}
        >
          {/* 大区 */}
          <Box
            sx={{
              flex: 1,
              height: "86px",
              borderRadius: "8px",
              border: "1px solid #EFF4FC",
              p: "12px",
              position: "relative"
            }}
          >
            <Typography
              sx={{
                // font_1:0628 - 标签字体
                fontSize: "12px",
                fontWeight: "600",
                fontFamily: "PingFang SC",
                color: "#51678E",
                mb: "6px"
              }}
            >
              大区
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: "2px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                {largeAreaMembers}
              </Typography>
              <Typography
                sx={{
                  // font_65:6966 - 单位字体
                  fontSize: "10px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                人
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: "2px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                {/* {parseInt(largeAreaPerformance).toLocaleString()} */}
                {(formatEther(BigInt(parseInt(largeAreaPerformance))))}
              </Typography>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                积分
              </Typography>
            </Box>
          </Box>

          {/* 小区 */}
          <Box
            sx={{
              flex: 1,
              height: "86px",
              borderRadius: "8px",
              border: "1px solid #EFF4FC",
              p: "12px",
              position: "relative"
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: "600",
                fontFamily: "PingFang SC",
                color: "#51678E",
                mb: "6px"
              }}
            >
              小区
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: "2px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                {smallAreaMembers}
              </Typography>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                人
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: "2px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                {parseInt(smallAreaPerformance).toLocaleString()}
              </Typography>
              <Typography
                sx={{
                  fontSize: "10px",
                  fontWeight: "700",
                  fontFamily: "D-DIN Exp",
                  color: "#001F2A"
                }}
              >
                积分
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TeamInfoPage;
