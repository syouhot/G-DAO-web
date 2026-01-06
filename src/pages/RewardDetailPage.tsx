import { useState, useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme/colors';
import { API_ENDPOINTS } from '../config/api';
import { AmountChangesResponse, logApiService } from '@/service/logApi';
import { ApiResponse } from '@/service/api';
import { formatBalance } from '@/utils/format';
import usdtIcon from "@/assets/images/usdt-icon.png";
import gbcIcon from "@/assets/images/gbc-icon.png";
// 奖励类型
type RewardType =
  | '贡献积分奖励'
  | '易物积分奖励'
  | '加速分红奖'
  | '股东分红'
  | '领导奖'
  | '帮扶红利'
  | '耕耘者奖励'
  | '俱乐部奖励'
  | '创客奖励'
  | '服务商奖励'
  | '全部类型';

// 奖励数据接口
interface RewardItem {
  id: string;
  type: RewardType;
  amount: string;
  currency: 'GBC' | 'USDT';
  time: string;
  date: string;
}

const RewardDetailPage = () => {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<RewardType>('全部类型');
  const [showFilter, setShowFilter] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [amountChangesData, setAmountChangesData] = useState<AmountChangesResponse[]>([]);

  //获取数据
  useEffect(() => {
    logApiService.getAmountChanges().then((res) => {
      console.log(res, 777778888);
      setAmountChangesData(res)
    });
  }, [])
  // 点击外部关闭筛选面板
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilter(false);
      }
    };

    if (showFilter) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilter]);

  // 模拟奖励数据
  const rewards: RewardItem[] = [
    { id: '1', type: '贡献积分奖励', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '2', type: '易物积分奖励', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '3', type: '加速分红奖', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '4', type: '股东分红', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '5', type: '领导奖', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '6', type: '帮扶红利', amount: '+12', currency: 'GBC', time: '22:23:04', date: '2025/09/21' },
    { id: '7', type: '耕耘者奖励', amount: '+12', currency: 'USDT', time: '22:23:04', date: '2025/09/21' },
    { id: '8', type: '俱乐部奖励', amount: '+12', currency: 'USDT', time: '22:23:04', date: '2025/09/21' },
    { id: '9', type: '创客奖励', amount: '+12', currency: 'USDT', time: '22:23:04', date: '2025/09/21' },
    { id: '10', type: '服务商奖励', amount: '+12', currency: 'USDT', time: '22:23:04', date: '2025/09/21' },
  ];

  const rewardTypes: RewardType[] = [
    '全部类型',
    '贡献积分奖励',
    '易物积分奖励',
    '加速分红奖',
    '股东分红',
    '领导奖',
    '帮扶红利',
    '耕耘者奖励',
    '俱乐部奖励',
    '创客奖励',
    '服务商奖励',
  ];


  //获取金额变更结果
  const getAmount = (data: AmountChangesResponse) => {
    // const before = data.before_amount || "0"
    // const after = data.after_amount || "0"
    // return Number(before)>Number(after) ? `-${formatBalance(BigInt(data.amount))}` : `+${formatBalance(BigInt(data.amount))}`
    return Number(data.direction) && Number(data.direction)>0  ? `+${formatBalance(BigInt(data.amount))}` : `-${formatBalance(BigInt(data.amount))}`
  }
  // 按日期分组
  const groupedRewards = rewards.reduce((acc, reward) => {
    if (!acc[reward.date]) {
      acc[reward.date] = [];
    }
    acc[reward.date].push(reward);
    return acc;
  }, {} as Record<string, RewardItem[]>);

  const groupedRewardsData = amountChangesData.reduce((acc, reward) => {
    const date = reward.created_at.split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    //过滤掉易物积分和贡献积分
    if (reward.type !== "normal_envelope" && reward.type !== "commission_envelope") {
      acc[date].push(reward);
    }
    console.log(acc, 777);

    return acc;
  }, {} as Record<string, AmountChangesResponse[]>);


  // 渲染奖励项图标
  const renderRewardIcon = (currency: 'GBC' | 'USDT') => {
    const icon = currency === 'GBC' ? gbcIcon : usdtIcon;

    return (
         <Box
            component="img"
            src={icon}
            alt="USDT"
            sx={{
              width: "36px",
              height: "36px",
              mr: "15px"
            }}
          />
    );
  };

  return (
    <Box
      sx={{
        width: '100%',
        background: 'linear-gradient(177deg, #D8F8FD -2%, #F5F6F8 27%);',
        pb: '50px'
      }}
    >
      {/* 顶部标题栏 */}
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
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill="#1D1605"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: '17px',
            fontWeight: 500,
            color: '#1D1605',
            textAlign: 'center',
            fontFamily: 'PingFangSC, sans-serif'
          }}
        >
          奖励详情
        </Typography>
        <Box />
      </Box>

      {/* 日期和筛选器 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: '15px',
          pt: '20px',
          pb: '10px',
          position: 'relative'
        }}
      >
        {/* 日期 */}
        <Typography
          sx={{
            fontSize: '14px',
            color: '#91A0BB',
            fontWeight: 400,
            fontFamily: 'PingFang SC, sans-serif'
          }}
        >
          {/* 2025/09/21 */}
        </Typography>

        {/* 筛选器 */}
        <Box
          ref={filterRef}
          onClick={() => setShowFilter(!showFilter)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <Typography
            sx={{
              fontSize: '12px',
              color: '#51678E',
              fontWeight: 400,
              fontFamily: 'PingFang SC, sans-serif'
            }}
          >
            {selectedType}
          </Typography>
          <svg width="3" height="6" viewBox="0 0 3 6" fill="none">
            <path
              d="M-0.494975 0.494975Q-0.593431 0.396518 -0.646716 0.267878Q-0.7 0.139239 -0.7 0Q-0.7 -0.068944 -0.68655 -0.136563Q-0.673099 -0.204182 -0.646716 -0.267878Q-0.620332 -0.331574 -0.582029 -0.388899Q-0.543725 -0.446224 -0.494975 -0.494975Q-0.446224 -0.543725 -0.388899 -0.582029Q-0.331574 -0.620332 -0.267878 -0.646716Q-0.204182 -0.673099 -0.136563 -0.68655Q-0.068944 -0.7 0 -0.7Q0.139239 -0.7 0.267878 -0.646716Q0.396518 -0.593431 0.494975 -0.494975L3.49497 2.50503Q3.54373 2.55378 3.58203 2.6111Q3.62033 2.66843 3.64672 2.73212Q3.6731 2.79582 3.68655 2.86344Q3.7 2.93106 3.7 3Q3.7 3.06894 3.68655 3.13656Q3.6731 3.20418 3.64672 3.26788Q3.62033 3.33157 3.58203 3.3889Q3.54373 3.44622 3.49497 3.49497L0.494975 6.49498Q0.396518 6.59343 0.267878 6.64672Q0.139239 6.7 0 6.7Q-0.068944 6.7 -0.136563 6.68655Q-0.204182 6.6731 -0.267878 6.64671Q-0.331574 6.62033 -0.388899 6.58203Q-0.446224 6.54372 -0.494975 6.49497Q-0.543725 6.44622 -0.582029 6.3889Q-0.620332 6.33157 -0.646716 6.26788Q-0.673099 6.20418 -0.68655 6.13656Q-0.7 6.06894 -0.7 6Q-0.7 5.86076 -0.646716 5.73212Q-0.593431 5.60348 -0.494975 5.50503L2.01005 3L-0.494975 0.494975L-0.494975 0.494975Z"
              fill="#51678E"
            />
          </svg>
        </Box>

        {/* 筛选面板 */}
        {showFilter && (
          <Box
            sx={{
              position: 'absolute',
              right: '15px',
              top: '40px',
              width: '112px',
              minHeight: '342px',
              bgcolor: colors.white,
              borderRadius: '7.28px',
              boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
              zIndex: 1000,
              py: '12px',
              px: '20px'
            }}
          >
            {rewardTypes.map((type) => (
              <Box
                key={type}
                onClick={() => {
                  setSelectedType(type);
                  setShowFilter(false);
                }}
                sx={{
                  py: '8px',
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: '#f5f5f5'
                  }
                }}
              >
                <Typography
                  sx={{
                    fontSize: '12px',
                    color: '#51678E',
                    fontWeight: 400,
                    fontFamily: 'PingFang SC, sans-serif'
                  }}
                >
                  {type}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* 奖励列表 */}
      <Box sx={{ px: '15px', pt: '10px' }}>
        {Object.entries(groupedRewardsData).map(([date, dateRewards]) => {
          // 根据筛选类型过滤该日期的奖励
          const filteredDateRewards = dateRewards.filter(
            r => selectedType === '全部类型' || r.type === selectedType
          );

          // 如果没有匹配的奖励，不显示该日期
          if (filteredDateRewards.length === 0) {
            return null;
          }

          return (
            <Box key={date} sx={{ mb: '20px' }}>
              {/* 日期标题 */}
              <Typography
                sx={{
                  fontSize: '14px',
                  color: '#91A0BB',
                  fontWeight: 400,
                  fontFamily: 'PingFang SC, sans-serif',
                  mb: '10px'
                }}
              >
                {date}
              </Typography>

              {/* 该日期的奖励列表 */}
              {filteredDateRewards.map((reward) => (
                <Box
                  key={reward.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    mb: '20px',
                    gap: '12px'
                  }}
                >
                  {/* 图标 */}
                  {renderRewardIcon(reward.claim_type_desc === 'GBC' ? 'GBC' : 'USDT')}

                  {/* 奖励信息 */}
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: '14px',
                        color: '#1D1605',
                        fontWeight: 500,
                        fontFamily: 'PingFangSC, sans-serif',
                        mb: '4px'
                      }}
                    >
                      {reward.type_desc}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '12px',
                        color: '#91A0BB',
                        fontWeight: 400,
                        fontFamily: 'PingFang SC, sans-serif'
                      }}
                    >
                      {
                        new Date(new Date(reward.created_at).getTime() + 8 * 60 * 60 * 1000)
                          .toISOString()
                          .split('T')[1]
                          .slice(0, 8)
                      }
                    </Typography>
                  </Box>

                  {/* 金额 */}
                  <Typography
                    sx={{
                      fontSize: '14px',
                      color: '#76A3DB',
                      fontWeight: 700,
                      fontFamily: 'D-DIN, sans-serif'
                    }}
                  >
                    {getAmount(reward)} &nbsp;
                    {reward.claim_type_desc}
                  </Typography>
                </Box>
              ))}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default RewardDetailPage;

