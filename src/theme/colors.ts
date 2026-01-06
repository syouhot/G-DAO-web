/**
 * Design tokens from MasterGo
 * 设计系统颜色变量，统一管理项目中的颜色值
 */
export const colors = {
  // paint_1:0334 - 背景渐变
  bgGradient: "linear-gradient(180deg, #D4EAFF 19%, #6DB3F9 57%)",
  // paint_1:0554 - 深色文字
  textDark: "#0C1828",
  // paint_1:0608 - 白色
  white: "#FFFFFF",
  // paint_1:0460 - 灰色占位
  gray: "#D8D8D8",
  // paint_1:0630 - 次要文字
  textSecondary: "#91A0BB",
  // paint_1:0623 - 橙色（收益）
  orange: "#F97B19",
  blue: "#02B5F8",
  // paint_1:0456 - 深灰文字
  textGray: "#001F2A",
  // paint_1:0676 - 毛玻璃背景
  glassBg:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.47) 0%, rgba(231, 241, 255, 0.45) 100%)",
  // paint_1:0678 - 边框渐变
  borderGradient:
    "linear-gradient(0deg, rgba(102, 161, 250, 0.12) 0%, #FFFFFF 100%)",
  // paint_1:0716 - 卡片背景
  cardBg: "#ECF6FF",
  // paint_1:0708 - 标题渐变
  titleGradient: "linear-gradient(270deg, #0C1828 0%, #104B99 100%)",
  // paint_1:0918 - 账户卡片背景
  accountCardBg: "#F7F7FB",
  // paint_1:0687 - 主色
  primary: "black",
  // paint_1:1109 - 底部导航文字
  navText: "#3D3D3D",
  // 黑色
  black: "#000000",
  // paint_4:01829 - 标签背景
  tagBg: "#DDE6EE",
  // paint_4:01835 - 标签文字
  tagText: "#575C64",
  // paint_1:1217 - 标签栏背景
  tabBg: "#E5F2FD",
  // paint_1:0918 - 账户卡片背景
  accountCardOneBg: "#E4FAFF",
  accountCardTwoBg: "#F1EFFF"
} as const;
