import { useState, useEffect, useCallback, useRef } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { userApiService, type PowerRecordItem } from "@/service/userApi";
import { formatAmountWithUnit, formatEtherBalance } from "@/utils/format";
import { colors } from "../theme/colors";
import yiwujifenIcon from "@/assets/images/yiwujifen-icon.svg";
import gongxiangjifenIcon from "@/assets/images/gongxiangjifen-icon.svg";
//积分类型
type RewardType = "全部类型";

const PowerDetailPage = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<PowerRecordItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(20);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [selectedType, setSelectedType] = useState<RewardType>('全部类型');
  const [showFilter, setShowFilter] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const rewardTypes: RewardType[] = [
    '全部类型',
  ];

  // 获取积分记录
  const fetchRecords = useCallback(async (pageNum: number, append: boolean = false) => {
    try {
      setIsLoading(true);
      const response = await userApiService.getPowerRecords({
        page: pageNum,
        size: size
      });

      if (response.data) {
        const newRecords = response.data.records || [];
        if (append) {
          setRecords(prev => [...prev, ...newRecords]);
        } else {
          setRecords(newRecords);
        }
        setTotal(response.data.total || 0);
        setHasMore((response.data.page || 1) * size < (response.data.total || 0));
      }
    } catch (error) {
      console.error("获取积分记录失败:", error);
    } finally {
      setIsLoading(false);
    }
  }, [size]);

  // 初始加载
  useEffect(() => {
    fetchRecords(1, false);
  }, [fetchRecords]);

  // 加载更多
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchRecords(nextPage, true);
    }
  }, [page, isLoading, hasMore, fetchRecords]);

  // 格式化日期：将 ISO 格式转换为 YYYY/MM/DD
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    } catch {
      return dateString;
    }
  };

  // 格式化时间：将 ISO 格式转换为 HH:MM:SS
  const formatTime = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${hours}:${minutes}:${seconds}`;
    } catch {
      return '';
    }
  };

  // 格式化金额（使用公共方法，支持2-8位小数，带单位）
  const formatPowerAmount = (amount: string): string => {
    return formatAmountWithUnit(amount, 2, 8);
  };
  //消费金额计算
  const conAmount = (concede: string, concession_rate: number) => { 
    console.log("concede",concede);
    console.log("concession_rate",concession_rate);
    
    return formatPowerAmount((Number(concede) / Number(concession_rate)).toString());
  }
  // 判断金额是正数还是负数
  const getAmountSign = (amount: string): string => {
    const num = parseFloat(amount);
    if (isNaN(num)) return '';
    return num >= 0 ? '+' : '';
  };

  // 按日期分组记录
  const groupedRecords = records.reduce((acc, record) => {
    const date = formatDate(record.created_at);
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(record);
    console.log("acc[date]",acc[date]);
    return acc;
  }, {} as Record<string, PowerRecordItem[]>);

  // 渲染积分类型图标
  const renderPowerTypeIcon = (powerType: string) => {
    // 根据算力类型显示不同的图标
    const bgColor = powerType === 'user' ? '#6284F5' : '#F97B19';
    const icon = powerType === 'user' ? gongxiangjifenIcon : yiwujifenIcon;

    return (
      <Box
        sx={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          bgcolor: bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <Typography>
          <img src={icon} />
        </Typography>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        pb: "50px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 顶部标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          py: "10px",
          px: "15px"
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
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill="#1D1605"
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#1D1605",
            textAlign: "center",
            fontFamily: 'PingFangSC, sans-serif'
          }}
        >
          积分详情
        </Typography>
        <Box sx={{ width: "24px" }} />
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


      {/* 内容区域 */}
      <Box sx={{ px: "15px", pt: "20px" }}>
        {isLoading && records.length === 0 ? (
          <Typography
            sx={{
              fontSize: "14px",
              color: colors.textGray,
              textAlign: "center",
              py: "20px"
            }}
          >
            加载中...
          </Typography>
        ) : records.length === 0 ? (
          <Typography
            sx={{
              fontSize: "14px",
              color: colors.textGray,
              textAlign: "center",
              py: "20px"
            }}
          >
            暂无积分记录
          </Typography>
        ) : (
          <>
            {/* 按日期分组的记录列表 */}
            {Object.entries(groupedRecords).map(([date, dateRecords]) => (
              <Box key={date} sx={{ mb: "20px" }}>
                {/* 日期标题 */}
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: "#91A0BB",
                    fontWeight: 400,
                    fontFamily: "PingFang SC, sans-serif",
                    mb: "10px"
                  }}
                >
                  {date}

                </Typography>

                {/* 该日期的记录列表 */}
                {dateRecords.map((record) => {
                  const amountSign = getAmountSign(record.amount);
                  const amountNum = parseFloat(record.amount);
                  const isPositive = amountNum >= 0;

                  return (
                    <Box
                      key={record.id}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: "20px",
                        gap: "12px"
                      }}
                    >
                      {/* 图标 */}
                      <Box sx={{ alignSelf: 'flex-start' }}>
                        {/* {renderPowerTypeIcon(record.power_type)} */}
                        {renderPowerTypeIcon(record.power_type)}
                      </Box>
                      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#1D1605',
                              fontWeight: 500,
                              fontFamily: 'PingFangSC, sans-serif'
                            }}
                          >
                            {record.source_desc || record.power_type_desc}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '12px',
                              color: '#91A0BB',
                              fontWeight: 700,
                              fontFamily: 'D-DIN, sans-serif'
                            }}
                          >
                            {formatTime(record.created_at)}
                          </Typography>
                        </Box>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#999',
                              fontWeight: 500,
                              fontFamily: 'PingFangSC, sans-serif'
                            }}
                          >
                            {"消费金额"}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#51678E',
                              fontWeight: 700,
                              fontFamily: 'D-DIN, sans-serif'
                            }}
                          >
                            {record?.concession_rate ?
                              conAmount(
                                formatEtherBalance(BigInt(record?.concede || '0'), 2),
                                (record?.concession_rate / 10000))
                              : ""}
                          </Typography>
                        </Box>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#999',
                              fontWeight: 500,
                              fontFamily: 'PingFangSC, sans-serif'
                            }}
                          >
                            {"让利金额"}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#51678E',
                              fontWeight: 700,
                              fontFamily: 'D-DIN, sans-serif'
                            }}
                          >
                            {formatEtherBalance(BigInt(record?.concede || '0'),2)}
                          </Typography>
                        </Box>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#999',
                              fontWeight: 500,
                              fontFamily: 'PingFangSC, sans-serif'
                            }}
                          >
                            {"让利比例"}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#51678E',
                              fontWeight: 700,
                              fontFamily: 'D-DIN, sans-serif'
                            }}
                          >
                            {record?.concession_rate ? `${(record.concession_rate / 10000 * 100)}%` : '0%'}
                          </Typography>
                        </Box>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#999',
                              fontWeight: 500,
                              fontFamily: 'PingFangSC, sans-serif'
                            }}
                          >
                            {"获得积分"}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#6284F5',
                              fontWeight: 700,
                              fontFamily: 'D-DIN, sans-serif'
                            }}
                          >
                            {amountSign}{formatPowerAmount(record.amount)}
                          </Typography>
                        </Box>
                      </Box>
                      {/* 记录信息 */}
                      {/* <Box sx={{ flex: 1 }}>
                        <Typography
                          sx={{
                            fontSize: "14px",
                            color: "#1D1605",
                            fontWeight: 500,
                            fontFamily: "PingFangSC, sans-serif",
                            mb: "4px"
                          }}
                        >
                          {record.source_desc || record.power_type_desc}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "12px",
                            color: "#91A0BB",
                            fontWeight: 400,
                            fontFamily: "PingFang SC, sans-serif"
                          }}
                        >
                          {formatTime(record.created_at)}
                        </Typography>
                      </Box> */}

                      {/* 金额 */}
                      {/* <Typography
                        sx={{
                          fontSize: "14px",
                          color: isPositive ? "#76A3DB" : "#F97B19",
                          fontWeight: 700,
                          fontFamily: "D-DIN, sans-serif"
                        }}
                      >
                        {amountSign}{formatPowerAmount(record.amount)}
                      </Typography> */}
                    </Box>
                  );
                })}
              </Box>
            ))}

            {/* 加载更多按钮 */}
            {hasMore && (
              <Box
                onClick={loadMore}
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: "20px",
                  cursor: isLoading ? "not-allowed" : "pointer",
                  opacity: isLoading ? 0.6 : 1
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: "#51678E",
                    fontWeight: 400,
                    fontFamily: "PingFang SC, sans-serif"
                  }}
                >
                  {isLoading ? "加载中..." : "加载更多"}
                </Typography>
              </Box>
            )}

            {/* 已加载全部提示 */}
            {!hasMore && records.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: "20px"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: "#91A0BB",
                    fontWeight: 400,
                    fontFamily: "PingFang SC, sans-serif"
                  }}
                >
                  已加载全部记录
                </Typography>
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default PowerDetailPage;
