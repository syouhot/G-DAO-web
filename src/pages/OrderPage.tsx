import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { colors } from '../theme/colors';

const OrderPage = () => {
  const navigate = useNavigate();
  const { shopId, productId } = useParams<{ shopId: string; productId: string }>();
  const [quantity, setQuantity] = useState(1);
  const unitPrice = 100; // 单价
  const totalPrice = unitPrice * quantity;
  const availableQuantity = 52141; // 可用数量

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < availableQuantity) {
      setQuantity(quantity + 1);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);',
        pb: '100px',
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
          px: '15px'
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
          购买下单
        </Typography>
        <Box />
      </Box>

      {/* 商品信息 */}
      <Box
        sx={{
          display: 'flex',
          gap: '14px',
          px: '15px',
          mb: '16px',
        }}
      >
        {/* 商品图片 */}
        <Box
          sx={{
            width: '80px',
            height: '80px',
            borderRadius: '8px',
            bgcolor: colors.gray,
            flexShrink: 0,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* 商品图片占位 */}
        </Box>

        {/* 商品信息 */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', mb: '6px', flexWrap: 'wrap' }}>
            <Typography
              sx={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#010300',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              新品上市官网成品官网成品
            </Typography>
            <Typography
              sx={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#010300',
              }}
            >
              OPPO
            </Typography>
          </Box>
          <Typography
            sx={{
              fontSize: '14px',
              color: '#010300',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            OPPO K13S 5G 官方成
          </Typography>
        </Box>
      </Box>

      {/* 订单信息卡片 */}
      <Box
        sx={{
          mx: '15px',
          bgcolor: colors.white,
          borderRadius: '8px',
          p: '16px',
          mb: '16px',
        }}
      >
        {/* 购买数量 */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: '20px',
          }}
        >
          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: '600',
              color: colors.navText,
            }}
          >
            购买数量
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* 减少按钮 */}
            <Box
              onClick={handleDecrease}
              sx={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                bgcolor: '#BEC4D0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: quantity > 1 ? 'pointer' : 'not-allowed',
                opacity: quantity > 1 ? 1 : 0.5,
                transition: 'all 0.2s',
                '&:hover': quantity > 1 ? { opacity: 0.8 } : {},
              }}
            >
              <svg width="6" height="1" viewBox="0 0 6 1" fill="none">
                <path d="M0 0.5H6" stroke="#131315" strokeWidth="1" />
              </svg>
            </Box>
            <Typography
              sx={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#131315',
                minWidth: '20px',
                textAlign: 'center',
              }}
            >
              {quantity}
            </Typography>
            {/* 增加按钮 */}
            <Box
              onClick={handleIncrease}
              sx={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                bgcolor: '#BEC4D0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: quantity < availableQuantity ? 'pointer' : 'not-allowed',
                opacity: quantity < availableQuantity ? 1 : 0.5,
                transition: 'all 0.2s',
                '&:hover': quantity < availableQuantity ? { opacity: 0.8 } : {},
              }}
            >
              <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
                <path d="M3 0V6" stroke="#131315" strokeWidth="1" />
                <path d="M0 3H6" stroke="#131315" strokeWidth="1" />
              </svg>
            </Box>
          </Box>
        </Box>

        {/* 合计金额 */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: '20px',
          }}
        >
          <Typography
            sx={{
              fontSize: '14px',
              fontWeight: '600',
              color: colors.navText,
            }}
          >
            合计金额
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Box
              sx={{
                width: '10px',
                height: '9.5px',
                borderRadius: '50%',
                bgcolor: colors.gray,
                flexShrink: 0,
                overflow: 'hidden',
              }}
            />
            <Typography
              sx={{
                fontSize: '16px',
                fontWeight: '600',
                color: colors.navText,
              }}
            >
              ${totalPrice}
            </Typography>
          </Box>
        </Box>

        {/* 支付方式 */}
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: '8px',
            }}
          >
            <Typography
              sx={{
                fontSize: '14px',
                fontWeight: '600',
                color: colors.navText,
              }}
            >
              支付方式
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#131315',
              }}
            >
              USDT支付
            </Typography>
          </Box>
          <Typography
            sx={{
              fontSize: '12px',
              color: colors.textSecondary,
              textAlign: 'right',
            }}
          >
            可用数量：{availableQuantity.toLocaleString()}
          </Typography>
        </Box>
      </Box>

      {/* 提示信息 */}
      <Box
        sx={{
          mx: '15px',
          mb: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
          <path
            d="M3 0L3.70711 2.29289L6 3L3.70711 3.70711L3 6L2.29289 3.70711L0 3L2.29289 2.29289L3 0Z"
            fill={colors.textGray}
          />
        </svg>
        <Typography
          sx={{
            fontSize: '12px',
            color: colors.textGray,
          }}
        >
          收货后可获取500积分
        </Typography>
        <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
          <path
            d="M3 0L3.70711 2.29289L6 3L3.70711 3.70711L3 6L2.29289 3.70711L0 3L2.29289 2.29289L3 0Z"
            fill={colors.textGray}
          />
        </svg>
      </Box>

      {/* 底部支付按钮 */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: '365px',
          bgcolor: colors.white,
          p: '12px 15px',
          boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.1)',
          zIndex: 1000,
        }}
      >
        <Box
          onClick={() => {
            // TODO: 实现支付逻辑
            console.log('立即支付', { shopId, productId, quantity, totalPrice });
          }}
          sx={{
            width: '100%',
            maxWidth: '275px',
            height: '48px',
            borderRadius: '32px',
            bgcolor: '#5FE7F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0px 2px 4px 0px #F6F6F6',
            mx: 'auto',
            '&:hover': {
              opacity: 0.9,
            },
            '&:active': {
              opacity: 0.8,
            },
          }}
        >
          <Typography
            sx={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#005C66',
            }}
          >
            立即支付
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default OrderPage;

