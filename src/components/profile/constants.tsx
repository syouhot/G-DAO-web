import pendingIcon from "@/assets/images/profile/pending.png";
import cancelledIcon from "@/assets/images/profile/cancelled.png";
import completedIcon from "@/assets/images/profile/completed.png";
import nodeIcon from "@/assets/images/profile/node.svg";
import serviceProviderIcon from "@/assets/images/profile/serviceProvider.svg";
import clubIcon from "@/assets/images/profile/club.svg";
import creatorIcon from "@/assets/images/profile/creator.svg";
import merchantIcon from "@/assets/images/profile/merchant.svg";
import createCommunityIcon from "@/assets/images/profile/createCommunity.svg";
import tokenContractIcon from "@/assets/images/profile/tokenContract.png";
import nftContractIcon from "@/assets/images/profile/nftContract.png";
import redContractIcon from "@/assets/images/profile/redContract.png";
import stakingContractIcon from "@/assets/images/profile/stakingContract.png";
import verifyMerchantIcon from "@/assets/images/profile/verifyMerchant.svg";
import recommendMerchantIcon from "@/assets/images/profile/recommendMerchant.svg";
import { getCurrentContracts} from "@/config/environment";
const contracts = getCurrentContracts();
const {POOLPRICE, STAKING, NFT, REDENVELOP} = contracts as Record<string, string>;
// 图标组件工厂函数
const createIcon = (src: string, alt: string) => (
  <img
    src={src}
    alt={alt}
    style={{ width: "32px", height: "32px" }}
  />
);

// 订单状态配置
export interface OrderStatusConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}

export const ORDER_STATUS_CONFIG: OrderStatusConfig[] = [
  {
    id: "pending",
    label: "待使用",
    icon: createIcon(pendingIcon, "待使用"),
    path: "/orders?status=pending"
  },
  {
    id: "cancelling",
    label: "待取消",
    icon: createIcon(cancelledIcon, "待取消"),
    path: "/orders?status=cancelling"
  },
  {
    id: "completed",
    label: "已完成",
    icon: createIcon(completedIcon, "已完成"),
    path: "/orders?status=completed"
  }
];

// 身份配置
export interface IdentityConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

export const IDENTITY_CONFIG: IdentityConfig[] = [
  {
    id: "node",
    label: "耕耘者",
    icon: createIcon(nodeIcon, "耕耘者"),
    path: "/identity/node?tab=node"
  },
  {
    id: "service-provider",
    label: "服务商",
    icon: createIcon(serviceProviderIcon, "服务商"),
    path: "/identity/node?tab=provider"
  },
  {
    id: "club",
    label: "俱乐部",
    icon: createIcon(clubIcon, "俱乐部"),
    path: "/identity/node?tab=club"
  },
  {
    id: "creator",
    label: "创客",
    icon: createIcon(creatorIcon, "创客"),
    path: "/identity/node?tab=creator"
  },
  {
    id: "merchant",
    label: "商家",
    icon: createIcon(merchantIcon, "商家"),
    path: "/identity/node?tab=merchant"
  }
];

// 权益配置
export interface BenefitConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}
export interface ChainSourceConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
}

export const BENEFIT_CONFIG: BenefitConfig[] = [
  {
    id: "create-community",
    label: "创建社群",
    icon: createIcon(createCommunityIcon, "创建社群"),
    path: "/benefit/create-community"
  },
  {
    id: "verify-merchant",
    label: "审核商家",
    icon: createIcon(verifyMerchantIcon, "审核商家"),
    path: "/benefit/verify-merchant"
  },
  {
    id: "recommend-merchant",
    label: "推荐商家",
    icon: createIcon(recommendMerchantIcon, "推荐商家"),
    path: "/benefit/recommend-merchant"
  }
];
// 链上溯源
export const CHAIN_SOURCE: ChainSourceConfig[] = [
  {
    id: "token-contract",
    label: "通证合约",
    icon: createIcon(tokenContractIcon, "通证合约"),
    path: `https://www.oklink.com/zh-hans/bsc/token/${POOLPRICE}`
  },
  {
    id: "staking-contract",
    label: "质押合约",
    icon: createIcon(stakingContractIcon, "质押合约"),
    path: `https://www.oklink.com/zh-hans/bsc/token/${STAKING}`
  },
  {
    id: "nft-contract",
    label: "NFT合约",
    icon: createIcon(nftContractIcon, "NFT合约"),
    path: `https://www.oklink.com/zh-hans/bsc/token/${NFT}`
  },
  {
    id: "red-contract",
    label: "红包合约",
    icon: createIcon(redContractIcon, "红包合约"),
    path: `https://www.oklink.com/zh-hans/bsc/token/${REDENVELOP}`
  }
];

// 存在的路由列表
export const EXISTING_ROUTES = ["/orders", "/identity/node", "/about"] as const;

// 身份类型到 tab 的映射
export const IDENTITY_TYPE_TO_TAB: Record<string, string> = {
  耕耘者: "node",
  服务商: "provider",
  俱乐部: "club",
  创客: "creator",
  商家: "merchant"
} as const;

// 邀请链接基础 URL
export const INVITE_LINK_BASE = "https://gbpay.vip/";

// 常量值
export const CONSTANTS = {
  SNACKBAR_AUTO_HIDE_DURATION: 2000,
  COPY_FEEDBACK_DURATION: 2000
} as const;
