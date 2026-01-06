import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors } from "../../theme/colors";
import cardBg from "@/assets/images//card_bg.png";

interface OrderStatusItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}

interface OrderCardProps {
  orderStatuses: OrderStatusItem[];
  onNavigate: (path: string) => void;
}

export const OrderCard = ({ orderStatuses, onNavigate }: OrderCardProps) => {
  const navigate = useNavigate();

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
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "16px"
        }}
      >
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: "600",
            color: colors.textDark
          }}
        >
          我的订单
        </Typography>
        <Box
          onClick={() => navigate("/orders")}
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
            全部订单
          </Typography>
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

      {/* 订单状态 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: "50px",
          px: "4px"
        }}
      >
        {orderStatuses.map((item) => (
          <Box
            key={item.id}
            onClick={() => {
              if (item.path) {
                onNavigate(item.path);
              }
            }}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              cursor: item.path ? "pointer" : "default",
              transition: "all 0.2s",
              "&:hover": item.path ? { opacity: 0.8 } : {}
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
                justifyContent: "center",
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
