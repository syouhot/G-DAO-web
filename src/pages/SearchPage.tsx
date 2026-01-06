import { Box, Typography, InputBase } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { colors } from "../theme/colors";

// 热门搜索标签数据
const hotSearchTags = ["手机", "代金劵"];

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState("");

  const handleSearch = () => {
    // TODO: 实现搜索逻辑
    console.log("搜索关键词:", searchKeyword);
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        pb: "50px",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 顶部导航栏 */}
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
            width: "18px",
            height: "18px"
          }}
        >
          <svg width="9" height="18" viewBox="0 0 9 18" fill="none">
            <path
              d="M8.01064 0C7.8111 0 7.61057 0.082455 7.4459 0.251377L0.685813 7.18944C0.24988 7.63682 0 8.27379 0 8.93724C0 9.60791 0.254815 10.2539 0.698973 10.7099L7.5571 17.7485C7.92806 18.1293 8.48178 18.0711 8.79384 17.6187C9.1059 17.1663 9.05836 16.491 8.6874 16.1104L1.82944 9.07186C1.77499 9.01588 1.75558 8.96573 1.75558 8.93724C1.75558 8.90755 1.77828 8.86662 1.81628 8.8275L8.57636 1.88964C8.94732 1.50907 8.99486 0.833779 8.6828 0.38138C8.50908 0.129801 8.26068 -2.0062e-10 8.01064 0Z"
              fill={colors.black}
            />
          </svg>
        </Box>

        {/* 标题 */}
        <Typography
          sx={{
            fontSize: "17px",
            fontWeight: "500",
            lineHeight: "21px",
            color: "#1D1605",
            textAlign: "center"
          }}
        >
          搜索
        </Typography>

        {/* 占位，保持标题居中 */}
        <Box sx={{ width: "18px" }} />
      </Box>

      {/* 搜索框区域 */}
      <Box
        sx={{
          px: "15px",
          pb: "12px",
          position: "relative"
        }}
      >
        {/* 搜索输入框容器 */}
        <Box
          sx={{
            // paint_1:0410 - 白色背景
            bgcolor: colors.white,
            borderRadius: "8px",
            px: "10px",
            py: "6px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            width: "100%",
            position: "relative",
            pr: "60px" // 为搜索按钮留出空间
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle
              cx="6.67"
              cy="6.67"
              r="4.24"
              stroke="#A4ABB9"
              strokeWidth="1.44"
              fill="none"
            />
            <path
              d="M9.5 9.5L11.5 11.5"
              stroke="#A4ABB9"
              strokeWidth="1.44"
              strokeLinecap="round"
            />
          </svg>
          <InputBase
            placeholder="搜索店铺、商品"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            sx={{
              flex: 1,
              // font_4:9666 - 占位符字体
              fontSize: "11px",
              lineHeight: "16px",
              // paint_4:9668 - 占位符颜色
              color: "#A4ABB9",
              "&::placeholder": {
                color: "#A4ABB9",
                opacity: 1
              }
            }}
          />

          {/* 搜索按钮 - 悬浮在右侧 */}
          <Box
            onClick={handleSearch}
            sx={{
              // paint_1:0810 - 按钮背景色
              bgcolor: "#B0D8FC",
              borderRadius: "5px",
              px: "14px",
              py: "4px",
              cursor: "pointer",
              transition: "all 0.2s",
              position: "absolute",
              right: "6px",
              top: "50%",
              transform: "translateY(-50%)",
              "&:active": {
                opacity: 0.8
              }
            }}
          >
            <Typography
              sx={{
                // font_4:7776 - 按钮文字字体
                fontSize: "12px",
                fontWeight: "500",
                // paint_4:6994 - 按钮文字颜色
                color: "#273B76",
                whiteSpace: "nowrap"
              }}
            >
              搜索
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* 热门搜索区域 */}
      <Box sx={{ px: "17px", pt: "20px" }}>
        {/* 热门搜索标题 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "7.44px",
            mb: "10px"
          }}
        >
          {/* 火焰图标 */}
          <svg width="5" height="6" viewBox="0 0 5 6" fill="none">
            <path
              d="M0.170873 2.51106C-0.369823 3.97221 0.441049 5.34706 1.63802 5.67138C2.835 5.99569 3.85495 5.26572 4.34889 4.41453Q4.84283 3.56334 4.26353 1.77959Q4.07048 2.3066 3.91604 2.51104C3.7616 2.71548 3.38304 2.91786 3.38304 2.9179C3.38306 2.91792 4.07047 1.94174 3.72299 1.04989C3.3755 0.158023 2.72547 -0.407938 2.49381 0.362328C2.26215 1.13259 0.711569 1.0499 0.170873 2.51106Z"
              fill="url(#flameGradient)"
            />
            <path
              d="M-0.602075 2.22503Q-1.11914 3.62233 -0.48366 4.88747Q0.134365 6.11786 1.42249 6.46687Q2.57703 6.77969 3.64449 6.21122Q4.53409 5.73747 5.06174 4.82819Q5.74036 3.65873 5.0474 1.52502Q4.99676 1.3691 4.89031 1.24442Q4.78385 1.11975 4.6378 1.0453Q4.60778 1.03 4.57662 1.01721Q4.54212 0.882056 4.49093 0.75068Q4.30451 0.27222 4.06201 -0.0663898Q3.82007 -0.404205 3.52231 -0.602824Q2.96927 -0.971728 2.41711 -0.741126Q1.91641 -0.532012 1.71722 0.0843579Q1.70839 0.0916648 1.69447 0.102105Q1.60399 0.169947 1.28385 0.334178Q0.640523 0.664209 0.304051 0.944056Q-0.320171 1.46323 -0.602075 2.22503ZM3.75238 1.13307C3.8389 1.40513 3.83494 1.68194 3.78871 1.9338C3.77402 2.01379 3.75508 2.09126 3.73341 2.16526C3.69862 2.28411 3.65681 2.39401 3.61439 2.49104C3.50261 2.74669 3.38653 2.91295 3.38312 2.91779L3.38311 2.91781L3.38304 2.9179C3.38304 2.91788 3.52651 2.84117 3.67284 2.7345C3.7642 2.6679 3.85668 2.58962 3.91604 2.51104Q4.07048 2.3066 4.26353 1.77959Q4.39745 2.19196 4.47402 2.55449Q4.52728 2.80671 4.55279 3.0348Q4.6492 3.89702 4.34889 4.41453C3.85495 5.26572 2.835 5.99569 1.63802 5.67138C0.441049 5.34706 -0.369823 3.97221 0.170873 2.51106C0.711569 1.0499 2.26215 1.13259 2.49381 0.362328C2.71753 -0.381551 3.33145 0.120815 3.68624 0.959417C3.69883 0.989164 3.71109 1.01933 3.72299 1.04989C3.73377 1.07754 3.74355 1.10528 3.75238 1.13307Z"
              fill="#FFFBCC"
            />
            <defs>
              <linearGradient id="flameGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FF4800" />
                <stop offset="100%" stopColor="#FECB00" />
              </linearGradient>
            </defs>
          </svg>

          <Typography
            sx={{
              // font_4:9724 - 标题字体
              fontSize: "18px",
              fontWeight: "bold",
              lineHeight: "22.89px",
              // paint_4:9726 - 标题颜色
              color: "#6E7CB9"
            }}
          >
            热门搜索
          </Typography>
        </Box>

        {/* 热门搜索标签 */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: "11px"
          }}
        >
          {hotSearchTags.map((tag, index) => (
            <Box
              key={index}
              onClick={() => {
                setSearchKeyword(tag);
                handleSearch();
              }}
              sx={{
                // paint_1:0410 - 白色背景
                bgcolor: colors.white,
                borderRadius: "3px",
                px: "8px",
                py: "4px",
                // paint_4:9694 - 边框（透明）
                border: "1px solid transparent",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:active": {
                  opacity: 0.8
                }
              }}
            >
              <Typography
                sx={{
                  // font_1:1333 - 标签文字字体
                  fontSize: "12px",
                  fontWeight: "500",
                  // paint_4:9700 - 标签文字颜色
                  color: "#5B6792",
                  whiteSpace: "nowrap"
                }}
              >
                {tag}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default SearchPage;

