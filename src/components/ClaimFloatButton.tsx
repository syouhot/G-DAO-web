import { Box } from "@mui/material";
import { colors } from "@/theme/colors";
import rewardAccountIcon from "@/assets/images/home/rewardAccount.svg";

interface ClaimFloatButtonProps {
  onClick: () => void;
  claimableAmount: number; // 可领取总金额（USDT）
}

/**
 * 领取浮窗按钮组件
 * 显示在屏幕右侧，当有可领取内容时显示
 */
export const ClaimFloatButton = ({
  onClick,
  claimableAmount
}: ClaimFloatButtonProps) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        position: "fixed",
        right: "18px",
        bottom: "100px", // 避免与底部导航栏重叠
        width: "60px",
        height: "60px",
        borderRadius: "30px",
        bgcolor: colors.primary,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        zIndex: 1000,
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "scale(1.05)",
          boxShadow: "0 6px 16px rgba(0, 0, 0, 0.2)"
        },
        "&:active": {
          transform: "scale(0.95)"
        }
      }}
    >
      {/* 图标 */}
      <Box
        component="img"
        src={rewardAccountIcon}
        alt="领取"
        sx={{
          width: "28px",
          height: "28px",
          mb: "2px"
        }}
      />
      {/* 金额提示 */}
      <Box
        sx={{
          fontSize: "10px",
          color: colors.white,
          fontWeight: "bold",
          lineHeight: 1
        }}
      >
        ${claimableAmount.toFixed(2)}
      </Box>
    </Box>
  );
};

