import { Box, Typography, InputBase } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { colors } from "../theme/colors";
import discountsBg from "../assets/images/home/discounts.png";
import shop1 from "../assets/images/mock/shop1.png";
import shop2 from "../assets/images/mock/shop2.png";
import shop3 from "../assets/images/mock/shop3.png";
import shop4 from "../assets/images/mock/shop4.png";
import shop5 from "../assets/images/mock/shop5.png";

// 分类类型常量
const CATEGORY_KEYS = {
  SHOP: "shop",
  PRODUCT: "product"
} as const;

// 分类显示文本映射
const CATEGORY_LABELS = {
  [CATEGORY_KEYS.SHOP]: "热门店铺",
  [CATEGORY_KEYS.PRODUCT]: "热门好物"
} as const;

type CategoryKey = typeof CATEGORY_KEYS[keyof typeof CATEGORY_KEYS];

interface ShopCard {
  id: number;
  name: string;
  sales: string;
  discount: string;
  rank?: number;
  isMetaKeyActive?: boolean;
  rating: number;
  isFeatured?: boolean;
  imageUrl?: string;
}

interface ProductCard {
  id: number;
  title: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  discount: string;
  discountPercent: string;
  imageUrl?: string;
}

// 使用 HomePage 的 featuredShops 数据作为 mock
const featuredShops = [
  { id: 1, name: "飞马黄金专卖店", image: shop1 },
  { id: 2, name: "可力倍旗舰店", image: shop2 },
  { id: 3, name: "中华康灸直营店", image: shop3 },
  { id: 4, name: "泰皇肌密", image: shop4 },
  { id: 5, name: "肉苁蓉", image: shop5 }
];

// 将 featuredShops 转换为 ShopCard 格式，添加必要的 mock 数据
const mockShops: ShopCard[] = featuredShops.map((shop, index) => {
  // 为每个店铺生成固定的 mock 数据
  const mockData = [
    { sales: "15日售1173+", discount: "8%", rating: 5 },
    { sales: "12日售856+", discount: "12%", rating: 5 },
    { sales: "18日售2341+", discount: "10%", rating: 4 },
    { sales: "10日售623+", discount: "15%", rating: 4 },
    { sales: "20日售1892+", discount: "9%", rating: 5 }
  ];
  
  return {
    id: shop.id,
    name: shop.name,
    sales: mockData[index]?.sales || "15日售1000+",
    discount: mockData[index]?.discount || "10%",
    rank: index + 1,
    isMetaKeyActive: true,
    rating: mockData[index]?.rating || 4,
    isFeatured: index < 3, // 前3个为精选
    imageUrl: shop.image
  };
});

const mockProducts: ProductCard[] = [
  {
    id: 1,
    title: "新品上市官网成品",
    subtitle: "OPPO K13S 5G 官方成",
    price: 99.5,
    originalPrice: 124,
    discount: "折扣",
    discountPercent: "5%"
  },
  {
    id: 2,
    title: "新品上市官网成品",
    subtitle: "OPPO K13S 5G 官方成",
    price: 99.5,
    originalPrice: 124,
    discount: "折扣",
    discountPercent: "5%"
  },
  {
    id: 3,
    title: "新品上市官网成品",
    subtitle: "OPPO K13S 5G 官方成",
    price: 99.5,
    originalPrice: 124,
    discount: "折扣",
    discountPercent: "5%"
  },
  {
    id: 4,
    title: "新品上市官网成品",
    subtitle: "OPPO K13S 5G 官方成",
    price: 99.5,
    originalPrice: 124,
    discount: "折扣",
    discountPercent: "5%"
  }
];

const ShopPage = () => {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(CATEGORY_KEYS.SHOP);
  const [selectedSort, setSelectedSort] = useState("综合推荐");

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "50px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 搜索框和分类标签 */}
      <Box
        sx={{
          px: "15px",
          pt: "16px",
          pb: "12px",
          display: "flex",
          alignItems: "center",
          gap: "20px"
        }}
      >
        {/* 分类标签 */}
        <Box
          sx={{
            display: "flex",
            gap: "20px",
            flexShrink: 0,
            alignItems: "self-end"
          }}
        >
          {(Object.values(CATEGORY_KEYS) as CategoryKey[]).map((key) => (
            <Box
              key={key}
              onClick={() => setSelectedCategory(key)}
              sx={{
                color: selectedCategory === key ? colors.textDark : "#51678E",
                fontSize: selectedCategory === key ? "16px" : "14px",
                fontWeight: selectedCategory === key ? "bold" : "normal",
                whiteSpace: "nowrap",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {CATEGORY_LABELS[key]}
            </Box>
          ))}
        </Box>

        {/* 搜索框 */}
        <Box
          onClick={() => navigate("/search")}
          sx={{
            bgcolor: colors.white,
            borderRadius: "8px",
            px: "10px",
            py: "6px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flex: 1,
            cursor: "pointer"
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle
              cx="8"
              cy="8"
              r="6"
              stroke={colors.textGray}
              strokeWidth="1.5"
              fill="none"
            />
            <path
              d="M13 13L16 16"
              stroke={colors.textGray}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <InputBase
            placeholder="搜索店铺、商品"
            readOnly
            sx={{
              flex: 1,
              fontSize: "14px",
              color: colors.textGray,
              cursor: "pointer",
              "&::placeholder": {
                color: colors.textGray,
                opacity: 0.6
              }
            }}
          />
        </Box>
      </Box>

      {/* 排序标签切换 */}
      <Box
        sx={{
          px: "15px",
          pb: "12px",
          display: "flex",
          gap: "12px",
          overflowX: "auto",
          "&::-webkit-scrollbar": {
            display: "none"
          },
          scrollbarWidth: "none"
        }}
      >
        {["综合推荐", "最新热门", "星级评分", "销量", "好评量"].map((tag) => (
          <Box
            key={tag}
            onClick={() => setSelectedSort(tag)}
            sx={{
              px: "16px",
              py: "6px",
              borderRadius: "5px",
              background: selectedSort === tag ? "#FDEFE4" : "#fff",
              border: selectedSort === tag ? "0.5px solid #FFDEC4" : "none",
              color: selectedSort === tag ? colors.orange : "#51678E",
              fontSize: "12px",
              fontWeight: selectedSort === tag ? "bold" : "normal",
              whiteSpace: "nowrap",
              cursor: "pointer",
              transition: "all 0.2s",
              flexShrink: 0
            }}
          >
            {tag}
          </Box>
        ))}
      </Box>

      {/* 店铺列表或商品列表 */}
      {selectedCategory === CATEGORY_KEYS.SHOP ? (
        <Box sx={{ px: "15px" }}>
          {mockShops.map((shop) => (
            <Box
              key={shop.id}
              onClick={() => navigate(`/shop/${shop.id}`)}
              sx={{
                bgcolor: colors.white,
                borderRadius: "14px",
                p: "12px",
                mb: "12px",
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "20px",
                cursor: "pointer",
                transition: "all 0.2s",
                minHeight: "100px"
              }}
            >
              {/* 店铺图片和标签 */}
              <Box sx={{ position: "relative", width: "77px" }}>
                <Box
                  sx={{
                    width: "100%",
                    height: "77px",
                    borderRadius: "12px",
                    bgcolor: colors.gray,
                    position: "relative",
                    overflow: "hidden",
                    backgroundImage: shop.imageUrl ? `url(${shop.imageUrl})` : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center"
                  }}
                >
                  {/* 精选标签 */}
                  {shop.isFeatured && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: "0px",
                        left: "0px",
                        width: "35px",
                        height: "16px",
                        borderRadius: "4px",
                        bgcolor: colors.blue,
                        fontSize: "8px",
                        textAlign: "center",
                        lineHeight: "16px",
                        color: colors.white,
                        fontWeight: "500",
                        zIndex: 1
                      }}
                    >
                      精选
                    </Box>
                  )}
                </Box>
              </Box>

              {/* 店铺信息 */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  justifyContent: "flex-start",
                  minHeight: "75px"
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px"
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "16px",
                      fontWeight: "bold",
                      color: colors.textDark
                    }}
                  >
                    {shop.name}
                  </Typography>
                  {/* 让利标签 */}
                  <Box
                    sx={{
                      width: "50px",
                      height: "20px",
                      color: "50px",
                      borderRadius: "4px",
                      backgroundImage: `url(${discountsBg})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      fontSize: "11px",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                      fontWeight: "500"
                    }}
                  >
                    {shop.discount} 让利
                  </Box>
                </Box>
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.textSecondary
                  }}
                >
                  {shop.sales}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            px: "15px",
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "15px"
          }}
        >
          {mockProducts.map((product) => (
            <Box
              key={product.id}
              onClick={() => navigate(`/shop/1/product/${product.id}`)}
              sx={{
                bgcolor: colors.white,
                borderRadius: "13.22px",
                overflow: "hidden",
                cursor: "pointer",
                transition: "all 0.2s",
                position: "relative"
              }}
            >
              {/* 商品图片区域 */}
              <Box
                sx={{
                  width: "100%",
                  height: "144px",
                  position: "relative",
                  bgcolor: colors.gray,
                  overflow: "hidden"
                }}
              >
                {/* 折扣标签 */}
                <Box
                  sx={{
                    position: "absolute",
                    top: "10px",
                    left: "10px",
                    width: "32px",
                    height: "16px",
                    borderRadius: "2.64px",
                    bgcolor: "#3D3D3D",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 2
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "9.6px",
                      color: "#FBF7AF",
                      fontWeight: "500"
                    }}
                  >
                    {product.discount}
                  </Typography>
                </Box>

                {/* 让利标签 */}
                <Box
                  sx={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    width: "40px",
                    height: "18px",
                    borderRadius: "16px",
                    background: "linear-gradient(270deg, #FFEE86 0%, #FFF8CE 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 2
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: "#70240A",
                      fontWeight: "bold",
                      textDecoration: "line-through",
                      textDecorationColor: "#70240A"
                    }}
                  >
                    {product.discountPercent}
                  </Typography>
                </Box>
              </Box>

              {/* 商品信息 */}
              <Box sx={{ p: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                {/* 商品标题 */}
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.textDark,
                    fontWeight: "500",
                    lineHeight: "20px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical"
                  }}
                >
                  {product.title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.textDark,
                    fontWeight: "500",
                    lineHeight: "20px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}
                >
                  {product.subtitle}
                </Typography>

                {/* 价格信息 */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    mt: "4px"
                  }}
                >
                  {/* 现价 */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Box
                      sx={{
                        width: "14px",
                        height: "14px",
                        borderRadius: "50%",
                        bgcolor: colors.gray,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <svg
                        width="8.57"
                        height="12"
                        viewBox="0 0 8.57 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M5.42562 1.69251L5.42562 0L3.61711 0L3.61711 1.61684C2.68218 1.67294 1.91644 1.88412 1.30876 2.27008C0.571429 2.69406 0.221198 3.2974 0.221198 4.08013C0.221198 4.81393 0.589862 5.38467 1.32719 5.79234C1.78802 6.05325 2.58065 6.29785 3.70507 6.52614C4.6636 6.72182 5.29032 6.86858 5.58525 6.99904C6.13825 7.22733 6.41475 7.53716 6.41475 7.92852C6.41475 8.61341 5.67742 8.97215 4.20277 8.97215C3.5023 8.97215 3.00461 8.85801 2.69124 8.66232C2.37788 8.43403 2.15668 8.05898 2.04608 7.52085L0 7.52085C0.185273 9.32376 1.38629 10.3098 3.61711 10.4665L3.61711 12L5.42562 12L5.42562 10.4326C7.51898 10.2109 8.57143 9.33273 8.57143 7.79807C8.57143 7.04796 8.18433 6.44461 7.42857 6.02063C6.91244 5.7108 6.10138 5.4499 5.03226 5.2216C4.07373 5.00961 3.447 4.84655 3.13364 4.7324C2.61751 4.53672 2.37788 4.29212 2.37788 4.03121C2.37788 3.70507 2.52535 3.47678 2.85714 3.33002C3.13364 3.18326 3.5576 3.11803 4.1106 3.11803C4.75576 3.11803 5.23502 3.19956 5.54839 3.37894C5.84332 3.54201 6.06452 3.85183 6.21198 4.27581L8.25806 4.27581C8.07788 2.81463 7.12709 1.9594 5.42562 1.69251Z"
                          fill={colors.orange}
                        />
                      </svg>
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "20px",
                        fontWeight: "bold",
                        color: colors.orange,
                        fontFamily: "D-DIN, sans-serif"
                      }}
                    >
                      {product.price}
                    </Typography>
                  </Box>

                  {/* 原价 */}
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: "#BCBFCA",
                      textDecoration: "line-through",
                      fontFamily: "D-DIN, sans-serif",
                      fontWeight: "bold"
                    }}
                  >
                    {product.originalPrice}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ShopPage;
