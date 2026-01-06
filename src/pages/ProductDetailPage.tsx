import React from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { colors } from '../theme/colors';

const ProductDetailPage = () => {
  const navigate = useNavigate();
  const { shopId, productId } = useParams<{ shopId: string; productId: string }>();

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background: "linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);",
        pb: "50px"
      }}
    >
      {/* 标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          py: "10px",
          px: "15px",
          mb: "20px"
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
            width: "24px",
            height: "24px"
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
            fontWeight: "bold",
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          商品详情
        </Typography>
        <Box />
      </Box>

      {/* 商品图片 */}
      <Box
        sx={{
          width: "100%",
          height: "365px",
          bgcolor: colors.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: "16px",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            bgcolor: colors.gray,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundImage: "url(https://via.placeholder.com/375x375)",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          {/* 商品图片占位 - 实际使用时替换为真实图片 */}
        </Box>
      </Box>

      {/* 商品信息卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "16px"
        }}
      >
        {/* 商品名称 */}
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: "bold",
            color: colors.textDark,
            mb: "12px"
          }}
        >
          新品上市官网成品...
        </Typography>

        {/* 商品描述 */}
        <Typography
          sx={{
            fontSize: "14px",
            color: colors.textSecondary,
            mb: "16px",
            lineHeight: "1.5"
          }}
        >
          【这是一个宠物商品的名称】这是一个详细的商品描述，包含了商品的各种特性和使用方法。
        </Typography>

        {/* 价格和让利 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            mb: "16px",
            flexWrap: "wrap"
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <Box
              sx={{
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                bgcolor: "#FFEA6D",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path
                  d="M3.74214 4.60664Q3.91911 5.18482 4.09102 5.69669L5.83034 5.69669Q5.99213 5.18482 6.1691 4.61137Q6.34607 4.03792 6.51798 3.46919Q6.68989 2.90049 6.83653 2.40286Q6.98315 1.90523 7.08427 1.54503Q7.1854 1.18483 7.22585 1.03319L7.26629 1.04267Q7.24608 1.21327 7.22079 1.4929Q7.19552 1.77252 7.1854 2.08059Q7.17529 2.38862 7.17529 2.64456L7.17529 6L8.70225 6L8.70225 3.97894L10 3.97894L10 2.92576L8.70225 2.92576L8.70225 0L6.03259 0Q5.90113 0.502389 5.73933 1.05688Q5.57754 1.6114 5.42584 2.16113Q5.27416 2.7109 5.15787 3.19432Q5.04158 3.67772 4.99102 4.03792L4.97079 4.03792Q4.92023 3.67772 4.79888 3.18956Q4.67753 2.70141 4.52079 2.15641Q4.36405 1.6114 4.20731 1.05688Q4.05056 0.502389 3.909 0L1.19888 0L1.19888 2.92576L0 2.92576L0 3.97894L1.19888 3.97894L1.19888 6L2.74607 6L2.74607 2.64456Q2.74607 2.38862 2.73595 2.08059Q2.72584 1.77252 2.70563 1.4929Q2.68539 1.21327 2.65507 1.04267L2.69551 1.03319Q2.73595 1.18483 2.83707 1.54503Q2.93821 1.90523 3.07977 2.3981Q3.22136 2.89101 3.39327 3.45971Q3.56518 4.02843 3.74214 4.60664Z"
                  fill={colors.textDark}
                />
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: "20px",
                fontWeight: "bold",
                color: colors.navText
              }}
            >
              100
            </Typography>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "600",
                color: colors.navText
              }}
            >
              {" "}
              Mcoin
            </Typography>
          </Box>

          {/* 让利标签 */}
          <Box
            sx={{
              px: "8px",
              py: "4px",
              borderRadius: "4px",
              background: "linear-gradient(270deg, #FFEE86 0%, #FFF8CE 100%)",
              fontSize: "11px",
              fontWeight: "600",
              color: "#70240A",
              whiteSpace: "nowrap"
            }}
          >
            8% 让利
          </Box>
        </Box>

        {/* 商品详情 */}
        <Box
          sx={{
            pt: "16px",
            borderTop: `1px solid ${colors.gray}`
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark,
              mb: "12px"
            }}
          >
            商品详情
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              color: colors.textSecondary,
              lineHeight: "1.6"
            }}
          >
            这里是商品的详细描述信息，包括商品的特点、规格、使用方法等详细信息。
          </Typography>
        </Box>
      </Box>

      {/* 底部购买按钮 */}
      <Box
        sx={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          bgcolor: colors.white,
          p: "12px 15px",
          boxShadow: "0 -2px 10px rgba(0, 0, 0, 0.1)",
          zIndex: 1000
        }}
      >
        <Box
          onClick={() => {
            navigate(`/shop/${shopId}/product/${productId}/order`);
          }}
          sx={{
            width: "100%",
            height: "48px",
            borderRadius: "24px",
            bgcolor: colors.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": {
              opacity: 0.9
            },
            "&:active": {
              opacity: 0.8
            }
          }}
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: "600",
              color: colors.white
            }}
          >
            立即购买
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default ProductDetailPage;

