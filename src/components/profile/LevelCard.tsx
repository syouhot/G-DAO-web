import { Box, Typography } from "@mui/material";
import { colors } from "../../theme/colors";
import MyBG from "@/assets/images/profile/MyBG.svg";
import MyLeverIcon from "@/assets/images/profile/MyLever.svg";
import lever1 from "@/assets/images/profile/lever1.svg";
import infoIcon from "@/assets/images/profile/infoIcon.png";

interface LevelCardProps {
  currentLevel: number;
  currentExp: number;
  maxExp: number;
  nextLevelExp: number;
  onTeamDetailClick: () => void;
}

export const LevelCard = ({
  currentLevel,
  currentExp,
  maxExp,
  nextLevelExp,
  onTeamDetailClick
}: LevelCardProps) => {
  const expPercentage = (currentExp / maxExp) * 100;

  return (
    <Box
      sx={{
        mx: "15px",
        mb: "16px",
        position: "relative",
        borderRadius: "8px",
        backgroundImage: `url(${MyBG})`,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        height: "97px"
      }}
    >
      {/* 内容 */}
      <Box sx={{ position: "relative", p: "16px", zIndex: 1 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: "10px",
            mb: "8px"
          }}
        >
          <Typography
            component="img"
            src={MyLeverIcon}
            sx={{
              fontSize: "14px",
              fontWeight: "600"
            }}
          />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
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
                lv.{currentLevel}
              </Typography>
            </Box>
            <Box
              onClick={onTeamDetailClick}
              sx={{
                px: "9px",
                py: "3px",
                borderRadius: "12px",
                bgcolor: "#F9FCFE",
                fontSize: "12px",
                color: "#7299C8",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                position: "absolute",
                right: "16px",
                top: "-10px"
              }}
            >
              团队详情
              <svg width="7" height="4" viewBox="0 0 7 4" fill="none">
                <path
                  d="M0 0L3.5 4L7 0"
                  stroke="#7299C8"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
          </Box>
        </Box>
        <Box
          component="img"
          src={infoIcon}
          sx={{
            position: "absolute",
            right: "22%",
            top: "-10px"
          }}
        />

        {/* 进度条 */}
        <Box sx={{ mb: "8px", width: "260px" }}>
          <Box
            sx={{
              width: "58%",
              height: "2px",
              bgcolor: "#D5E1ED",
              borderRadius: "10px",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <Box
              sx={{
                width: `${expPercentage}%`,
                height: "100%",
                bgcolor: "#7299C8",
                borderRadius: "10px",
                fontWeight: "600",
                fontSize: "10px"
              }}
            />
          </Box>
        </Box>

        {/* 经验值信息 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
        >
          <Typography
            sx={{
              fontSize: "12px",
              color: "#7299C8"
            }}
          >
            {currentExp}/{maxExp}
          </Typography>
          <Typography
            sx={{
              fontSize: "8px",
              color: "#76A3DB"
            }}
          >
            {currentLevel !== 9 ? `还需${nextLevelExp}成长值可升级LV.${currentLevel + 1}` : "已升级至最高等级"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
