import { Box } from "@mui/material";
import { useWallet } from "../hooks/web3";
import { formatAddress } from "../utils/format";
import { AppKitButton } from "@reown/appkit/react";
import { colors } from "../theme/colors";
// import homeLogo from "../assets/images/home-logo.svg";
import homeLogo from "../assets/images/home-logo.svg";

const Header = () => {
  const { address, isConnected } = useWallet();

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: "16px",
        pt: "16px",
        pb: "16px"
      }}
    >
      {/* Logo */}
      <Box
        component="img"
        src={homeLogo}
        alt="Logo"
        sx={{
          height: "30px",
          borderRadius: "9px"
        }}
      />

      {/* 语言切换和地址 */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Box
          component="span"
          sx={{
            fontSize: "14px",
            color: colors.textGray,
            cursor: "pointer"
          }}
        >
          中文
        </Box>
        <Box
          component="span"
          sx={{
            width: "18px",
            height: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {/* 下拉箭头图标 */}
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M4.5 6.75L9 11.25L13.5 6.75"
              stroke={colors.textGray}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Box>
        {isConnected && address ? (
          <Box
            sx={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center"
            }}
          >
            <Box
              component="span"
              sx={{
                fontSize: "14px",
                color: colors.textGray,
                fontFamily: "monospace"
              }}
            >
              {formatAddress(address, 4, 2)}
            </Box>
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                backgroundColor: "transparent",
                zIndex: 1
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  opacity: 0,
                  backgroundColor: "transparent"
                }}
              >
                <AppKitButton />
              </Box>
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <AppKitButton />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Header;

