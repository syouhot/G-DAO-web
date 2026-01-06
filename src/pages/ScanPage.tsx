import { Box, Typography } from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useRef, useCallback, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { useWallet } from "../hooks/web3";

const ScanPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isProcessingRef = useRef<boolean>(false); // 防止重复处理扫描结果
  const lastScanResultRef = useRef<string | null>(null); // 记录上次扫描结果，用于防抖
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null); // 防抖定时器
  const [isScanning, setIsScanning] = useState<boolean>(false); // 扫描器是否正在运行
  const [error, setError] = useState<string | null>(null); // 错误信息
  const [isInitializing, setIsInitializing] = useState<boolean>(true); // 是否正在初始化
  
  // 获取当前用户地址
  const { address: currentAddress } = useWallet();

  // 获取 URL 参数
  const toParam = searchParams.get("to");
  const fromParam = searchParams.get("from");

  // 处理扫描结果
  const handleScanResult = useCallback((result: string) => {
    
    
    // 防止重复处理：如果扫描器已经被停止，不再处理
    if (!scannerRef.current || isProcessingRef.current) {
      return;
    }


    // 防抖：如果结果与上次相同，且距离上次处理时间很短，则忽略
    if (lastScanResultRef.current === result && scanTimeoutRef.current) {
      return;
    }

    // 清除之前的防抖定时器
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
    }
    // 设置防抖：延迟 150ms 处理，平衡响应速度和稳定性
    scanTimeoutRef.current = setTimeout(() => {
      // 再次检查状态
      if (!scannerRef.current || isProcessingRef.current) {
        return;
      }

      // 标记为正在处理
      isProcessingRef.current = true;
      lastScanResultRef.current = result;
 
      
      // 构建跳转路径：优先使用 to，没有 to 则使用 from
      const targetPath = toParam || fromParam || "/payment";

    // 处理路径：如果是完整 URL，提取路径部分；如果是相对路径，直接使用
    let pathname = targetPath;
    let searchParams = new URLSearchParams();
    
    try {
      // 尝试解析为完整 URL
      const url = new URL(targetPath, window.location.origin);
      pathname = url.pathname;
      // 保留原有的查询参数
      url.searchParams.forEach((value, key) => {
        searchParams.set(key, value);
      });
    } catch {
      // 如果不是完整 URL，直接使用作为路径
      const pathParts = targetPath.split("?");
      pathname = pathParts[0];
      if (pathParts[1]) {
        searchParams = new URLSearchParams(pathParts[1]);
      }
    }
    
    // 解析二维码内容并检查地址
    let isValidAddress = false;
    let scannedAddress: string | null = null;
    let qrData: { 
      type?: string; 
      recipient?: string; 
      address?: string; 
      username?: string;
      userId?: number;
      concessionBps?: number 
    } | null = null;
    
    try {
      // 尝试解析为 JSON（新格式）
      qrData = JSON.parse(result);
      // 支持两种类型：payment 和 power-red-packet
      if (qrData && (qrData.type === "payment" || qrData.type === "power-red-packet")) {
        // 新格式：可能包含 recipient（旧格式）或 address（新格式）
        const address = qrData.address || qrData.recipient;
        if (address) {
          scannedAddress = address;
          isValidAddress = true;
        } else {
          // 没有地址信息，使用旧逻辑
          searchParams.set("scanResult", encodeURIComponent(result));
        }
      } else {
        // 不是新格式，使用旧逻辑
        searchParams.set("scanResult", encodeURIComponent(result));
      }
    } catch {
      // 如果不是 JSON，可能是旧格式的地址，尝试作为地址处理
      if (result.startsWith("0x") && result.length === 42) {
        scannedAddress = result;
        isValidAddress = true;
      } else {
        // 其他格式，直接传递
        searchParams.set("scanResult", encodeURIComponent(result));
      }
    }
      
    
    // 如果扫描到的是地址，检查是否为当前用户自己
    if (isValidAddress && scannedAddress) {
      if (currentAddress && scannedAddress.toLowerCase() === currentAddress.toLowerCase()) {
        alert("不能扫描自己的地址，请扫描其他用户的收款地址");
        // 不停止扫描，继续扫描
        // 重置处理状态，允许继续扫描
        isProcessingRef.current = false;
        return;
      }
      
      // 地址有效且不是自己的，停止扫描并设置参数
      if (scannerRef.current) {
        try {
          scannerRef.current
            .stop()
            .catch((err) => {
              console.error("停止扫描失败:", err);
            });
        } catch (e) {
          console.error("停止扫描失败:", e);
        }
      }
      // 设置收款人参数
      if (qrData && (qrData.type === "payment" || qrData.type === "power-red-packet")) {
        // 新格式 JSON（支持 payment 和 power-red-packet 两种类型）
        const address = qrData.address || qrData.recipient;
        if (address) {
          searchParams.set("recipient", address);
          // 如果新格式没有 concessionBps，使用默认值
          if (qrData.concessionBps !== undefined) {
            searchParams.set("concessionBps", qrData.concessionBps.toString());
          } else {
            // power-red-packet 新格式可能没有 concessionBps，使用默认值
            searchParams.set("concessionBps", "500");
          }
          searchParams.set("scanResult", encodeURIComponent(result));
        }
      } else if (result.startsWith("0x") && result.length === 42) {
        // 旧格式地址
        searchParams.set("recipient", result);
        searchParams.set("concessionBps", "500"); // 默认 5%
        searchParams.set("scanResult", encodeURIComponent(result));
      }
      
      // 跳转
      navigate(pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ""));
    } else {
      // 不是地址格式，停止扫描并跳转
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .catch((err) => {
            console.error("停止扫描失败:", err);
          });
      }
      // 跳转
      navigate(pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ""));
    }

      // 处理完成后重置状态（延迟重置，确保导航已完成）
      setTimeout(() => {
        isProcessingRef.current = false;
        lastScanResultRef.current = null;
      }, 1000);
    }, 150); // 150ms 防抖延迟，提高响应速度
  }, [toParam, fromParam, navigate, currentAddress]);

  // 停止扫描
  const stopScanning = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (err) {
        console.error("停止扫描失败:", err);
        setIsScanning(false);
      }
    }
  }, []);

  // 启动扫描
  const startScanning = useCallback(async () => {
    // 如果扫描器已经在运行，先停止
    if (scannerRef.current) {
      try {
        await stopScanning();
      } catch (err) {
        console.error("停止已有扫描器失败:", err);
      }
    }

    setIsInitializing(true);
    setError(null);

    // 使用 ref 查找 DOM 元素，更可靠
    const scanContainer = scanContainerRef.current?.querySelector("#scan-container") as HTMLElement;
    if (!scanContainer) {
      console.error("扫描容器元素不存在，等待 DOM 就绪");
      // 延迟重试，最多重试 10 次
      let retryCount = 0;
      const maxRetries = 10;
      const checkContainer = () => {
        const container = scanContainerRef.current?.querySelector("#scan-container") as HTMLElement;
        if (container) {
          // 找到容器后继续启动扫描
          setTimeout(() => startScanning(), 50);
        } else if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(checkContainer, 100);
        } else {
          setError("无法找到扫描容器，请刷新页面重试");
          setIsInitializing(false);
        }
      };
      setTimeout(checkContainer, 100);
      return;
    }

    try {
      // 创建扫描器实例，启用实验性功能以提高性能
      const html5QrCode = new Html5Qrcode("scan-container", {
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true // 使用浏览器原生 BarcodeDetector API（如果支持）
        },
        verbose: true
      });
      scannerRef.current = html5QrCode;

      // 启动扫描，优化配置以提高识别率
      // 注意：cameraIdOrConfig 只能包含一个键，不能同时包含 facingMode、width、height
      await html5QrCode.start(
        { 
          facingMode: "environment" // 使用后置摄像头
        },
        {
          fps: 30, // 提高帧率，提高识别速度和准确率
          // 设置 qrbox 聚焦扫描区域，提高识别率
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1, 
          rememberLastUsedCamera: true, // 记住上次使用的摄像头
          disableFlip: true, // 后置摄像头不需要翻转检测，提高性能
          // 视频约束：启用自动对焦以提高二维码识别率
          videoConstraints: {
            facingMode: "environment", // 使用后置摄像头
            focusMode: "continuous" // 启用连续自动对焦
          },
          // 支持的扫描格式
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE
          ]
        },
        (decodedText) => {
          // 防止重复处理
          if (scannerRef.current) {
            handleScanResult(decodedText);
          }
        },
        (errorMessage) => {
          // 只记录非预期的错误，忽略正常的"未找到二维码"错误
          // html5-qrcode 在未找到二维码时会频繁调用此回调，这是正常行为
          // 只有当错误不是 "NotFoundException" 时才记录
          if (errorMessage && !errorMessage.includes("NotFoundException") && !errorMessage.includes("No QR code found")) {
            // console.warn("扫描错误:", errorMessage);
          }
        }
      );
      
      // 扫描器启动成功
      setIsScanning(true);
      setIsInitializing(false);
      setError(null);
    } catch (err: any) {
      console.error("启动扫描失败:", err);
      setIsScanning(false);
      setIsInitializing(false);
      
      // 检查是否是权限问题
      if (err?.name === "NotAllowedError" || err?.message?.includes("permission") || err?.message?.includes("Permission denied")) {
        const errorMsg = "需要摄像头权限才能扫描二维码，请在浏览器设置中允许访问摄像头";
        setError(errorMsg);
        alert(errorMsg);
      } else if (err?.name === "NotFoundError" || err?.message?.includes("camera") || err?.message?.includes("No camera found")) {
        const errorMsg = "未找到摄像头设备，请检查设备是否连接了摄像头";
        setError(errorMsg);
        alert(errorMsg);
      } else if (err?.name === "NotReadableError" || err?.message?.includes("Could not start video source")) {
        const errorMsg = "摄像头被其他应用占用，请关闭其他使用摄像头的应用后重试";
        setError(errorMsg);
        alert(errorMsg);
      } else {
        // 其他错误，显示通用提示
        const errorMsg = err?.message || "启动摄像头失败，请刷新页面重试";
        setError(errorMsg);
        console.error("扫描启动失败详情:", err);
        alert(errorMsg);
      }
      
      // 清理引用
      scannerRef.current = null;
    }
  }, [handleScanResult, stopScanning]);

  // 处理图片选择
  const handleImageSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (!file) return;

    try {
      // 停止当前扫描
      await stopScanning();

      // 创建新的扫描器实例用于解析图片
      const html5QrCode = new Html5Qrcode("scan-container");
      scannerRef.current = html5QrCode;
      html5QrCode
        .scanFile(file, true)
        .then((decodedText) => {
          handleScanResult(decodedText);
          html5QrCode.clear();
        })
        .catch((err) => {
          console.error("解析图片失败:", err);
          alert("无法识别二维码，请选择包含有效二维码的图片");
          html5QrCode.clear();
          // 重新启动扫描
          startScanning();
        });
    } catch (err) {
      console.error("处理图片失败:", err);
      // 重新启动扫描
      startScanning();
    }

    // 清空 input 值，以便可以重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [stopScanning, handleScanResult, startScanning]);

  // 打开相册
  const handleOpenAlbum = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // 组件挂载时启动扫描
  useEffect(() => {
    // 使用 setTimeout 确保 DOM 完全渲染后再启动扫描
    const timer = setTimeout(() => {
      startScanning();
    }, 200);

    // 组件卸载时停止扫描
    return () => {
      clearTimeout(timer);
      // 清除防抖定时器
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
      stopScanning();
      // 重置状态
      isProcessingRef.current = false;
      lastScanResultRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // 只在组件挂载时执行一次

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 摄像头内容背景 - 全屏显示 */}
      <Box
        ref={scanContainerRef}
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
          backgroundColor: error ? "rgba(0, 0, 0, 0.8)" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          "& #scan-container": {
            // width: "100% !important",
            // height: "100% !important",
            // position: "relative",
            // minHeight: "100vh",
            // display: "flex",
            // alignItems: "center",
            // justifyContent: "center",
            // "& video": {
            //   width: "100% !important",
            //   height: "100% !important",
            //   objectFit: "cover",
            //   display: "block"
            // },
            // "& canvas": {
            //   width: "100% !important",
            //   height: "100% !important",
            //   objectFit: "cover",
            //   display: "block"
            // },
            // "& img": {
            //   width: "100% !important",
            //   height: "100% !important",
            //   objectFit: "cover",
            //   display: "block"
            // }
          }
        }}
      >
        {/* 二维码扫描容器 - 全屏显示摄像头内容 */}
        <div
          id="scan-container"
          style={{
            width: "100%",
            // height: "100%",
            // minHeight: "100vh"
          }}
        />
      </Box>

      {/* 半透明遮罩层 - 突出扫描区域 */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          bgcolor: "transparent",
          zIndex: 1,
          // 在扫描区域创建透明窗口
          // "&::before": {
          //   content: '""',
          //   position: "absolute",
          //   top: "50%",
          //   left: "50%",
          //   transform: "translate(-50%, -50%)",
          //   width: "240px",
          //   height: "240px",
          //   borderRadius: "10.16px",
          //   // 使用 box-shadow 创建透明窗口效果
          //   boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.5)"
          // }
        }}
      />

      {/* 返回按钮 */}
      <Box
        onClick={() => navigate(-1)}
        sx={{
          position: "absolute",
          top: "30px",
          left: "16px",
          zIndex: 2,
          width: "17px",
          height: "17px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <svg width="8.16" height="14.08" viewBox="0 0 8.16 14.08" fill="none">
          <path
            d="M2.10998 7.04141L7.90192 1.44257C8.24329 1.11201 8.24329 0.577028 7.90192 0.247524C7.56056 -0.082508 7.00672 -0.082508 6.66536 0.247524L0.255636 6.44402C-0.085212 6.77405 -0.085212 7.3093 0.255636 7.6383L6.66536 13.8345C6.83657 13.9996 7.06034 14.0821 7.28415 14.0821C7.50798 14.0821 7.73175 13.9995 7.90192 13.834C8.24329 13.504 8.24329 12.9698 7.90192 12.6397L2.10998 7.04141Z"
            // paint_1:0745 - 灰色
            fill="#94A3B8"
          />
        </svg>
      </Box>

      {/* 扫描区域容器 - 遮罩层 */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 2,
          width: "350px",
          height: "240px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none" // 让点击事件穿透到摄像头
        }}
      >
        {/* 扫描框外框 */}
        {/* <Box
          sx={{
            position: "relative",
            width: "240px",
            height: "240px",
            // paint_1:0810 - 浅蓝色边框
            border: "1px solid #B0D8FC",
            borderRadius: "10.16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none"
          }}
        > */}
          {/* 扫描框内框 - 透明，让摄像头内容显示 */}
          {/* <Box
            sx={{
              width: "226px",
              height: "226px",
              borderRadius: "8px",
              border: "1px solid rgba(176, 216, 252, 0.3)",
              pointerEvents: "none"
            }}
          /> */}

          {/* 渐变条 */}
          {/* <Box
            sx={{
              position: "absolute",
              left: "0",
              width: "240px",
              height: "5px",
              // paint_1:0807 - 渐变条
              background:
                "linear-gradient(270deg, rgba(57, 191, 250, 0) 5%, #3ABCF6 53%, rgba(58, 188, 246, 0) 100%)",
              // 动画：上下移动
              animation: "scanLineMove 2s ease-in-out infinite",
              "@keyframes scanLineMove": {
                "0%": {
                  top: "0px",
                  opacity: 0.3
                },
                "50%": {
                  top: "235px", // 240px - 5px (渐变条高度)
                  opacity: 1
                },
                "100%": {
                  top: "0px",
                  opacity: 0.3
                }
              }
            }}
          /> */}
        </Box>
      {/* </Box> */}

      {/* 提示文字 */}
      <Box
        sx={{
          position: "absolute",
          top: "calc(50% + 150px)", // 扫描框中心 + 扫描框高度的一半 + 间距
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 2,
          textAlign: "center",
          width: "100%",
          px: "16px"
        }}
      >
        {isInitializing ? (
          <Typography
            sx={{
              fontSize: "12px",
              fontFamily: "PingFang SC",
              color: "#FFFFFF",
              lineHeight: "auto"
            }}
          >
            正在启动摄像头...
          </Typography>
        ) : error && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "center" }}>
            <Typography
              sx={{
                fontSize: "12px",
                fontFamily: "PingFang SC",
                color: "#FF6B6B",
                lineHeight: "auto"
              }}
            >
              {error}
            </Typography>
            <Typography
              onClick={() => {
                setError(null);
                startScanning();
              }}
              sx={{
                fontSize: "12px",
                fontFamily: "PingFang SC",
                color: "#3ABCF6",
                lineHeight: "auto",
                cursor: "pointer",
                textDecoration: "underline"
              }}
            >
              点击重试
            </Typography>
          </Box>
        )}
      </Box>

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleImageSelect}
      />

      {/* 相册按钮 */}
      <Box
        sx={{
          position: "fixed",
          // bottom: "10vh",
          top: "2vh",
          right: "4vw",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mx: "auto",
          cursor: "pointer"
        }}
        onClick={handleOpenAlbum}
      >
        {/* 相册按钮容器 */}
        <Box
          sx={{
            width: "47px",
            height: "47px",
            // paint_1:0824 - 深灰色背景
            bgcolor: "#3B3B3B",
            borderRadius: "10.16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: "12px"
          }}
        >
          {/* 相机图标 */}
          <Box
            sx={{
              width: "24.14px",
              height: "20.32px",
              position: "relative"
            }}
          >
            {/* 相机外框 */}
            <Box
              sx={{
                width: "24.14px",
                height: "20.32px",
                border: "2px solid #FFFFFF",
                borderRadius: "3.81px",
                position: "relative"
              }}
            >
              {/* 相机镜头 */}
              <Box
                sx={{
                  position: "absolute",
                  top: "3.81px",
                  left: "5.08px",
                  width: "3.81px",
                  height: "3.81px",
                  borderRadius: "50%",
                  bgcolor: "#FFFFFF"
                }}
              />
              {/* 相机闪光灯 */}
              <Box
                sx={{
                  position: "absolute",
                  bottom: "9.75px",
                  left: "1.27px",
                  width: "17.78px",
                  height: "9.32px"
                }}
              >
                <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
                  <path
                    d="M6.53757 0.793506Q1.10684 3.52185 -0.936148 8.96129Q-1 9.1313 -1 9.3129Q-1 9.41139 -0.980785 9.50799Q-0.96157 9.60459 -0.923879 9.69558Q-0.886188 9.78658 -0.83147 9.86847Q-0.776751 9.95036 -0.707107 10.02Q-0.637463 10.0896 -0.55557 10.1444Q-0.473678 10.1991 -0.382683 10.2368Q-0.291689 10.2745 -0.19509 10.2937Q-0.0984914 10.3129 0 10.3129Q0.0758669 10.3129 0.150865 10.3015Q0.225864 10.29 0.298277 10.2674Q0.370691 10.2447 0.438861 10.2115Q0.507032 10.1782 0.569399 10.135Q0.631766 10.0918 0.686903 10.0396Q0.742039 9.98754 0.788682 9.9277Q0.835325 9.86787 0.872407 9.80168Q0.909489 9.73549 0.936162 9.66447L0.936467 9.66366Q2.7044 4.95746 7.43541 2.58065Q12.1955 0.189215 17.5611 1.3959Q17.5627 1.39625 17.5642 1.3966Q17.6726 1.42101 17.7838 1.42101Q17.8823 1.42101 17.9789 1.40179Q18.0755 1.38258 18.1665 1.34489Q18.2575 1.3072 18.3394 1.25248Q18.4212 1.19776 18.4909 1.12811Q18.5605 1.05847 18.6153 0.976578Q18.67 0.894685 18.7077 0.803691Q18.7454 0.712697 18.7646 0.616098Q18.7838 0.519499 18.7838 0.421008Q18.7838 0.33647 18.7696 0.253131Q18.7554 0.169793 18.7274 0.0900195Q18.6994 0.0102463 18.6585 -0.0636974Q18.6175 -0.137641 18.5647 -0.203656Q18.5119 -0.269672 18.4487 -0.325885Q18.3856 -0.382098 18.3139 -0.426914Q18.2422 -0.471729 18.164 -0.503875Q18.0858 -0.536021 18.0034 -0.554585Q11.9382 -1.91973 6.53757 0.793506Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* 相册文字 */}
        <Typography
          sx={{
            // font_1:0820 - 字体样式
            fontSize: "15px",
            fontFamily: "PingFang SC",
            fontWeight: "500",
            lineHeight: "23px",
            // paint_1:0410 - 白色文字
            color: "#8997aa"
          }}
        >
          相册
        </Typography>
      </Box>
    </Box>
  );
};

export default ScanPage;
