import { useState, useEffect, useCallback } from 'react';
import { publicApiService } from '@/service/publicApi';

/**
 * GBC 代币价格 Hook
 * 提供获取和管理 GBC 代币价格的功能
 */
export const useGbcPrice = () => {
  const [gbcPrice, setGbcPrice] = useState<string>('0');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /**
   * 获取 GBC 代币价格
   */
  const fetchGbcPrice = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await publicApiService.getTokenPrice();
      if (response.data && response.data.price) {
        // publicApiService.getTokenPrice() 已经通过 formatFromWei 处理过了
        // 但为了确保格式正确，再次检查并格式化
        const priceStr = response.data.price;
        const priceNum = parseFloat(priceStr);
        
        // 如果价格非常小（可能是科学计数法或未正确转换），尝试再次处理
        if (!isNaN(priceNum) && priceNum > 0 && priceNum < 1e-10) {
          // 如果价格小于 1e-10，可能是 wei 单位，需要除以 1e18
          const convertedPrice = priceNum / 1e18;
          setGbcPrice(convertedPrice.toString());
        } else {
          setGbcPrice(priceStr);
        }
      }
    } catch (err) {
      console.error('获取 GBC 代币价格失败:', err);
      setError(err instanceof Error ? err : new Error('获取价格失败'));
      // 如果获取失败，使用默认价格（向后兼容）
      setGbcPrice('0.005877');
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * 将 GBC 数量转换为 USDT 价值
   * @param gbcAmount GBC 数量（字符串或数字）
   * @returns USDT 价值（字符串，保留2位小数）
   */
  const convertGbcToUsdt = useCallback((gbcAmount: string | number): string => {
    const gbc = typeof gbcAmount === 'string' ? parseFloat(gbcAmount.replace(/,/g, '')) : gbcAmount;
    const price = parseFloat(gbcPrice);
    
    if (isNaN(gbc) || isNaN(price) || gbc <= 0 || price <= 0) {
      return '0.00';
    }
    
    const usdtValue = gbc / price;
    //20260101保留四位不处理四舍五入
    return (Math.floor(usdtValue * 10000) / 10000)+"";
  }, [gbcPrice]);

  /**
   * 将 USDT 价值转换为 GBC 数量
   * @param usdtAmount USDT 金额（字符串或数字）
   * @returns GBC 数量（字符串，保留2位小数）
   */
  const convertUsdtToGbc = useCallback((usdtAmount: string | number): string => {
    const usdt = typeof usdtAmount === 'string' ? parseFloat(usdtAmount.replace(/,/g, '')) : usdtAmount;
    const price = parseFloat(gbcPrice);
    
    if (isNaN(usdt) || isNaN(price) || usdt <= 0 || price <= 0) {
      return '0.00';
    }
    
    const gbcAmount = usdt * price;
    return gbcAmount.toFixed(2);
  }, [gbcPrice]);

  // 组件挂载时获取价格
  useEffect(() => {
    fetchGbcPrice();
    
    // 每 30 秒刷新一次价格
    const interval = setInterval(fetchGbcPrice, 30000);
    return () => clearInterval(interval);
  }, [fetchGbcPrice]);

  return {
    gbcPrice,
    isLoading,
    error,
    fetchGbcPrice,
    convertGbcToUsdt,
    convertUsdtToGbc
  };
};
