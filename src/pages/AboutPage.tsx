import React from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors } from "../theme/colors";
import three from "../assets/images/three.png";
import fengkou from "../assets/images/fengkou.png";
import baogao1 from "../assets/images/baogao.png";
import baogao2 from "../assets/images/baogao.jpg";

const advantages = [
  {
    title: "最早的市场",
    description: "全球首个Web3.0 + 链商 + DAO 模式",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/0RRGPJTYff.png"
  },
  {
    title: "最大的市场",
    description: "区块链无国界，Web3.0 重塑所有行业",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/zGzXzTT4ZQ.png"
  },
  {
    title: "竞争最小的市场",
    description: "不与行业竞争，只做融合与赋能",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/4hqKpdEcdt.png"
  }
];

const participationMethods = [
  {
    role: "服务商",
    requirement: "质押 5万 USDT（等值GBC）",
    benefits: ">佣金分红+云连锁",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/oLSsY4RQU8.png"
  },
  {
    role: "俱乐部",
    requirement: "质押1万 USDT（等值GBC）",
    benefits: ">社群+分红 +培育奖励",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/zNQKjebChU.png"
  },
  {
    role: "创客",
    requirement: "质押 1000 USDT（等值GBC）",
    benefits: ">推广佣金",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/oLSsY4RQU8.png"
  },
  {
    role: "商家",
    requirement: "质押 1000 USDT（等值GBC） ",
    benefits: ">算力翻倍+货款秒结",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/X5oOxD66S2.png"
  },
  {
    role: "消费者",
    requirement: "消费 ≥50USDT>算力奖励",
    icon: "https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/zNQKjebChU.png"
  }
];

const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white w-full mx-auto">
      {/* 标题栏 */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          py: "10px",
          px: "15px",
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
            fontSize: "18px",
            fontWeight: "bold",
            color: colors.textDark,
            textAlign: "center"
          }}
        >
          平台介绍
        </Typography>
        <Box sx={{ width: "24px" }} />
      </Box>

      {/* Hero Section with Gradient Background */}
      <section className="relative h-[237px] bg-gradient-to-b from-[#4C8FDA] to-[#EAF5FF]">
        <img
          src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/7ApMtNSgSj.png"
          alt="Background"
          className="absolute right-0 top-[-14px] w-[260.47px] h-[245.27px] object-cover"
        />
        <div className="absolute left-8 top-12">
          <h1 className="text-[#114D7E] text-[26.94px] font-extrabold leading-[29.63px] mb-1">
            「关于G-DAO」
          </h1>
          <p className="text-white text-[13.61px] font-normal leading-[19.71px] text-center">
            About us
          </p>
          <div className="mt-4 space-y-1">
            <p className="text-[#346892] text-[8px] font-normal leading-[11.2px]">
              去中心化自治
            </p>
            <p className="text-[#346892] text-[8px] font-normal leading-[11.2px] ml-4">
              重构分配关系
            </p>
            <p className="text-[#346892] text-[8px] font-normal leading-[11.2px] ml-8">
              推动共同富裕
            </p>
          </div>
        </div>
      </section>

      {/* About G-DAO Section */}
      <section className="px-4 py-6 relative mb-8">
        <div className="bg-white rounded-[10px] p-6 mb-4 relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-4 h-4 bg-[#114D7E] rounded-[2px] flex items-center justify-center">
              <span className="text-white text-[12px] font-medium">问</span>
            </div>
            <h2 className="text-[#3E6F98] text-[14px] font-semibold">
              什么是G-DAO？
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-2">
              <div className="w-4 h-4 bg-[#114D7E] rounded-[2px] flex items-center justify-center mt-1">
                <span className="text-white text-[12px] font-medium">答</span>
              </div>
              <p className="text-[#4390D0] text-[11px] font-normal leading-[15.4px]">
                G-DAO 是一个完全去中心化自治 DAO 组织，构建于 Web3.0
                赛道，由用户共建、共创、共享、共荣。
              </p>
            </div>

            <div className="ml-6">
              <p className="text-[#4390D0] text-[11px] font-normal leading-[15.4px]">
                平台股权与收益 100%
                分配给用户，人人皆可成为股东，共享平台成长红利，实现共同富裕。
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#3A7AAF] rounded-[10px] p-6 absolute left-5 top-1/2 w-full h-1/2">
          <div className="absolute right-4 top-4 text-white text-[40.22px] font-normal leading-[58.24px] opacity-10 rotate-90">
            「 G-DAO 」
          </div>
        </div>

        <div className="absolute right-4 top-[183px] text-[#9FD1FF] text-[30.9px] font-normal leading-[44.74px] opacity-10 rotate-90 z-0">
          「 G-DAO 」
        </div>
      </section>

      {/* Why Choose G-DAO Section */}
      <section className="relative py-16 px-4">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/hsQKgzdZnu.png')`
          }}
        />

        <div className="absolute inset-0 flex items-start justify-center pt-8">
          <h2 className="text-[#3A7AAF] text-4xl font-bold opacity-10 uppercase tracking-wider">
            Choose G-DAO
          </h2>
        </div>

        <div className="relative z-10 max-w-sm mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-[#295F8B] text-2xl font-bold mb-2">
              为什么选择G-DAO
            </h2>
          </div>

          <div className="space-y-8">
            {advantages.map((advantage, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <img
                    src={advantage.icon}
                    alt={advantage.title}
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-[#295F8B] font-semibold text-base mb-2">
                    {advantage.title}
                  </h3>
                  <p className="text-[#295F8B] text-sm leading-relaxed">
                    {advantage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trinity Innovation Section */}
      <section className="px-4 py-6">
        <img src={three} alt="" />
      </section>

      {/* Architecture Section */}
      <section className="bg-[#114D7E] px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-white text-[40px] font-extrabold leading-[44px] uppercase opacity-10 mb-[-10px]">
            architecture
          </div>
          <h2 className="text-white text-[24px] font-normal leading-[34.75px]">
            底层商业架构
          </h2>
        </div>

        <div className="space-y-8">
          {/* DID System */}
          <div className="flex items-start gap-4">
            <div className="bg-[#295F8B] rounded-[4px] p-4 w-[140px] h-[100px] flex items-center justify-center">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/ZZ7qqsvxxO.png"
                alt="DID System"
                className="w-[93.6px] h-[72px] object-cover"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-[#F2F9FF] text-[14px] font-semibold mb-2">
                DID 人才体系
              </h3>
              <div className="space-y-1 text-[#94CEFE] text-[10px] font-normal leading-[14px]">
                <p>构建关系网络体系</p>
                <p>建立贡献记录系统</p>
                <p>实现"一次绑定，多次变现"</p>
              </div>
            </div>
          </div>

          {/* GBC System */}
          <div className="flex items-start gap-4">
            <div className="bg-[#295F8B] rounded-[4px] p-4 w-[140px] h-[100px] flex items-center justify-center">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/bcjh1ubPCS.png"
                alt="GBC System"
                className="w-[97px] h-[75px] object-cover"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-[#F2F9FF] text-[14px] font-semibold mb-2">
                GBC 数字股权体系
              </h3>
              <div className="space-y-1 text-[#94CEFE] text-[10px] font-normal leading-[14px]">
                <p>用户消费或推广，即可获得GBC</p>
                <p>行为即贡献，贡献即奖励</p>
              </div>
            </div>
          </div>

          {/* G-DAO Application */}
          <div className="flex items-start gap-4">
            <div className="bg-[#295F8B] rounded-[6.67px] p-4 w-[140px] h-[100px] flex items-center justify-center">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/3kcdYWYBza.png"
                alt="G-DAO App"
                className="w-[90px] h-[90px] object-cover"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-[#F2F9FF] text-[14px] font-semibold mb-2">
                G-DAO应用
              </h3>
              <div className="space-y-1 text-[#94CEFE] text-[10px] font-normal leading-[14px]">
                <p>首个落地应用</p>
                <p>"花钱 =赚钱，支出 =收入"</p>
                <p>通用积分，循环复用，万业互联</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="bg-[#F2F9FF] px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-[#3A7AAF] text-[40px] font-extrabold leading-[44px] uppercase opacity-10 mb-[-10px]">
            G-DAO Vision
          </div>
          <h2 className="text-[#295F8B] text-[24px] font-normal leading-[34.75px]">
            G-DAO 愿景
          </h2>
        </div>

        <div className="text-center mb-6">
          <h3 className="text-[#3E6F98] text-[16px] font-normal leading-[19.2px] mb-2">
            打造开放式 Web3.0
          </h3>
          <p className="text-[#3E6F98] text-[14px] font-normal leading-[16.8px] mb-6">
            超级生态、建立无摩擦、无壁垒的商业文明
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start pl-10 gap-2">
            <div className="w-[7px] h-[7px] bg-[#3E6F98] rounded-[2px] mt-2"></div>
            <p className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
              打造一个全新的、开放式的 Web3.0 超级生态
            </p>
          </div>
          <div className="flex items-start pl-10 gap-2">
            <div className="w-[7px] h-[7px] bg-[#3E6F98] rounded-[2px] mt-2"></div>
            <p className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
              建立一个没有摩擦、障碍、壁垒的商业文明
            </p>
          </div>
          <div className="flex items-start pl-10 gap-2">
            <div className="w-[7px] h-[7px] bg-[#3E6F98] rounded-[2px] mt-2"></div>
            <p className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
              让价值分配更加合理、更加可信，实现共同富裕
            </p>
          </div>
        </div>

        <div className="mt-8">
          <img
            src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/8Y44XJG7Av.png"
            alt="Vision Background"
            className="w-full h-[98px] object-cover rounded-lg"
          />
        </div>
      </section>

      {/* Applications Section */}
      <section className="bg-[#F2F9FF] px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-[#3A7AAF] text-[40px] font-extrabold leading-[44px] uppercase opacity-10 mb-[-10px]">
            Application and
          </div>
          <h2 className="text-[#295F8B] text-[24px] font-normal leading-[34.75px]">
            应用与生态
          </h2>
        </div>

        <div className="mb-6">
          <p className="text-[#3E6F98] text-[14px] font-semibold leading-[19.6px] mb-4">
            G-DAO 的应用深入日常生活，真正做到虚实结合:
          </p>

          <div className="space-y-2 mb-6">
            <div className="flex items-start gap-2">
              <div className="w-[7px] h-[7px] bg-[#3E6F98] rounded-[2px] mt-2"></div>
              <div className="flex gap-4">
                <span className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
                  吃喝玩乐
                </span>
                <span className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
                  衣食住行
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-[7px] h-[7px] bg-[#3E6F98] rounded-[2px] mt-2"></div>
              <p className="text-[#3E6F98] text-[12px] font-medium leading-[16.8px]">
                链上线下无缝融合，推动消费场景全面数字化升级
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-between gap-4">
          {/* Consumer */}
          <div className="text-center">
            <div className="w-[42px] h-[42px] bg-[#F2F9FF] rounded-full flex items-center justify-center mb-2 mx-auto">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/iTOobJRspd.png"
                alt="Consumer"
                className="w-[24px] h-[30px]"
              />
            </div>
            <div className="bg-[#295F8B] rounded-[4px] p-2 h-[122px] w-[104px]">
              <h3 className="text-[#F2F9FF] text-[12px] font-medium leading-[16.8px] mb-2">
                消费者
              </h3>
              <p className="text-[#94CEFE] text-[9px] font-normal leading-[20px] text-center">
                消费升级 消费储蓄
                <br />
                消费投资 消费股东化
              </p>
            </div>
          </div>

          {/* Merchant */}
          <div className="text-center">
            <div className="w-[42px] h-[42px] bg-[#F2F9FF] rounded-full flex items-center justify-center mb-2 mx-auto">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/yJViN5wxuR.png"
                alt="Merchant"
                className="w-[26px] h-[28px]"
              />
            </div>
            <div className="bg-[#295F8B] rounded-[4px] p-2 h-[122px] w-[104px]">
              <h3 className="text-[#F2F9FF] text-[12px] font-medium leading-[16.8px] mb-2">
                商家
              </h3>
              <p className="text-[#94CEFE] text-[9px] font-normal leading-[20px] text-center">
                引流拓客 锁定终端
                <br />
                销售即股东
              </p>
            </div>
          </div>

          {/* Society */}
          <div className="text-center">
            <div className="w-[42px] h-[42px] bg-[#F2F9FF] rounded-full flex items-center justify-center mb-2 mx-auto">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/LYz3yg7dPA.png"
                alt="Society"
                className="w-[36px] h-[36px]"
              />
            </div>
            <div className="bg-[#295F8B] rounded-[4px] p-2 h-[122px] w-[104px]">
              <h3 className="text-[#F2F9FF] text-[12px] font-medium leading-[16.8px] mb-2">
                社会
              </h3>
              <p className="text-[#94CEFE] text-[9px] font-normal leading-[20px] text-center">
                助力产业数字化升级
                <br />
                实现产业互通与万业互联
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Incentive Mechanism Section */}
      <section className="bg-[#F2F9FF] px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-[#3A7AAF] text-[40px] font-extrabold leading-[44px] uppercase opacity-10 mb-[-10px]">
            incentive
          </div>
          <h2 className="text-[#295F8B] text-[24px] font-normal leading-[34.75px]">
            激励机制
          </h2>
        </div>

        <div className="space-y-4 w-[16rem] mx-auto text-center">
          <div className="bg-[#295F8B] rounded-[4px] p-4">
            <h3 className="text-white text-[12px] font-semibold leading-[16.8px] mb-2">
              加速分红（20%）
            </h3>
          </div>

          <div className="bg-[#295F8B] rounded-[4px] p-4">
            <h3 className="text-white text-[12px] font-semibold leading-[16.8px] mb-2">
              帮扶红利（5%）
            </h3>
          </div>
          <div className="bg-[#295F8B] rounded-[4px] p-4">
            <h3 className="text-white text-[12px] font-semibold leading-[16.8px] mb-2">
              贡献积分（5%）
            </h3>
          </div>

          <div className="bg-[#295F8B] rounded-[4px] p-4">
            <h3 className="text-white text-[12px] font-semibold leading-[16.8px] mb-2">
              股东红利（15%）
            </h3>
            <p className="text-white text-[12px] font-semibold leading-[16.8px]">
              小区算力等级划分
            </p>
          </div>

          <div className="bg-[#295F8B] rounded-[4px] p-4">
            <h3 className="text-white text-[12px] font-semibold leading-[16.8px] mb-2">
              服务分红（15%）
            </h3>
            <p className="text-white text-[12px] font-semibold leading-[16.8px]">
              直推人数越多，收益越高
            </p>
          </div>
        </div>
      </section>

      {/* Node Dividends Section */}
      <section className="bg-[#F2F9FF] px-4 py-8 mb-4">
        <div className="text-center mb-8">
          <div className="text-[#3A7AAF] text-[40px] font-extrabold leading-[44px] uppercase opacity-10 mb-[-10px]">
            Node dividends
          </div>
          <h2 className="text-[#295F8B] text-[24px] font-normal leading-[34.75px]">
            节点分红
          </h2>
        </div>

        <div className="bg-[#295F8B] rounded-[6.61px] p-4">
          <div className="grid grid-cols-4 gap-1 text-white">
            <div>
              <h4 className="text-[9px] font-medium leading-[12.6px] mb-4">
                节点类型
              </h4>
              <div className="space-y-3">
                <p className="text-[9px] font-medium leading-[12.6px]">
                  首席耕耘者
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  核心耕耘者
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  高级耕耘者
                </p>
              </div>
            </div>

            <div className="col-span-1">
              <h4 className="text-[9px] font-medium leading-[12.6px] mb-4 text-center">
                质押要求（等值GBC）
              </h4>
              <div className="space-y-3">
                <p className="text-[9px] font-medium leading-[12.6px]">
                  质押 10万 USDT
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  质押 5万 USDT
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  质押 1万 USDT
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-[9px] font-medium leading-[12.6px] mb-4 ">
                分红比例（商家让利1%）
              </h4>
              <div className="space-y-3">
                <p className="text-[9px] font-medium leading-[12.6px] text-center">
                  0.2%
                </p>
                <p className="text-[9px] font-medium leading-[12.6px] text-center">
                  0.3%
                </p>
                <p className="text-[9px] font-medium leading-[12.6px] text-center">
                  0.5%
                </p>
              </div>
            </div>
            <div className="col-span-1">
              <h4 className="text-[9px] font-medium text-center leading-[12.6px] mb-4">
                说明
              </h4>
              <div className="space-y-3">
                <p className="text-[9px] font-medium leading-[12.6px]">
                  占比最低，门槛最高
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  中能门槛，中等收益
                </p>
                <p className="text-[9px] font-medium leading-[12.6px]">
                  门槛最低，占比最高
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Participation Methods Section + Core Advantages & Times Trend */}
      <section className="relative py-16 px-4 bg-[#114D7E]">
        {/* Background Text */}
        <div className="absolute inset-0 flex items-start justify-center pt-8">
          <h2 className="text-[#3A7AAF] text-4xl font-bold opacity-10 uppercase tracking-wider">
            Participation
          </h2>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-sm mx-auto">
          {/* Title */}
          <div className="text-center mb-12">
            <h2 className="text-white text-2xl font-bold">参与方式</h2>
          </div>

          {/* Participation Cards */}
          <div className="space-y-2 mb-8">
            {participationMethods.map((method, index) => (
              <div key={index} className="bg-[#295F8B] rounded-lg py-1">
                <div className="flex items-center gap-1">
                  <img
                    src={method.icon}
                    alt={method.role}
                    className="w-6 h-6 object-contain"
                  />
                  <h3 className="text-white w-11 font-bold text-sm">
                    {method.role}
                  </h3>
                  <span className="text-white text-xs">
                    {method.requirement}
                    {method.benefits}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
        </div>
      </section>

      {/* Core Advantages Section */}
      <section className="px-4 py-8 bg-white">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2 text-[#3A7AAF] opacity-10 uppercase tracking-wide">
            Advantage
          </h2>
          <h3 className="text-2xl font-semibold text-[#114D7E] -mt-8">
            核心优势
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="relative bg-[#F2F9FF] border border-[#114D7E]/20 rounded-lg p-4 pt-8">
            <img
              src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/BKOE8gX8dq.png"
              alt="Innovation"
              className="absolute top-[-1.5rem] left-0 right-0 mx-auto w-11 h-11 mb-3"
            />
            <h4 className="text-[#3E6F98] font-semibold text-sm mb-2">
              从0—1的探索完成
            </h4>
            <div className="text-[#3E6F98] text-xs space-y-1">
              <p>Web3.0 赛道的探索落地</p>
              <p>通用积分机制的探索落地</p>
              <p>通证经济与实体经济结合完成</p>
              <p>区块链赋能实体经济探索完成</p>
            </div>
          </div>

          <div className="relative bg-[#F2F9FF] border border-[#114D7E]/20 rounded-lg p-4 pt-8">
            <img
              src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/wEQbtC3zcJ.png"
              alt="Decentralization"
              className="absolute top-[-1.5rem] left-0 right-0 mx-auto w-11 h-11 mb-3"
            />
            <h4 className="text-[#3E6F98] font-semibold text-sm mb-2">
              主权去中心化程度
            </h4>
            <div className="text-[#3E6F98] text-xs space-y-1">
              <p>合约 100% 全开源</p>
              <p>平台 100% 由用户治理</p>
              <p>股权 100% 分配给用户</p>
              <p>分红 100% 分配给用户</p>
            </div>
          </div>

          <div className="relative bg-[#F2F9FF] border border-[#114D7E]/20 rounded-lg p-4 pt-8">
            <img
              src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/OWnKnFs0pM.png"
              alt="Security"
              className="absolute top-[-1.5rem] left-0 right-0 mx-auto w-11 h-11 mb-3"
            />
            <h4 className="text-[#3E6F98] font-semibold text-sm mb-2">
              超强的安全性
            </h4>
            <div className="text-[#3E6F98] text-xs space-y-1">
              <p>区块链技术保障透明</p>
              <p>智能合约自动执行，杜绝造假</p>
            </div>
          </div>

          <div className="relative bg-[#F2F9FF] border border-[#114D7E]/20 rounded-lg p-4 pt-8">
            <img
              src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/44zp2w1699.png"
              alt="Community"
              className="absolute top-[-1.5rem] left-0 right-0 mx-auto w-10 h-10 mb-3"
            />
            <h4 className="text-[#3E6F98] font-semibold text-sm mb-2">
              人人股东 人人自驱
            </h4>
            <div className="text-[#3E6F98] text-xs space-y-1">
              <p>开放包容，人人平等</p>
              <p>自下而上，激发人才</p>
              <p>和而不同，美美与共，各美其美</p>
            </div>
          </div>
        </div>
      </section>

      {/* Times Trend Section */}
      <section className="relative bg-gradient-to-r from-[#295F8B] to-[#4D9AE2] px-4 py-8 text-white">
        <img
          src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-08-25/ahM11jL5en.png"
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2 opacity-10 uppercase tracking-wide">
              the times
            </h2>
            <h3 className="text-2xl font-semibold -mt-8">时代风口</h3>
          </div>

          <img src={fengkou} alt="" />
        </div>
      </section>

      {/* Report Section */}
      <section className="px-4 py-8 bg-white">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold mb-2 text-[#3A7AAF] opacity-10 uppercase tracking-wide">
            REPORT
          </h2>
          <h3 className="text-2xl font-semibold text-[#114D7E] -mt-8">
            检测报告
          </h3>
        </div>

        <img src={baogao1} alt="检测报告" className="w-full" />
        <img src={baogao2} alt="检测报告" className="w-full" />
      </section>
    </div>
  );
};

export default AboutPage;
