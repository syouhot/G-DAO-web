import { memo } from "react";
import fengkou from "../assets/images/fengkou.png";

const CoreAdvantages = memo(() => {
  return (
    <div>
      <section className="px-4 py-8">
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
    </div>
  );
});

CoreAdvantages.displayName = "CoreAdvantages";

export default CoreAdvantages;

