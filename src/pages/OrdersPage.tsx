import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors } from "../theme/colors";

type OrderStatus = "all" | "pending" | "cancelled" | "completed";

interface Order {
  id: number;
  shopName: string;
  shopAvatar?: string;
  status: "pending" | "cancelled" | "completed";
  productImage?: string;
  productName: string;
  productBrand: string;
  productDescription: string;
  price: string;
  discountPercent?: string;
  points?: number;
  pointsType?: "积分" | "积分";
}

const mockOrders: Order[] = [
  {
    id: 1,
    shopName: "大疆商城",
    status: "pending",
    productName: "新品上市官网成品官网成品",
    productBrand: "OPPO",
    productDescription: "这是一个商品简介...",
    price: "100",
    discountPercent: "8%",
    points: 500,
    pointsType: "积分"
  },
  {
    id: 2,
    shopName: "大疆商城",
    status: "completed",
    productName: "新品上市官网成品官网成品",
    productBrand: "OPPO",
    productDescription: "这是一个商品简介...",
    price: "100",
    discountPercent: "8%",
    points: 500,
    pointsType: "积分"
  },
  {
    id: 3,
    shopName: "大疆商城",
    status: "cancelled",
    productName: "新品上市官网成品官网成品",
    productBrand: "OPPO",
    productDescription: "这是一个商品简介...",
    price: "100",
    discountPercent: "8%",
    points: 500,
    pointsType: "积分"
  }
];

const OrdersPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<OrderStatus>("all");

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "待使用";
      case "cancelled":
        return "已取消";
      case "completed":
        return "已完成";
      default:
        return "";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#3F75FF";
      case "cancelled":
      case "completed":
        return "#A4ABB9";
      default:
        return colors.textGray;
    }
  };

  const filteredOrders =
    activeTab === "all"
      ? mockOrders
      : mockOrders.filter((order) => {
          if (activeTab === "pending") return order.status === "pending";
          if (activeTab === "cancelled") return order.status === "cancelled";
          if (activeTab === "completed") return order.status === "completed";
          return true;
        });

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "50px",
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
          mb: "12px"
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
            fontWeight: "600",
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          我的订单
        </Typography>
        <Box />
      </Box>

      {/* 标签栏 */}
      <Box
        sx={{
          position: "relative",
          height: "44px",
          display: "flex",
          alignItems: "center",
          px: "15px",
          mb: "12px"
        }}
      >
        {/* 背景 */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: colors.white,
            opacity: 0.1
          }}
        />

        {/* 标签 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            gap: "12px",
            zIndex: 1
          }}
        >
          {[
            { key: "all", label: "全部" },
            { key: "pending", label: "待使用" },
            { key: "cancelled", label: "待取消" },
            { key: "completed", label: "已完成" }
          ].map((tab) => (
            <Box
              key={tab.key}
              onClick={() => setActiveTab(tab.key as OrderStatus)}
              sx={{
                px: "10px",
                py: "5px",
                borderRadius: "5px",
                bgcolor: activeTab === tab.key ? colors.navText : colors.white,
                color: activeTab === tab.key ? colors.white : colors.textGray,
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s",
                whiteSpace: "nowrap"
              }}
            >
              {tab.label}
            </Box>
          ))}
        </Box>
      </Box>

      {/* 订单列表 */}
      <Box sx={{ px: "15px" }}>
        {filteredOrders.map((order) => (
          <Box
            key={order.id}
            onClick={() => navigate(`/orders/${order.id}`)}
            sx={{
              bgcolor: colors.white,
              borderRadius: "12px",
              p: "16px",
              mb: "12px",
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": {
                opacity: 0.9,
                transform: "translateY(-2px)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
              }
            }}
          >
            {/* 店铺信息和订单状态 */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: "12px"
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
              <Typography
                sx={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: getStatusColor(order.status)
                }}
              >
                {getStatusText(order.status)}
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
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    mb: "4px",
                    flexWrap: "wrap"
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
                      minWidth: 0
                    }}
                  >
                    {order.productName}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: "#010300",
                      flexShrink: 0
                    }}
                  >
                    {order.productBrand} ...
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: colors.textSecondary,
                    mb: "8px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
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
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: "4px" }}
                  >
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
              </Box>
            </Box>

            {/* 积分提示和操作按钮 */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px"
              }}
            >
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
              {order.status === "pending" && (
                <Box
                  onClick={(e) => {
                    e.stopPropagation();
                    // TODO: 实现确认收货逻辑
                    console.log("确认收货", order.id);
                  }}
                  sx={{
                    px: "16px",
                    py: "6px",
                    borderRadius: "5px",
                    bgcolor: "#B0D8FC",
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#273B76",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    whiteSpace: "nowrap",
                    "&:hover": {
                      opacity: 0.8
                    }
                  }}
                >
                  确认收货
                </Box>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default OrdersPage;
