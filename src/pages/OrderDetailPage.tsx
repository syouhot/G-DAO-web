import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { colors } from "../theme/colors";

const OrderDetailPage = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const [copied, setCopied] = useState(false);

  // 模拟订单数据
  const order = {
    id: orderId || "1",
    status: "pending", // pending, completed, cancelled
    shopName: "大疆商城",
    shopAvatar: "",
    productName: "新品上市官网成品官网成品",
    productBrand: "OPPO",
    productDescription: "这是一个商品简介...",
    productImage: "",
    price: "100",
    discountPercent: "8%",
    points: 500,
    pointsType: "积分",
    orderNumber: "244566778899077543123445611",
    paymentMethod: "USDT",
    orderTime: "2025-10-20 12:12:12"
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "待使用";
      case "completed":
        return "已完成";
      case "cancelled":
        return "已取消";
      default:
        return "";
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCancel = () => {
    // TODO: 实现取消订单逻辑
    console.log("取消订单", order.id);
  };

  const handleConfirm = () => {
    // TODO: 实现确认收货逻辑
    console.log("确认收货", order.id);
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "100px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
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
            height: "24px",
            zIndex: 1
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
            position: "relative",
            fontSize: "18px",
            fontWeight: "600",
            color: colors.textDark,
            textAlign: "center",
            zIndex: 1
          }}
        >
          {getStatusText(order.status)}
        </Typography>
        <Box />
      </Box>

      {/* 订单卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "12px",
          p: "16px",
          mb: "16px"
        }}
      >
        {/* 店铺信息 */}
        <Box
          sx={{ display: "flex", alignItems: "center", gap: "8px", mb: "12px" }}
        >
          {/* 店铺头像 */}
          <Box
            sx={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              bgcolor: colors.gray,
              flexShrink: 0,
              overflow: "hidden"
            }}
          >
            {/* 头像占位 */}
          </Box>
          <Typography
            sx={{
              fontSize: "12px",
              fontWeight: "600",
              color: colors.navText
            }}
          >
            {order.shopName}
          </Typography>
        </Box>

        {/* 商品信息 */}
        <Box sx={{ display: "flex", gap: "12px", mb: "12px" }}>
          {/* 商品图片 */}
          <Box
            sx={{
              width: "75px",
              height: "75px",
              borderRadius: "10px",
              bgcolor: colors.gray,
              flexShrink: 0,
              overflow: "hidden"
            }}
          >
            {/* 商品图片占位 */}
          </Box>

          {/* 商品详情 */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: "4px"
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                flexWrap: "wrap",
                width: "100%",
                minWidth: 0
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  color: "#010300",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  flex: 1,
                  minWidth: 0,
                  maxWidth: "100%"
                }}
              >
                {order.productName}
              </Typography>
            </Box>
            <Typography
              sx={{
                fontSize: "12px",
                color: colors.textSecondary,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
                maxWidth: "100%"
              }}
            >
              {order.productDescription}
            </Typography>

            {/* 价格和让利 */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap"
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <Box
                  sx={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    bgcolor: colors.gray,
                    flexShrink: 0
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: "bold",
                    color: colors.navText
                  }}
                >
                  {order.price}
                </Typography>
              </Box>
              {order.discountPercent && (
                <Box
                  sx={{
                    px: "4px",
                    py: "2px",
                    borderRadius: "4px",
                    background:
                      "linear-gradient(270deg, #FFEE86 0%, #FFF8CE 100%)",
                    fontSize: "9.6px",
                    fontWeight: "600",
                    color: "#70240A",
                    whiteSpace: "nowrap"
                  }}
                >
                  {order.discountPercent} 让利
                </Box>
              )}
            </Box>
            {/* 积分提示 */}
            {order.points && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "11px",
                    color: "#A4ABB9"
                  }}
                >
                  确认收货后可获得{order.points}
                  {order.pointsType}
                </Typography>
                <Box
                  sx={{
                    px: "4.8px",
                    py: "2.4px",
                    borderRadius: "2.9px",
                    background:
                      "linear-gradient(112deg, #F9A719 0%, #FF6A1A 95%)",
                    fontSize: "8px",
                    fontWeight: "600",
                    color: colors.white,
                    whiteSpace: "nowrap"
                  }}
                >
                  {order.points}
                  {order.pointsType}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {/* 订单详情卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "8px",
          p: "16px",
          mb: "16px"
        }}
      >
        <Typography
          sx={{
            fontSize: "12px",
            fontWeight: "600",
            color: colors.navText,
            mb: "16px"
          }}
        >
          订单详情
        </Typography>

        {/* 订单编号 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "14px",
            mb: "10px"
          }}
        >
          <Typography
            sx={{
              fontSize: "11px",
              color: colors.textSecondary,
              width: "44px",
              flexShrink: 0
            }}
          >
            订单编号
          </Typography>
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minWidth: 0
            }}
          >
            <Typography
              sx={{
                fontSize: "11px",
                color: colors.textSecondary,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                flex: 1
              }}
            >
              {order.orderNumber}
            </Typography>
            <Box
              onClick={handleCopy}
              sx={{
                fontSize: "11px",
                color: colors.textSecondary,
                cursor: "pointer",
                flexShrink: 0,
                "&:hover": {
                  opacity: 0.8
                }
              }}
            >
              {copied ? "已复制" : "复制"}
            </Box>
          </Box>
        </Box>

        {/* 支付方式 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "14px",
            mb: "10px"
          }}
        >
          <Typography
            sx={{
              fontSize: "11px",
              color: colors.textSecondary,
              width: "44px",
              flexShrink: 0
            }}
          >
            支付方式
          </Typography>
          <Typography
            sx={{
              fontSize: "11px",
              color: colors.textSecondary,
              flex: 1
            }}
          >
            {order.paymentMethod}
          </Typography>
        </Box>

        {/* 下单时间 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            justifyContent: "space-between"
          }}
        >
          <Typography
            sx={{
              fontSize: "11px",
              color: colors.textSecondary,
              width: "44px",
              flexShrink: 0
            }}
          >
            下单时间
          </Typography>
          <Typography
            sx={{
              fontSize: "11px",
              color: colors.textSecondary,
              flex: 1
            }}
          >
            {order.orderTime}
          </Typography>
        </Box>
      </Box>

      {/* 底部操作按钮 */}
      {order.status === "pending" && (
        <Box
          sx={{
            position: "fixed",
            bottom: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "100%",
            maxWidth: "100%",
            bgcolor: colors.white,
            p: "12px 15px",
            boxShadow: "0 -2px 10px rgba(0, 0, 0, 0.1)",
            zIndex: 1000,
            display: "flex",
            gap: "12px"
          }}
        >
          {/* 取消订单按钮 */}
          <Box
            onClick={handleCancel}
            sx={{
              flex: 1,
              height: "35px",
              borderRadius: "8px",
              bgcolor: "#E0EDFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": {
                opacity: 0.8
              }
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: "600",
                color: "#273B76"
              }}
            >
              取消订单
            </Typography>
          </Box>

          {/* 确认收货按钮 */}
          <Box
            onClick={handleConfirm}
            sx={{
              flex: 1.5,
              height: "35px",
              borderRadius: "8px",
              bgcolor: "#B0D8FC",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": {
                opacity: 0.8
              }
            }}
          >
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: "600",
                color: "#273B76"
              }}
            >
              确认收货
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default OrderDetailPage;
