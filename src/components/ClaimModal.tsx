import { useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useAccount, useReadContract, usePublicClient, useWalletClient } from "wagmi";
import { colors } from "@/theme/colors";
import { useGbcPrice } from "@/hooks/useGbcPrice";
import { formatEther } from "viem";
import { CONTRACT_ADDRESSES, TGE_SALE_ABI } from "@/utils/contracts";

interface ClaimModalProps {
  open: boolean;
  onClose: () => void;
  onClaimSuccess?: () => void;
}

/**
 * 领取弹窗组件
 * 参考 GBC-Mobile 的领取展示内容与逻辑
 */
export const ClaimModal = ({
  open,
  onClose,
  onClaimSuccess
}: ClaimModalProps) => {
  const { address, isConnected } = useAccount();
  const { convertGbcToUsdt } = useGbcPrice();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  // 获取TGE销售合约地址
  const tgeSaleAddress = CONTRACT_ADDRESSES.TGE_SALE;

  // 领取交易状态
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  // 从合约读取用户信息（参考 GBC-Mobile 的逻辑）
  const {
    data: userInfo,
    isLoading: isLoadingUserInfo,
    refetch: refetchUserInfo
  } = useReadContract({
    address: tgeSaleAddress,
    abi: TGE_SALE_ABI,
    functionName: "getUserInfo",
    args: address ? [address] : undefined,
    query: {
      enabled: !!open && !!address && !!tgeSaleAddress
    }
  });

  // 从合约读取可领取数量（可选，如果getUserInfo已包含claimableTokens则不需要）
  const {
    data: claimableAmount,
    isLoading: isLoadingClaimableAmount,
    refetch: refetchClaimableAmount
  } = useReadContract({
    address: tgeSaleAddress,
    abi: TGE_SALE_ABI,
    functionName: "getClaimableAmount",
    args: address ? [address] : undefined,
    query: {
      enabled: !!open && !!address && !!tgeSaleAddress
    }
  });

  // 计算用户信息（参考 GBC-Mobile 的逻辑）
  const userPurchased = useMemo(() => {
    if (!userInfo || !userInfo.totalTokens) return "0";
    return formatEther(userInfo.totalTokens);
  }, [userInfo]);

  const userClaimable = useMemo(() => {
    // 优先使用getUserInfo返回的claimableTokens，如果没有则使用getClaimableAmount
    if (userInfo && userInfo.claimableTokens) {
      return formatEther(userInfo.claimableTokens);
    }
    if (claimableAmount) {
      return formatEther(claimableAmount);
    }
    return "0";
  }, [userInfo, claimableAmount]);

  const claimedTokens = useMemo(() => {
    if (!userInfo || !userInfo.claimedTokens) return "0";
    return formatEther(userInfo.claimedTokens);
  }, [userInfo]);

  // 刷新数据
  const isRefreshing = isLoadingUserInfo || isLoadingClaimableAmount;

  const handleRefresh = async () => {
    await Promise.all([
      refetchUserInfo(),
      refetchClaimableAmount()
    ]);
  };

  // 计算总可领取金额（USDT）
  const totalClaimableUsdt = useMemo(() => {
    const claimableToken = parseFloat(userClaimable || "0");
    return parseFloat(convertGbcToUsdt(claimableToken.toString()));
  }, [userClaimable, convertGbcToUsdt]);

  // 处理领取操作（参考 GBC-Mobile 的 claimTokens 逻辑）
  const handleClaimAction = async () => {
    if (!isConnected) {
      alert("请先连接钱包");
      return;
    }

    if (!tgeSaleAddress || !address || !walletClient || !publicClient) {
      alert("合约地址、用户地址或客户端不可用");
      return;
    }

    const claimableAmountValue = parseFloat(userClaimable || "0");
    if (claimableAmountValue <= 0) {
      alert("暂无可领取");
      return;
    }

    try {
      setIsClaiming(true);
      setClaimError(null);

      console.log("🚀 开始领取代币...");
      console.log("用户地址:", address);
      console.log(`可领取数量: ${claimableAmountValue} GBC`);

      // 使用 walletClient 执行领取交易
      const transactionHash = await walletClient.writeContract({
        address: tgeSaleAddress,
        abi: TGE_SALE_ABI,
        functionName: "claimTokens"
      });

      console.log("✅ 领取交易已提交，哈希:", transactionHash);

      // 等待交易确认
      console.log("⏳ 等待交易确认...");
      const receipt = await publicClient.waitForTransactionReceipt({
        hash: transactionHash,
        timeout: 5 * 60 * 1000, // 5分钟超时
        confirmations: 1 // 等待1个确认
      });

      console.log("📝 交易收据:", receipt);

      // 检查交易状态
      if (receipt.status !== "success") {
        throw new Error("领取交易执行失败");
      }

      console.log("✅ 领取交易执行成功！");

      // 等待一段时间让区块链状态同步
      console.log("⏳ 等待区块链状态同步...");
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // 刷新用户信息
      console.log("🔄 开始刷新用户信息...");
      await handleRefresh();

      console.log("✅ 领取流程完成！");
      alert("领取成功！");

      onClaimSuccess?.();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "领取失败";
      console.error("❌ 领取代币失败:", error);
      setClaimError(errorMessage);
      alert(`领取失败: ${errorMessage}`);
    } finally {
      setIsClaiming(false);
    }
  };

  // 获取领取按钮状态（参考 GBC-Mobile 的 getClaimButtonState）
  const getClaimButtonState = useMemo(() => {
    if (isRefreshing) {
      return {
        text: "加载中...",
        disabled: true,
        bgColor: colors.gray
      };
    }

    if (!isConnected) {
      return {
        text: "请先连接钱包",
        disabled: true,
        bgColor: colors.gray
      };
    }

    const claimableAmount = parseFloat(userClaimable || "0");
    if (isClaiming) {
      return {
        text: "领取中...",
        disabled: true,
        bgColor: "#f59e0b" // yellow-600
      };
    }
    if (claimableAmount <= 0) {
      return {
        text: "暂无可领取",
        disabled: true,
        bgColor: colors.gray
      };
    }


    return {
      text: "领取",
      disabled: false,
      bgColor: "#16a34a" // green-600
    };
  }, [isRefreshing, isConnected, userClaimable, isClaiming]);

  if (!open) return null;

  return (
    <Box
      onClick={onClose}
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgcolor: "rgba(68, 69, 70, 0.6)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: "20px"
      }}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: "90vw",
          maxWidth: "400px",
          borderRadius: "16px",
          bgcolor: colors.white,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }}
      >
        {/* 标题栏 */}
        <Box
          sx={{
            p: "20px",
            borderBottom: `1px solid ${colors.gray}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: "bold",
              color: colors.textDark
            }}
          >
            您的锁仓额度
          </Typography>
          <Box
            onClick={onClose}
            sx={{
              width: "24px",
              height: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: colors.textGray,
              "&:hover": {
                color: colors.textDark
              }
            }}
          >
            ✕
          </Box>
        </Box>

        {/* 内容区域（参考 GBC-Mobile 的展示内容） */}
        <Box
          sx={{
            p: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "16px"
          }}
        >
          {/* 锁仓额度 */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.primary,
                fontWeight: "500"
              }}
            >
              锁仓额度：
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {isRefreshing ? (
                <Typography sx={{ fontSize: "14px", color: colors.textGray }}>
                  加载中...
                </Typography>
              ) : (
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.primary,
                    fontWeight: "500"
                  }}
                >
                  {parseFloat(userPurchased || "0").toFixed(2)} GBC
                </Typography>
              )}
            </Box>
          </Box>

          {/* 待领取 GBC */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.primary,
                fontWeight: "500"
              }}
            >
              待领取 GBC：
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {isRefreshing ? (
                <Typography sx={{ fontSize: "14px", color: colors.textGray }}>
                  加载中...
                </Typography>
              ) : (
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: colors.primary,
                    fontWeight: "500"
                  }}
                >
                  {parseFloat(userClaimable || "0").toFixed(2)} GBC
                </Typography>
              )}
            </Box>
          </Box>

          {/* 已领取 GBC */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: colors.primary,
                fontWeight: "500"
              }}
            >
              已领取 GBC：
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {isRefreshing ? (
                <Typography sx={{ fontSize: "14px", color: colors.textGray }}>
                  加载中...
                </Typography>
              ) : (
                <>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: colors.primary,
                      fontWeight: "500"
                    }}
                  >
                    {parseFloat(claimedTokens || "0").toFixed(2)} GBC
                  </Typography>
                  {/* 刷新按钮 */}
                  <Box
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRefresh();
                    }}
                    disabled={isRefreshing}
                    sx={{
                      p: "4px",
                      borderRadius: "50%",
                      cursor: isRefreshing ? "not-allowed" : "pointer",
                      color: isRefreshing ? colors.textGray : colors.primary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.3s",
                      "&:hover": {
                        bgcolor: isRefreshing ? "transparent" : colors.primary + "10"
                      }
                    }}
                    title={isRefreshing ? "正在刷新数据..." : "刷新数据"}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: isRefreshing ? "rotate(360deg)" : "none",
                        transition: "transform 0.3s"
                      }}
                    >
                      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* 领取按钮（参考 GBC-Mobile 的领取按钮） */}
        <Box
          sx={{
            p: "20px",
            borderTop: `1px solid ${colors.gray}`
          }}
        >
          <Box
            onClick={() => !getClaimButtonState.disabled && handleClaimAction()}
            sx={{
              width: "100%",
              py: "12px",
              borderRadius: "12px",
              bgcolor: getClaimButtonState.bgColor,
              color: colors.white,
              fontSize: "16px",
              fontWeight: "bold",
              textAlign: "center",
              cursor: getClaimButtonState.disabled ? "not-allowed" : "pointer",
              opacity: getClaimButtonState.disabled ? 0.6 : 1,
              pointerEvents: getClaimButtonState.disabled ? "none" : "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              transition: "all 0.2s",
              "&:hover": {
                bgcolor: getClaimButtonState.disabled
                  ? getClaimButtonState.bgColor
                  : getClaimButtonState.bgColor + "DD"
              }
            }}
          >
            <Typography>{getClaimButtonState.text}</Typography>
            {isClaiming && (
              <Box
                sx={{
                  width: "12px",
                  height: "12px",
                  border: "2px solid white",
                  borderTop: "transparent",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  "@keyframes spin": {
                    "0%": { transform: "rotate(0deg)" },
                    "100%": { transform: "rotate(360deg)" }
                  }
                }}
              />
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
