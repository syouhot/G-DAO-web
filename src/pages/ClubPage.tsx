import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { colors } from "../theme/colors";
import { hotGroups } from "./HomePage";

// 模拟我的群组数据（保持原有结构，用于"我的群组"标签页）
interface GroupData {
  id: string;
  name: string;
  description: string;
  heat: number;
  members: number;
  avatars: string[]; // 头像URL数组，最多4个
}

// 模拟我的群组数据
const mockMyGroups: GroupData[] = [
  {
    id: "my1",
    name: "我的群组 A",
    description: "这是我自己创建的群组",
    heat: 56789,
    members: 456,
    avatars: [
      "https://image-resource.mastergo.com/57183706401885/122241095162241/a53ed953af9fe878b87a02ef9fd53000504a0a61815a-eVGsEF_fw1200.webp",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/d265502d3d10498c6f4d541d7736a72b.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/0b92c89cb1c79af326fe2b61a3d520a0.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/9b33a75b18737434d26c3657774d6cb5.jpeg"
    ]
  },
  {
    id: "my2",
    name: "我的群组 B",
    description: "和朋友一起的群组",
    heat: 34567,
    members: 234,
    avatars: [
      "https://image-resource.mastergo.com/57183706401885/122241095162241/a53ed953af9fe878b87a02ef9fd53000504a0a61815a-eVGsEF_fw1200.webp",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/d265502d3d10498c6f4d541d7736a72b.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/0b92c89cb1c79af326fe2b61a3d520a0.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/9b33a75b18737434d26c3657774d6cb5.jpeg"
    ]
  },
  {
    id: "my3",
    name: "我的群组 C",
    description: "工作交流群",
    heat: 23456,
    members: 789,
    avatars: [
      "https://image-resource.mastergo.com/57183706401885/122241095162241/a53ed953af9fe878b87a02ef9fd53000504a0a61815a-eVGsEF_fw1200.webp",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/d265502d3d10498c6f4d541d7736a72b.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/0b92c89cb1c79af326fe2b61a3d520a0.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/9b33a75b18737434d26c3657774d6cb5.jpeg"
    ]
  },
  {
    id: "my4",
    name: "我的群组 D",
    description: "兴趣爱好分享",
    heat: 45678,
    members: 567,
    avatars: [
      "https://image-resource.mastergo.com/57183706401885/122241095162241/a53ed953af9fe878b87a02ef9fd53000504a0a61815a-eVGsEF_fw1200.webp",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/d265502d3d10498c6f4d541d7736a72b.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/0b92c89cb1c79af326fe2b61a3d520a0.jpeg",
      "https://image-resource.mastergo.com/57183706401885/122241095162241/9b33a75b18737434d26c3657774d6cb5.jpeg"
    ]
  }
];

// 群组头像网格组件（用于"我的群组"标签页）
const GroupAvatarGrid = ({ avatars }: { avatars: string[] }) => {
  const displayAvatars = avatars.slice(0, 4);

  return (
    <Box
      sx={{
        width: "50px",
        height: "50px",
        borderRadius: "25px",
        overflow: "hidden",
        position: "relative",
        bgcolor: colors.gray
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 0
        }}
      >
        {displayAvatars.map((avatar, index) => (
          <Box
            key={index}
            sx={{
              width: "100%",
              height: "100%",
              overflow: "hidden",
              position: "relative"
            }}
          >
            <Box
              component="img"
              src={avatar}
              alt={`Avatar ${index + 1}`}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                position: "absolute",
                top: 0,
                left: 0
              }}
              onError={(e) => {
                // 如果图片加载失败，显示占位符
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
              }}
            />
            {!displayAvatars[index] && (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  bgcolor: colors.gray
                }}
              />
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// 我的群组卡片组件（保持原有样式，用于"我的群组"标签页）
const MyGroupCard = ({ group }: { group: GroupData }) => {
  return (
    <Box
      sx={{
        width: "100%",
        height: "74px",
        borderRadius: "12px",
        p: "12px",
        mb: "12px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        position: "relative",
        cursor: "pointer",
        transition: "all 0.2s",
        "&:hover": {
          "&::before": {
            opacity: 0.3
          }
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          bgcolor: colors.white,
          borderRadius: "12px",
          opacity: 0.2,
          zIndex: 0
        }
      }}
    >
      {/* 群组头像 */}
      <Box sx={{ position: "relative", zIndex: 1 }}>
        <GroupAvatarGrid avatars={group.avatars} />
      </Box>

      {/* 群组信息 */}
      <Box sx={{ flex: 1, minWidth: 0, position: "relative", zIndex: 1 }}>
        {/* 群组名称和热度 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: "8px"
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark,
              fontFamily: "PingFang SC"
            }}
          >
            {group.name}
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            {/* 火焰图标 */}
            <Box
              sx={{
                width: "14px",
                height: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <svg
                width="10"
                height="12"
                viewBox="0 0 10 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8.36641 2.66697C6.76466 3.14662 6.4714 4.50625 6.57472 5.36981C5.43206 3.95955 5.47898 2.33725 5.47898 0C1.81427 1.45086 2.66654 5.634 2.55694 6.9043C1.63517 6.11215 1.461 4.21941 1.461 4.21941C0.487934 4.74514 0 6.14916 0 7.28803C0 10.042 2.12598 12.2745 4.74847 12.2745C7.37095 12.2745 9.49693 10.042 9.49693 7.28803C9.49693 5.65137 8.35255 4.89639 8.36641 2.66697Z"
                  fill={colors.orange}
                />
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "bold",
                color: colors.orange,
                fontFamily: "D-DIN"
              }}
            >
              {group.heat.toLocaleString()}
            </Typography>
          </Box>
        </Box>

        {/* 群组描述和成员数 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Typography
            sx={{
              fontSize: "12px",
              color: colors.textSecondary,
              fontFamily: "PingFang SC"
            }}
          >
            {group.description}
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "2px"
            }}
          >
            <Typography
              sx={{
                fontSize: "11px",
                fontWeight: "bold",
                color: colors.textSecondary,
                fontFamily: "D-DIN"
              }}
            >
              {group.members.toLocaleString()}
            </Typography>
            <Typography
              sx={{
                fontSize: "10px",
                fontWeight: "600",
                color: colors.textSecondary,
                fontFamily: "PingFang SC"
              }}
            >
              人
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

const ClubPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"hot" | "mine">("hot");
  const [activeCategory, setActiveCategory] = useState<"city" | "official">(
    "city"
  );

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "50px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 顶部标题区域 */}
      <Box
        sx={{
          width: "100%",
          position: "relative",
          pt: "20px",
          mb: "0px"
        }}
      >
        {/* 标题内容 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            px: "15px",
            height: "100%"
          }}
        >
          <Box
            onClick={() => setActiveTab("hot")}
            sx={{
              px: "10px",
              py: "5px",
              borderRadius: "5px",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <Typography
              sx={{
                fontSize: activeTab == "hot" ? "16px" : "14px",
                fontWeight: "600",
                color: activeTab !== "hot" ? colors.tagText : colors.textDark,
                fontFamily: "PingFang SC"
              }}
            >
              热门群组
            </Typography>
          </Box>
          <Box
            onClick={() => setActiveTab("mine")}
            sx={{
              px: "10px",
              py: "5px",
              borderRadius: "5px",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <Typography
              sx={{
                fontSize: activeTab == "mine" ? "16px" : "14px",
                fontWeight: "600",
                color: activeTab !== "mine" ? colors.tagText : colors.textDark,
                fontFamily: "PingFang SC"
              }}
            >
              我的群组
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 标签栏 */}
      <Box
        sx={{
          width: "100%",
          height: "44px",
          position: "relative",
          mb: "0px"
        }}
      >
        {/* 标签内容 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            px: "15px",
            py: "8px",
            height: "100%"
          }}
        >
          <Box
            onClick={() => setActiveCategory("city")}
            sx={{
              px: "10px",
              py: "5px",
              borderRadius: "5px",
              bgcolor: activeCategory === "city" ? colors.tagBg : colors.white,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                color:
                  activeCategory === "city" ? colors.tagText : colors.textDark,
                fontFamily: "PingFang SC"
              }}
            >
              同城交流
            </Typography>
          </Box>
          <Box
            onClick={() => setActiveCategory("official")}
            sx={{
              px: "10px",
              py: "5px",
              borderRadius: "5px",
              bgcolor:
                activeCategory === "official" ? colors.tagBg : colors.white,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: "600",
                color:
                  activeCategory === "official"
                    ? colors.textDark
                    : colors.textGray,
                fontFamily: "PingFang SC"
              }}
            >
              官方群组
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 群组列表 */}
      <Box
        sx={{
          px: "18px",
          pt: "16px"
        }}
      >
        {activeTab === "hot" ? (
          // 热门群组 - 使用HomePage的UI样式
          hotGroups.map((group) => (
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
          ))
        ) : (
          // 我的群组 - 保持原有样式
          mockMyGroups.map((group) => (
            <MyGroupCard key={group.id} group={group} />
          ))
        )}
      </Box>
    </Box>
  );
};

export default ClubPage;
