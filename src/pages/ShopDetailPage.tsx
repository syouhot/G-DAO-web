import React from 'react';
import { Box, Typography, InputBase } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { colors } from '../theme/colors';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  discount?: boolean;
  discountPercent?: string;
  imageUrl?: string;
}

const mockProducts: Product[] = [
  {
    id: 1,
    name: '新品上市官网成品...',
    description: '【这是一个宠物商品的名称】...',
    price: '100',
    discount: true,
    discountPercent: '8%',
  },
  {
    id: 2,
    name: '新品上市官网成品...',
    description: '【这是一个宠物商品的名称】...',
    price: '100',
    discount: true,
    discountPercent: '8%',
  },
  {
    id: 3,
    name: '新品上市官网成品...',
    description: '【这是一个宠物商品的名称】...',
    price: '100',
    discount: true,
    discountPercent: '8%',
  },
  {
    id: 4,
    name: '新品上市官网成品...',
    description: '【这是一个宠物商品的名称】...',
    price: '100',
    discount: true,
    discountPercent: '8%',
  },
  {
    id: 5,
    name: '新品上市官网成品...',
    description: '【这是一个宠物商品的名称】...',
    price: '100',
    discount: true,
    discountPercent: '8%',
  },
];

const categories = [
  '推荐',
  '邮电超市卡',
  '生鲜鸡蛋',
  '酒水饮料',
  '优选大米',
  '南粉北面',
  '食用油',
  '抽纸卷纸',
  '厨房用品',
];

const ShopDetailPage = () => {
  const navigate = useNavigate();
  const { id: shopId } = useParams<{ id: string }>();
  const [selectedCategory, setSelectedCategory] = React.useState('推荐');

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        pb: '50px',
      }}
    >
      {/* 标题栏 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          py: '10px',
          px: '15px',
          mb: '12px'
        }}
      >
        {/* 返回按钮 */}
        <Box
          onClick={() => navigate(-1)}
          sx={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px'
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
            fontSize: '18px',
            fontWeight: 'bold',
            color: colors.textDark,
            textAlign: 'center'
          }}
        >
          大疆商城
        </Typography>
        <Box/>
      </Box>

      {/* 搜索框 */}
      <Box
        sx={{
          px: '15px',
          mb: '12px',
        }}
      >
        <Box
          sx={{
            bgcolor: colors.white,
            borderRadius: '8px',
            px: '10px',
            py: '5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            position: 'relative',
          }}
        >
          <Box
            sx={{
              width: '12px',
              height: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle
                cx="5"
                cy="5"
                r="4"
                stroke="#A4ABB9"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M8 8L10 10"
                stroke="#A4ABB9"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Box>
          <InputBase
            placeholder="搜索店铺、商品"
            sx={{
              flex: 1,
              fontSize: '11px',
              color: '#A4ABB9',
              '&::placeholder': {
                color: '#A4ABB9',
                opacity: 1,
              },
            }}
          />
          <Box
            sx={{
              px: '14px',
              py: '4px',
              borderRadius: '5px',
              bgcolor: '#B0D8FC',
              fontSize: '12px',
              color: '#273B76',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            搜索
          </Box>
        </Box>
      </Box>

      {/* 内容区域 */}
      <Box sx={{ display: 'flex', gap: '0px' }}>
        {/* 左侧分类菜单 */}
        <Box
          sx={{
            width: '82px',
            bgcolor: '#E5E8EE',
            borderRadius: '8px',
            ml: '0px',
            py: '11px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '32px',
            flexShrink: 0,
            position: 'relative',
          }}
        >
          {categories.map((category, index) => (
            <Box
              key={category}
              onClick={() => setSelectedCategory(category)}
              sx={{
                fontSize: '12px',
                color: colors.textDark,
                cursor: 'pointer',
                textAlign: 'center',
                fontWeight: selectedCategory === category ? '600' : 'normal',
                opacity: selectedCategory === category ? 1 : 0.7,
                transition: 'all 0.2s',
                position: 'relative',
                px: '8px',
                py: '4px',
                borderRadius: '4px',
                bgcolor: selectedCategory === category ? colors.white : 'transparent',
                '&:hover': {
                  opacity: 1,
                },
              }}
            >
              {category}
            </Box>
          ))}
        </Box>

        {/* 右侧商品列表 */}
        <Box
          sx={{
            flex: 1,
            px: '15px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {mockProducts.map((product) => (
            <Box
              key={product.id}
              onClick={() => navigate(`/shop/${shopId}/product/${product.id}`)}
              sx={{
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  opacity: 0.9,
                },
              }}
            >
              {/* 商品图片 */}
              <Box
                sx={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '8px',
                  bgcolor: colors.gray,
                  flexShrink: 0,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* 折扣标签 */}
                {product.discount && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '3px',
                      left: '3px',
                      px: '6px',
                      py: '3px',
                      borderRadius: '2.6px',
                      bgcolor: '#010300',
                      fontSize: '9.6px',
                      color: '#FFFEF1',
                      fontWeight: '500',
                      zIndex: 1,
                    }}
                  >
                    折扣
                  </Box>
                )}
              </Box>

              {/* 商品信息 */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#010300',
                    mb: '6px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {product.name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '12px',
                    color: '#A4ABB9',
                    mb: '8px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {product.description}
                </Typography>

                {/* 价格和让利 */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', mb: '8px', flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Box
                      sx={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        bgcolor: '#FFEA6D',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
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
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: colors.navText,
                      }}
                    >
                      {product.price}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '12px',
                        fontWeight: '600',
                        color: colors.navText,
                      }}
                    >
                      {' '}Mcoin
                    </Typography>
                  </Box>

                  {/* 让利标签 */}
                  {product.discountPercent && (
                    <Box
                      sx={{
                        px: '4px',
                        py: '2px',
                        borderRadius: '4px',
                        background: 'linear-gradient(270deg, #FFEE86 0%, #FFF8CE 100%)',
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#70240A',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {product.discountPercent} 让利
                    </Box>
                  )}
                </Box>
              </Box>

              {/* 购物车图标 */}
              <Box
                sx={{
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  mt: '4px',
                }}
              >
                <svg width="16" height="15" viewBox="0 0 16 15" fill="none">
                  <path
                    d="M15.6277 2.23833L5.02483 2.23833L5.02483 3.35496L14.5822 3.35496L12.9123 7.8164L4.76091 7.8164L3.59352 0L0 0.00507063L0 1.12171L2.63423 1.12171L4.13661 11.1714L13.9528 11.1663L13.9528 10.0497L5.09591 10.0497L4.92842 8.93304L13.7143 8.93304L16.0135 2.98445M5.32937 15.2268C4.34826 15.2268 3.55291 14.4314 3.55291 13.4503C3.55291 12.4692 4.34826 11.6738 5.32937 11.6738C6.31048 11.6738 7.10583 12.4692 7.10583 13.4503C7.10583 14.4314 6.31048 15.2268 5.32937 15.2268ZM5.32937 12.689C4.90889 12.689 4.56803 13.0298 4.56803 13.4503C4.56803 13.8708 4.90889 14.2116 5.32937 14.2116C5.74984 14.2116 6.09071 13.8708 6.09071 13.4503C6.09071 13.0298 5.74984 12.689 5.32937 12.689ZM11.9276 15.2268C10.9465 15.2268 10.1512 14.4314 10.1512 13.4503C10.1512 12.4692 10.9465 11.6738 11.9276 11.6738C12.9087 11.6738 13.7041 12.4692 13.7041 13.4503C13.7041 14.4314 12.9087 15.2268 11.9276 15.2268ZM11.9276 12.689C11.5072 12.689 11.1663 13.0298 11.1663 13.4503C11.1663 13.8708 11.5072 14.2116 11.9276 14.2116C12.3481 14.2116 12.689 13.8708 12.689 13.4503C12.689 13.0298 12.3481 12.689 11.9276 12.689Z"
                    fill={colors.textDark}
                  />
                </svg>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default ShopDetailPage;

