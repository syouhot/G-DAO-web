import { formatEther, formatUnits } from "viem";

/**
 * 格式化以太坊地址
 * @param address 完整的以太坊地址
 * @param startLength 开头显示的长度，默认6
 * @param endLength 结尾显示的长度，默认4
 * @returns 格式化后的地址，例如：0x1234...5678
 */
export const formatAddress = (
  address: string | undefined,
  startLength = 6,
  endLength = 4
): string => {
  if (!address) return "";
  if (address.length <= startLength + endLength) return address;
  return `${address.slice(0, startLength)}...${address.slice(-endLength)}`;
};

/**
 * 格式化余额显示
 * @param value BigInt 余额值
 * @param decimals 代币精度，默认18
 * @param displayDecimals 显示的小数位数，默认4
 * @returns 格式化后的余额字符串
 */
export const formatBalance = (
  value: bigint | undefined,
  decimals = 18,
  displayDecimals = 4
): string => {
  if (!value) return "0.0";
  try {
    const formatted = formatUnits(value, decimals);
    return parseFloat(formatted).toFixed(displayDecimals);
  } catch {
    return "0.0";
  }
};

/**
 * 格式化以太币余额
 * @param value BigInt 余额值
 * @param displayDecimals 显示的小数位数，默认4
 * @returns 格式化后的余额字符串
 */
export const formatEtherBalance = (
  value: bigint | undefined,
  displayDecimals = 4
): string => {
  if (!value) return "0.0";
  try {
    const formatted = formatEther(value);
    return parseFloat(formatted).toFixed(displayDecimals);
  } catch {
    return "0.0";
  }
};

/**
 * 格式化金额（添加千分位，保留2位小数）
 * @param amount 金额（字符串或数字）
 * @param minDecimals 最小小数位数，默认2
 * @param maxDecimals 最大小数位数，默认2
 * @returns 格式化后的金额字符串，例如：123,456.78
 */
export const formatAmount = (
  amount: string | number,
  minDecimals = 2,
  maxDecimals = 2
): string => {
  // 如果输入是字符串，先去除逗号
  const cleanAmount =
    typeof amount === "string" ? amount.replace(/,/g, "") : amount.toString();
  const num = parseFloat(cleanAmount);

  if (isNaN(num) || num === 0) {
    return "0." + "0".repeat(minDecimals);
  }

  return num.toLocaleString("en-US", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals
  });
};

/**
 * 格式化金额（带单位：b）
 * @param amount 金额（字符串或数字）
 * @param minDecimals 最小小数位数，默认2
 * @param maxDecimals 最大小数位数，默认2
 * @returns 格式化后的金额字符串，例如：1.23b
 */
export const formatAmountWithUnit = (
  amount: string | number,
  minDecimals = 2,
  maxDecimals = 2
): string => {
  // 如果输入是字符串，先去除逗号
  const cleanAmount =
    typeof amount === "string" ? amount.replace(/,/g, "") : amount.toString();
  const num = parseFloat(cleanAmount);

  if (isNaN(num) || num === 0) {
    return "0." + "0".repeat(minDecimals);
  }

  const absNum = Math.abs(num);
  const sign = num < 0 ? "-" : "";

  // b = 十亿 = 10^9 = 1,000,000,000
  // m = 百万 = 10^6 = 1,000,000
  // k = 千 = 10^3 = 1,000
  if (absNum >= 1e9) {
    // 使用 b (十亿) 单位
    const bValue = absNum / 1e9;
    const formatted = bValue.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
    return `${sign}${formatted}b`;
  }
  // else if (absNum >= 1e6) {
  //   // 使用 m  单位
  //   const bValue = absNum / 1e6;
  //   const formatted = bValue.toLocaleString("en-US", {
  //     minimumFractionDigits: minDecimals,
  //     maximumFractionDigits: maxDecimals
  //   });
  //   return `${sign}${formatted}m`;
  // }
  // else if (absNum >= 1e3) {
  //   // 使用 k 单位
  //   const bValue = absNum / 1e3;
  //   const formatted = bValue.toLocaleString("en-US", {
  //     minimumFractionDigits: minDecimals,
  //     maximumFractionDigits: maxDecimals
  //   });
    // return `${sign}${formatted}k`;
  // }
  else {
    // 小于 1000，使用普通格式化
    return num.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
  }
};

//可以传递实际的单位数值和单位字符串
export const formatAmountWithUnit2 = (
  amount: string | number,
  unitNum: number,
  unit?:string,
  minDecimals = 2,
  maxDecimals = 2
): string => {
  // 如果输入是字符串，先去除逗号
  const cleanAmount =
    typeof amount === "string" ? amount.replace(/,/g, "") : amount.toString();
  const num = parseFloat(cleanAmount);

  if (isNaN(num) || num === 0) {
    return "0." + "0".repeat(minDecimals);
  }

  const absNum = Math.abs(num);
  const sign = num < 0 ? "-" : "";

  if (absNum >= unitNum) {
    const bValue = absNum / unitNum;
    const formatted = bValue.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
    console.log("unit",unit);
    
    return `${sign}${formatted}${unit}`;
  }else {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
  }
};
/**
 * 格式化金额（带单位：k, m, b）
 * @param amount 金额（字符串或数字）
 * @param minDecimals 最小小数位数，默认2
 * @param maxDecimals 最大小数位数，默认2
 * @returns 格式化后的金额字符串，例如：1.23k, 12.34m, 1.23b
 */
export const formatAmountWithUnit3 = (
  amount: string | number,
  minDecimals = 2,
  maxDecimals = 2
): string => {
  // 如果输入是字符串，先去除逗号
  const cleanAmount =
    typeof amount === "string" ? amount.replace(/,/g, "") : amount.toString();
  const num = parseFloat(cleanAmount);

  if (isNaN(num) || num === 0) {
    return "0." + "0".repeat(minDecimals);
  }

  const absNum = Math.abs(num);
  const sign = num < 0 ? "-" : "";

  // b = 十亿 = 10^9 = 1,000,000,000
  // m = 百万 = 10^6 = 1,000,000
  // k = 千 = 10^3 = 1,000
  if (absNum >= 1e9) {
    // 使用 b (十亿) 单位
    const bValue = absNum / 1e9;
    const formatted = bValue.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
    return `${sign}${formatted}b`;
  }
  else if (absNum >= 1e6) {
    // 使用 m  单位
    const bValue = absNum / 1e6;
    const formatted = bValue.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
    return `${sign}${formatted}m`;
  }
  else if (absNum >= 1e3) {
    // 使用 k 单位
    const bValue = absNum / 1e3;
    const formatted = bValue.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
  return `${sign}${formatted}k`;
  }
  else {
    // 小于 1000，使用普通格式化
    return num.toLocaleString("en-US", {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals
    });
  }
};
/**
 * 将智能合约返回的wei单位数据转换为可读格式（除以10^18）
 * @param value 智能合约返回的数值（字符串或数字，wei单位）
 * @returns 转换后的数值字符串
 */
export const formatFromWei = (
  value: string | number | undefined | null
): string => {
  if (!value || value === "" || value === "0") {
    return "0";
  }

  try {
    // 处理字符串格式，支持科学计数法和大数字字符串
    let numValue: number | bigint;
    if (typeof value === "string") {
      // 如果是科学计数法格式（如 "1.56e-16"），直接解析
      // 如果是普通数字字符串，也解析
      // 如果字符串很长（可能是大整数），使用 BigInt 处理
      if (value.includes("e") || value.includes("E")) {
        // 科学计数法
        numValue = parseFloat(value);
      } else if (value.length > 15) {
        // 大整数，使用 BigInt 处理
        try {
          const bigIntValue = BigInt(value);
          // 转换为 number（可能会有精度损失，但对于价格计算应该足够）
          numValue = Number(bigIntValue) / 1e18;
          return numValue.toString();
        } catch {
          numValue = parseFloat(value);
        }
      } else {
        numValue = parseFloat(value);
      }
    } else {
      numValue = value;
    }

    if (typeof numValue === "bigint") {
      // 如果已经是 BigInt，直接转换
      const result = Number(numValue) / 1e18;
      return result.toString();
    }

    if (isNaN(numValue as number) || numValue === 0) {
      return "0";
    }

    // 判断是否需要转换：如果值非常小（小于 1e-10），可能是 wei 单位，需要除以 10^18
    // 如果值已经是一个合理的价格范围（比如大于 0.0001），可能已经是转换后的值
    // 为了安全起见，如果值小于 1e-10，我们假设它是 wei 单位
    const absValue = Math.abs(numValue as number);
    if (absValue < 1e-10) {
      // 除以10^18
      const result = (numValue as number) / 1e18;
      // 避免科学计数法，使用 toFixed 保留足够的小数位，然后移除尾随零
      const fixed = result.toFixed(18);
      return fixed.replace(/\.?0+$/, "") || "0";
    } else {
      // 如果值已经比较大，可能已经是转换后的值，直接返回
      return (numValue as number).toString();
    }
  } catch (error) {
    console.error("formatFromWei 转换失败:", error, value);
    return "0";
  }
};
