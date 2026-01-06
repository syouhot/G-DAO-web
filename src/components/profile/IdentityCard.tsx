import { Box, Typography } from "@mui/material";
import { colors } from "../../theme/colors";
import cardBg from "@/assets/images//card_bg.png";

interface IdentityItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

interface IdentityCardProps {
  identities: IdentityItem[];
  onNavigate: (path: string, label: string) => void;
}

export const IdentityCard = ({ identities, onNavigate }: IdentityCardProps) => {
  return (
    <Box
      sx={{
        mx: "15px",
        bgcolor: colors.white,
        borderRadius: "20px",
        p: "16px",
        mb: "16px",
          backgroundImage: `url(${cardBg})`,
                  backgroundSize: "cover",
                  backgroundRepeat: "no-repeat",
      }}
    >
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: "600",
          color: colors.textDark,
          mb: "16px"
        }}
      >
        我的身份
      </Typography>

      {/* 身份列表 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        {identities.map((item) => (
          <Box
            key={item.id}
            onClick={() => {
              onNavigate(item.path, item.label);
            }}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": {
                opacity: 0.8
              }
            }}
          >
            <Box
              sx={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                bgcolor: "rgba(238, 240, 245, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {item.icon}
            </Box>
            <Typography
              sx={{
                fontSize: "12px",
                color: colors.textDark
              }}
            >
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
