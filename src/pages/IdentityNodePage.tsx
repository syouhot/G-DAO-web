import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Box, Typography, Snackbar, Alert, Drawer, TextField } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useChainId, useSwitchChain } from 'wagmi';
import { colors } from '../theme/colors';
import { formatAmount } from '../utils/format';
import { isUserCancelledTransaction, getTransactionErrorMessage } from '../utils';
import { useStaking, STAKING_TYPES, type Position } from '@/hooks/web3';
import { useWallet } from '@/hooks/web3';
import { usePaymentCheck } from '@/hooks/web3';
import { useWalletInfo } from '@/hooks/web3';
import { useGbcPrice } from '@/hooks/useGbcPrice';
import { formatEther } from 'viem';
import { CONTRACT_ADDRESSES } from '@/utils/contracts';
import { apiService } from '../service/api';
import { API_ENDPOINTS } from '../config/api';
import { ProfileResponse } from '../service/authApi';
import { ApplicationPendingResponse, userApiService } from '../service/userApi';
import { checkMerchantIdentity } from '../utils/merchantUtils';
import { getCurrentConfig } from '../config/environment';
import defaultAvatar from '@/assets/images/gbc-icon.png';
import bigNode from '@/assets/images/identity/bigNode.svg';
import mediumNode from '@/assets/images/identity/middleNode.png';
import smallNode from '@/assets/images/identity/smallNode.svg';
import serviceIcon from '@/assets/images/identity/serviceIcon.svg';
import clubIcon from '@/assets/images/identity/clubIcon.svg';
import merchantIcon from '@/assets/images/identity/merchantIcon.svg';
import profitIcon from '@/assets/images/identity/profit.svg';
import dividendIcon from '@/assets/images/identity/dividend.svg';
import groupIcon from '@/assets/images/identity/group.svg';
import markIcon from '@/assets/images/identity/mark.svg';
import drawerBG from '@/assets/images/drawerBG.png';
import merchantRuleIcon from '@/assets/images/identity/Merchant.svg';
import commodityIcon from '@/assets/images/identity/commodity.svg';
import powerIcon from '@/assets/images/identity/power.svg';
// 成就图标导入
import bigNodeAchievementIcon from '@/assets/images/profile/bigNodeAchievement.png';
import hasBigNodeAchievementIcon from '@/assets/images/profile/hasBigNodeAchievement.png';
import middleNodeAchievementIcon from '@/assets/images/profile/middleNodeAchievement.png';
import hasMiddleNodeAchievementIcon from '@/assets/images/profile/hasMiddleNodeAchievement.png';
import clubAchievementIcon from '@/assets/images/profile/clubAchievement.png';
import hasClubAchievementIcon from '@/assets/images/profile/hasClubAchievement.png';
import creatorAchievementIcon from '@/assets/images/profile/creatorAchievement.png';
import hasCreatorAchievementIcon from '@/assets/images/profile/hasCreatorAchievement.png';
import smallNodeAchievementIcon from '@/assets/images/profile/smallNodeAchievement.png';
import hasSmallNodeAchievementIcon from '@/assets/images/profile/hasSmallNodeAchievement.png';
import merchantAchievementIcon from '@/assets/images/profile/merchantAchievement.png';
import hasMerchantAchievementIcon from '@/assets/images/profile/hasMerchantAchievement.png';
import serviceAchievementIcon from '@/assets/images/profile/serviceAchievement.png';
import hasServiceAchievementIcon from '@/assets/images/profile/hasServiceAchievement.png';

import { useViewportHeight } from '@/hooks';
import { useGetRule } from '@/hooks/web3';
// 注意：汇率现在通过 useGbcPrice Hook 动态获取

// 字段类型定义
type FieldKey = 'stakedAmount' | 'remainingAmount' | 'startTime' | 'endTime' | 'releaseRule' | 'unlockCondition';

type IdentityData = NodeInfo | ProviderInfo | ClubInfo | CreatorInfo | MerchantInfo;

interface FieldConfig {
  key: FieldKey;
  label: string;
  render?: (value: string | undefined, data: IdentityData) => React.ReactNode;
  condition?: (data: IdentityData) => boolean;
}

type IdentityType = 'node' | 'provider' | 'club' | 'creator' | 'merchant';

interface NodeInfo {
  id: string;
  type: 'large' | 'medium' | 'small';
  name: string;
  status: 'active' | 'locked';
  stakedAmount: string;
  stakedCurrency: string;
  remainingAmount?: string;
  remainingCurrency?: string;
  startTime?: string;
  endTime?: string;
  releaseRule: string;
  equivalentAmount?: string; // 约等于值（配置项）
}

interface ProviderInfo {
  id: string;
  name: string;
  status: 'active' | 'locked';
  stakedAmount: string;
  stakedCurrency: string;
  remainingAmount?: string;
  remainingCurrency?: string;
  unlockCondition?: string;
  unlockProgress?: string;
  releaseRule: string;
  equivalentAmount?: string; // 约等于值（配置项）
}

interface ClubIdentity {
  id: string;
  name: string;
  progress?: string;
}

interface BoundIdentity {
  id: string;
  name: string;
  nickname?: string; // 俱乐部或商户昵称
  status: 'unbound' | 'pending' | 'bound'; // 未绑定、申请中、已绑定
}

interface ClubInfo {
  id: string;
  name: string;
  status: 'active' | 'locked';
  stakedAmount: string;
  stakedCurrency: string;
  remainingAmount?: string;
  remainingCurrency?: string;
  unlockCondition?: string;
  releaseRule: string;
  equivalentAmount?: string; // 约等于值（配置项）
}

interface CreatorInfo {
  id: string;
  name: string;
  status: 'active' | 'locked';
  stakedAmount: string;
  stakedCurrency: string;
  remainingAmount?: string;
  remainingCurrency?: string;
  unlockCondition?: string;
  releaseRule: string;
  equivalentAmount?: string; // 约等于值（配置项）
}

interface MerchantInfo {
  id: string;
  name: string;
  status: 'active' | 'locked';
  stakedAmount: string;
  stakedCurrency: string;
  remainingAmount?: string;
  remainingCurrency?: string;
  unlockCondition?: string;
  releaseRule: string;
  equivalentAmount?: string; // 约等于值（配置项）
}

const mockNodes: NodeInfo[] = [
  {
    id: "1",
    type: "large",
    name: "首席耕耘者",
    status: "active",
    stakedAmount: "16600000",
    stakedCurrency: "GBC",
    remainingCurrency: "GBC",
    releaseRule: "每日线性解锁 3‰",
    equivalentAmount: "100000"
  },
  {
    id: "2",
    type: "medium",
    name: "核心耕耘者",
    status: "locked",
    stakedAmount: "8300000",
    stakedCurrency: "GBC",
    remainingCurrency: "GBC",
    releaseRule: "每日线性解锁 3‰",
    equivalentAmount: "50000"
  },
  {
    id: "3",
    type: "small",
    name: "高级耕耘者",
    status: "locked",
    stakedAmount: "1660000",
    stakedCurrency: "GBC",
    remainingCurrency: "GBC",
    releaseRule: "每日线性解锁 3‰",
    equivalentAmount: "10000"
  }
];

const mockProvider: ProviderInfo = {
  id: "1",
  name: "服务商",
  status: "locked",
  stakedAmount: "8300000",
  stakedCurrency: "GBC",
  remainingCurrency: "GBC",
  unlockCondition: "团队拥有5家俱乐部",
  unlockProgress: "0/5",
  releaseRule: "每日线性解锁 3‰",
  equivalentAmount: "50000"
};

const mockClubIdentities: ClubIdentity[] = [
  { id: '1', name: '俱乐部身份' },
  { id: '2', name: '团队拥有5家俱乐部', progress: '0/5' },
];

// 创客tab的俱乐部身份绑定数据
const mockCreatorClubIdentities: BoundIdentity[] = [
  { id: '1', name: '绑定俱乐部', status: 'unbound' },
];

// 商户tab的商户身份绑定数据
const mockMerchantIdentities: BoundIdentity[] = [
  { id: '1', name: '商户身份', status: 'unbound' },
];

const mockClub: ClubInfo = {
  id: "1",
  name: "俱乐部",
  status: "locked",
  stakedAmount: "1660000",
  stakedCurrency: "GBC",
  remainingCurrency: "GBC",
  unlockCondition: "解锁条件",
  releaseRule: "每日线性解锁 3‰",
  equivalentAmount: "10000"
};

const mockCreator: CreatorInfo = {
  id: "1",
  name: "创客",
  status: "locked",
  stakedAmount: "166000",
  stakedCurrency: "GBC",
  remainingCurrency: "GBC",
  unlockCondition: "解锁条件",
  releaseRule: "每日线性解锁 3‰",
  equivalentAmount: "1000"
};

const mockMerchant: MerchantInfo = {
  id: '1',
  name: '商户',
  status: 'locked',
  stakedAmount: '166000',
  stakedCurrency: 'GBC',
  remainingCurrency: 'GBC',
  unlockCondition: '解锁条件',
  releaseRule: '每日线性解锁 3‰',
  equivalentAmount: '1000',
};

// 福利配置
const BENEFITS_CONFIG: Record<IdentityType, Array<{ label: string; icon: string }>> = {
  node: [
    { label: '全网分红', icon: dividendIcon },
    { label: '创建社群', icon: groupIcon },
    { label: '特殊身份标识', icon: markIcon },
  ],
  provider: [
    { label: '商家让利分红', icon: profitIcon },
    { label: '群聊分红', icon: dividendIcon },
    { label: '创建社群', icon: groupIcon },
    { label: '特殊身份标识', icon: markIcon },
  ],
  club: [
    { label: '商家让利分红', icon: profitIcon },
    { label: '群聊分红', icon: dividendIcon },
    { label: '创建社群', icon: groupIcon },
    { label: '特殊身份标识', icon: markIcon },
    { label: '俱乐部分红', icon: dividendIcon },
    { label: '审核商家', icon: merchantRuleIcon },
  ],
  creator: [
    { label: '售卖商品', icon: commodityIcon },
    { label: '让利部分积分', icon: powerIcon },
    { label: '收款功能', icon: profitIcon },
  ],
  merchant: [
    { label: '商家让利分红', icon: profitIcon },
    { label: '推荐商家', icon: merchantRuleIcon },
    { label: '角色表示', icon: markIcon },
  ],
};

// 规则配置（用于注释掉的规则卡片，见第1260行）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const RULES_CONFIG = [
  {
    title: '1：如何成为耕耘者：',
    content: '质押GBC即可成为耕耘者',
  },
  {
    title: '2：耕耘者收益：',
    content: '成为耕耘者可分配全网商家让利部分的1%其中全部所有首席耕耘者用户平均分配0.2%，所有核心耕耘者用户平均分配0.3%，所有高级耕耘者用户平均分配0.5%',
  },
  {
    title: '3：质押代币释放规则：',
    content: '质押代币从质押第二日起及开始每日千分之三释放，直至释放完毕',
  },
  {
    title: '4：身份有效期：',
    content: [
      '质押代币未释放完之前身份均有效，',
      '可在质押到期前提前进行质押，避免到期后未及时质押导致身份失效，收益受损',
    ],
  },
];

// 耕耘者图标映射
const NODE_ICON_MAP = {
  large: bigNode,
  medium: mediumNode,
  small: smallNode,
};

const IdentityNodePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<IdentityType>('node');
  // 使用 GBC 价格 Hook
  const { convertGbcToUsdt, convertUsdtToGbc } = useGbcPrice();
  const { isConnected, address } = useWallet();
  const { viewportHeight, isKeyboardOpen } = useViewportHeight();
  const {
    stakeWithType,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    reset,
    getPositions
  } = useStaking();
  const { checkPayment } = usePaymentCheck();
  const { getWalletInfo } = useWalletInfo();
  // 网络相关 hooks
  const currentChainId = useChainId();
  const { switchChain, isPending: isSwitchingChain } = useSwitchChain();
  const { defaultChainId } = getCurrentConfig();

  // 交易状态提示
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

  // 防抖：跟踪质押流程处理状态（使用 state 确保 UI 更新）
  const [isProcessing, setIsProcessing] = useState(false);
  const isProcessingRef = useRef(false);

  // 真实数据状态
  const [positions, setPositions] = useState<Position[]>([]);

  // Profile 数据状态
  const [profile, setProfile] = useState<ProfileResponse | null>(null);

  // 创客tab的俱乐部身份绑定状态
  const [creatorClubIdentities, setCreatorClubIdentities] = useState<BoundIdentity[]>(mockCreatorClubIdentities);

  // 申请抽屉状态
  const [applyDrawerOpen, setApplyDrawerOpen] = useState(false);
  const [applyType, setApplyType] = useState<'club' | 'merchant' | null>(null); // 申请类型：俱乐部或商户
  const [referrerAddress, setReferrerAddress] = useState(''); // 推荐人地址输入
  const [referrerInfo, setReferrerInfo] = useState<{
    address: string;
    formattedAddress: string;
    userId?: number;
    username?: string;
    avatar_url?: string;
  } | null>(null); // 推荐人信息

  //商户申请状态
  const [isMerchant, setIsMerchant] = useState(false);
  const [isPendingMerchant, setIsPendingMerchant] = useState(false);
  //获取规则
  const { getRule } = useGetRule()
  //获取商户申请状态
  useEffect(() => {
    fetchApplicationPending().then((result) => {
      setIsMerchant(result)
    })
  }, [isConnected])
  const fetchApplicationPending = async () => {
    let result = false
    if (!isConnected) {
      return result
    }
    try {
      const response = await userApiService.getApplicationPending()
      const data = response.data as ApplicationPendingResponse;
      //这里只能先判断是否为商户了,后期根据情况判断status是否为pending
      result = data?.is_merchant
      if (!result && data?.applications.length > 0) {
        data.applications.forEach((item) => {
          if (item.status === 'pending') {
            setIsPendingMerchant(true)
          }
        })
      }
      return result
    } catch (error) {
      console.error('获取申请状态失败:', error);
      return result;
    }
  };
  // 从 URL 参数中读取 tab，如果存在且有效则设置
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['node', 'provider', 'club', 'creator', 'merchant'].includes(tabParam)) {
      setActiveTab(tabParam as IdentityType);
    }
  }, [searchParams]);

  // 获取用户 profile 数据
  useEffect(() => {
    const fetchProfile = async () => {
      if (!isConnected) {
        setProfile(null);
        return;
      }

      try {
        const response = await apiService.get<ProfileResponse>(
          API_ENDPOINTS.USER.GET_PROFILE
        );
        const profileData = response.data as ProfileResponse;
        // 转换 benefit_ratio 从 string 到 number
        if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
          profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
        }
        setProfile(profileData);
      } catch (error) {
        console.error('获取用户 profile 失败:', error);
        setProfile(null);
      }
    };

    fetchProfile();
  }, [isConnected]);

  // 获取用户质押仓位数据
  useEffect(() => {
    const fetchPositions = async () => {
      if (!isConnected || !address) {
        setPositions([]);
        return;
      }

      try {
        const userPositions = await getPositions(0n, 100, address);
        setPositions(userPositions);
      } catch (error) {
        console.error('获取仓位数据失败:', error);
        setPositions([]);
      }
    };

    fetchPositions();

    // 交易成功后刷新数据
    if (isConfirmed) {
      setTimeout(() => {
        fetchPositions();
      }, 2000);
    }
  }, [isConnected, address, getPositions, isConfirmed]);

  // 监听交易状态变化
  useEffect(() => {
    if (isConfirmed) {
      setSnackbarMessage('质押成功！');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      reset();
      // 交易成功后重置处理状态，允许继续操作
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
    if (error) {
      // 检查是否为用户取消支付
      if (isUserCancelledTransaction(error)) {
        setSnackbarMessage('已取消支付');
        setSnackbarSeverity('info');
      } else {
        const errorMessage = getTransactionErrorMessage(error, '未知错误');
        setSnackbarMessage(`质押失败: ${errorMessage}`);
        setSnackbarSeverity('error');
      }
      setSnackbarOpen(true);
      // 交易失败后重置处理状态，允许继续操作
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  }, [isConfirmed, error, reset]);

  /**
   * 根据身份类型和耕耘者类型获取质押类型 ID
   */
  const getStakingTypeId = (tab: IdentityType, nodeType?: 'large' | 'medium' | 'small'): number => {
    if (tab === 'node' && nodeType) {
      switch (nodeType) {
        case 'large':
          return STAKING_TYPES.LARGE_NODE; // 7
        case 'medium':
          return STAKING_TYPES.MEDIUM_NODE; // 6
        case 'small':
          return STAKING_TYPES.SMALL_NODE; // 5
        default:
          throw new Error('未知的耕耘者类型');
      }
    }

    switch (tab) {
      case 'merchant':
        return STAKING_TYPES.MERCHANT; // 1
      case 'creator':
        return STAKING_TYPES.CREATOR; // 2
      case 'club':
        return STAKING_TYPES.CLUB; // 3
      case 'provider':
        return STAKING_TYPES.SERVICE_PROVIDER; // 4
      default:
        throw new Error('未知的身份类型');
    }
  };

  /**
   * 解析质押金额（去除逗号，转换为数字字符串）
   */
  const parseStakeAmount = (amount: string): string => {
    // 去除逗号和空格，保留数字和小数点
    return amount.replace(/,/g, '').trim();
  };

  /**
   * 根据 GBC 金额计算对应的 USDT 价值
   * @param gbcAmount GBC 金额（字符串，如 "16675200"）
   * @returns USDT 价值（字符串，如 "100000"）
   */
  const calculateUSDTFromGBC = (gbcAmount: string): string => {
    // 使用 GBC 价格接口进行换算
    const usdtValue = convertGbcToUsdt(gbcAmount);
    // 返回不带小数点的整数（如果需要整数的话）
    return Math.floor(parseFloat(usdtValue)).toString();
  };

  // 图片预览模态框状态
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState({ icon: '', name: '' });

  const showImageModal = (icon: string, name: string) => {
    setModalImage({ icon, name });
    setImageModalOpen(true);
  };

  const closeImageModal = () => {
    setImageModalOpen(false);
    setModalImage({ icon: '', name: '' });
  };

  /**
   * 格式化时间戳为日期字符串
   */
  const formatTimestamp = (timestamp: bigint): string => {
    if (!timestamp || timestamp === 0n) return '';
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };


  /**
   * 根据 typeId 获取耕耘者类型
   */
  const getNodeType = (typeId: number): 'large' | 'medium' | 'small' | null => {
    switch (typeId) {
      case STAKING_TYPES.LARGE_NODE:
        return 'large';
      case STAKING_TYPES.MEDIUM_NODE:
        return 'medium';
      case STAKING_TYPES.SMALL_NODE:
        return 'small';
      default:
        return null;
    }
  };

  /**
   * 根据身份类型、nodeType（可选）和 status 获取对应的成就图标
   */
  const getAchievementIcon = (
    identityType: IdentityType,
    status: 'active' | 'locked',
    nodeType?: 'large' | 'medium' | 'small'
  ): string | null => {
    if (!profile || !profile.roles) {
      return null;
    }

    // 根据身份类型和 nodeType 匹配对应的 role code
    let roleCode = '';
    if (identityType === 'node' && nodeType) {
      switch (nodeType) {
        case 'large':
          roleCode = 'big_node';
          break;
        case 'medium':
          roleCode = 'middle_node';
          break;
        case 'small':
          roleCode = 'small_node';
          break;
      }
    } else {
      switch (identityType) {
        case 'provider':
          roleCode = 'service';
          break;
        case 'club':
          roleCode = 'club';
          break;
        case 'creator':
          roleCode = 'creator';
          break;
        case 'merchant':
          roleCode = 'merchant';
          break;
        default:
          return null;
      }
    }

    // 查找对应的角色（使用 role.name 进行匹配）
    const role = profile.roles.find(r => {
      const normalizedCode = r.name.toLowerCase().replace(/[-_]/g, '_');
      const cfgCodeNormalized = roleCode.toLowerCase().replace(/[-_]/g, '_');
      return cfgCodeNormalized === normalizedCode || roleCode.toLowerCase() === r.code.toLowerCase();
    });

    // 根据 status 和 role.active 决定使用哪个图标
    const isActive = status === 'active' && role?.active === true;

    // 根据身份类型返回对应的图标
    // (20251220漏洞10修改，返回全是金色图标)
    if (identityType === 'node' && nodeType) {
      switch (nodeType) {
        case 'large':
          return hasBigNodeAchievementIcon
          return isActive ? hasBigNodeAchievementIcon : bigNodeAchievementIcon;
        case 'medium':
          return hasMiddleNodeAchievementIcon
          return isActive ? hasMiddleNodeAchievementIcon : middleNodeAchievementIcon;
        case 'small':
          return hasSmallNodeAchievementIcon
          return isActive ? hasSmallNodeAchievementIcon : smallNodeAchievementIcon;
        default:
          return null;
      }
    } else {
      switch (identityType) {
        case 'provider':
          return hasServiceAchievementIcon
          return isActive ? hasServiceAchievementIcon : serviceAchievementIcon;
        case 'club':
          return hasClubAchievementIcon
          return isActive ? hasClubAchievementIcon : clubAchievementIcon;
        case 'creator':
          return hasCreatorAchievementIcon
          return isActive ? hasCreatorAchievementIcon : creatorAchievementIcon;
        case 'merchant':
          return hasMerchantAchievementIcon
          return isActive ? hasMerchantAchievementIcon : merchantAchievementIcon;
        default:
          return null;
      }
    }
  };

  /**
   * 根据仓位数据生成耕耘者信息
   */
  const generateNodeInfo = useMemo(() => {
    return (position: Position, index: number): NodeInfo | null => {
      const nodeType = getNodeType(position.typeId);
      if (!nodeType) return null;

      const amount = formatEther(position.amount);
      const remaining = formatEther(position.amount - position.claimed);
      const status = position.amount > 0n && position.amount > position.claimed ? 'active' : 'locked';

      // 从对应的 mock 数据中获取 equivalentAmount
      const mockNode = mockNodes.find(node => node.type === nodeType);

      return {
        id: index.toString(),
        type: nodeType,
        name: nodeType === 'large' ? '首席耕耘者' : nodeType === 'medium' ? '核心耕耘者' : '高级耕耘者',
        status,
        stakedAmount: formatAmount(amount),
        stakedCurrency: 'GBC',
        remainingAmount: formatAmount(remaining),
        remainingCurrency: 'GBC',
        startTime: formatTimestamp(position.startAt),
        endTime: formatTimestamp(position.endAt),
        releaseRule: '每日线性解锁 3‰',
        equivalentAmount: mockNode?.equivalentAmount,
      };
    };
  }, []);

  /**
   * 根据 typeId 生成身份信息
   */
  const generateIdentityInfo = useMemo(() => {
    return (typeId: number, position: Position | null, mockStakedAmount?: string): {
      name: string;
      status: 'active' | 'locked';
      stakedAmount: string;
      remainingAmount: string;
    } => {
      if (!position || position.amount === 0n) {
        // 如果没有position，使用mock数据中的stakedAmount（如果提供），否则使用0.00
        const defaultStakedAmount = mockStakedAmount ? formatAmount(mockStakedAmount) : '0.00';
        return {
          name: typeId === STAKING_TYPES.SERVICE_PROVIDER ? '服务商' :
            typeId === STAKING_TYPES.CLUB ? '俱乐部' :
              typeId === STAKING_TYPES.CREATOR ? '创客' :
                typeId === STAKING_TYPES.MERCHANT ? '商户' : '未知',
          status: 'locked',
          stakedAmount: defaultStakedAmount,
          remainingAmount: '0.00',
        };
      }

      const amount = formatEther(position.amount);
      const remaining = formatEther(position.amount - position.claimed);
      const status = position.amount > position.claimed ? 'active' : 'locked';

      return {
        name: typeId === STAKING_TYPES.SERVICE_PROVIDER ? '服务商' :
          typeId === STAKING_TYPES.CLUB ? '俱乐部' :
            typeId === STAKING_TYPES.CREATOR ? '创客' :
              typeId === STAKING_TYPES.MERCHANT ? '商户' : '未知',
        status,
        stakedAmount: formatAmount(amount),
        remainingAmount: formatAmount(remaining),
      };
    };
  }, []);

  // 根据仓位数据生成真实耕耘者列表
  const realNodes = useMemo(() => {
    const nodePositions = positions.filter(p =>
      p.typeId === STAKING_TYPES.LARGE_NODE ||
      p.typeId === STAKING_TYPES.MEDIUM_NODE ||
      p.typeId === STAKING_TYPES.SMALL_NODE
    );
    console.log("🚀 ~ IdentityNodePage ~ positions:", positions)

    if (nodePositions.length === 0) {
      // 如果没有仓位，返回默认的锁定状态耕耘者
      return mockNodes.map(node => ({ ...node, status: 'locked' as const }));
    }

    return nodePositions.map((pos, idx) => generateNodeInfo(pos, idx)).filter((node): node is NodeInfo => node !== null);
  }, [positions, generateNodeInfo]);

  // 根据仓位数据生成真实身份信息
  const realProvider = useMemo(() => {
    const providerPosition = positions.find(p => p.typeId === STAKING_TYPES.SERVICE_PROVIDER);
    const info = generateIdentityInfo(STAKING_TYPES.SERVICE_PROVIDER, providerPosition || null, mockProvider.stakedAmount);

    return {
      ...mockProvider,
      ...info,
      stakedCurrency: 'GBC',
      remainingCurrency: 'GBC',
    };
  }, [positions, generateIdentityInfo]);

  const realClub = useMemo(() => {
    const clubPosition = positions.find(p => p.typeId === STAKING_TYPES.CLUB);
    const info = generateIdentityInfo(STAKING_TYPES.CLUB, clubPosition || null, mockClub.stakedAmount);

    return {
      ...mockClub,
      ...info,
      stakedCurrency: 'GBC',
      remainingCurrency: 'GBC',
    };
  }, [positions, generateIdentityInfo]);

  const realCreator = useMemo(() => {
    const creatorPosition = positions.find(p => p.typeId === STAKING_TYPES.CREATOR);
    const info = generateIdentityInfo(STAKING_TYPES.CREATOR, creatorPosition || null, mockCreator.stakedAmount);

    return {
      ...mockCreator,
      ...info,
      stakedCurrency: 'GBC',
      remainingCurrency: 'GBC',
    };
  }, [positions, generateIdentityInfo]);

  const realMerchant = useMemo(() => {
    const merchantPosition = positions.find(p => p.typeId === STAKING_TYPES.MERCHANT);
    const info = generateIdentityInfo(STAKING_TYPES.MERCHANT, merchantPosition || null, mockMerchant.stakedAmount);

    return {
      ...mockMerchant,
      ...info,
      stakedCurrency: 'GBC',
      remainingCurrency: 'GBC',
    };
  }, [positions, generateIdentityInfo]);

  // 使用公共方法判断商户身份状态
  const merchantIdentityResult = useMemo(() => {
    return checkMerchantIdentity(profile, positions);
  }, [profile, positions]);

  // 根据商户身份判断结果更新商户身份列表
  const merchantIdentities = useMemo(() => {
    const baseIdentity = mockMerchantIdentities[0];

    if (merchantIdentityResult.status === 'none') {
      return [{ ...baseIdentity, status: 'unbound' as const }];
    } else if (merchantIdentityResult.status === 'pending') {
      return [{ ...baseIdentity, status: 'pending' as const }];
    } else if (merchantIdentityResult.status === 'active') {
      return [{ ...baseIdentity, status: 'bound' as const }];
    }
    return [{ ...baseIdentity, status: 'unbound' as const }];
  }, [merchantIdentityResult]);
  /**
   * 处理质押解锁
   * @param id 身份/耕耘者 ID（保留用于未来扩展）
   * @param stakedAmount 质押金额（字符串，可能包含逗号）- 这是 UI 显示的 GBC 金额
   * @param nodeType 耕耘者类型（仅用于 node 标签页）
   * @param equivalentAmount USDT 价值（字符串，如 "100000"）- 用于实际质押和余额判断
   */
  const handleStake = useCallback(async (
    _id: string,
    stakedAmount: string,
    nodeType?: 'large' | 'medium' | 'small',
    equivalentAmount?: string
  ) => {
    // 防抖：如果正在处理，直接返回
    if (isProcessingRef.current || isProcessing) {
      return;
    }

    // 检查钱包连接
    if (!isConnected) {
      setSnackbarMessage('请先连接钱包');
      setSnackbarSeverity('warning');
      setSnackbarOpen(true);
      return;
    }

    // 检查是否有正在进行的交易
    if (isPending || isConfirming || isSwitchingChain) {
      setSnackbarMessage('交易处理中，请稍候...');
      setSnackbarSeverity('info');
      setSnackbarOpen(true);
      return;
    }

    // 标记开始处理（同时更新 ref 和 state）
    isProcessingRef.current = true;
    setIsProcessing(true);

    try {
      // 检查当前网络是否正确，如果不对则切换
      if (currentChainId !== defaultChainId) {
        const chainName = defaultChainId === 56 ? 'BSC 主网' : defaultChainId === 97 ? 'BSC 测试网' : `链 ${defaultChainId}`;
        setSnackbarMessage(`正在切换到 ${chainName}...`);
        setSnackbarSeverity('info');
        setSnackbarOpen(true);

        try {
          // switchChain 会等待用户确认并完成切换后才 resolve
          await switchChain({ chainId: defaultChainId });
          // 给钱包一点时间完成切换（某些钱包可能需要额外时间更新状态）
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (switchError: unknown) {
          if (isUserCancelledTransaction(switchError)) {
            setSnackbarMessage('已取消网络切换');
            setSnackbarSeverity('info');
            setSnackbarOpen(true);
            return;
          }
          const errorMessage = getTransactionErrorMessage(switchError, '网络切换失败');
          setSnackbarMessage(`网络切换失败: ${errorMessage}`);
          setSnackbarSeverity('error');
          setSnackbarOpen(true);
          return;
        }
      }
      // 使用 USDT 价值进行质押
      // 如果没有提供 equivalentAmount，则从 stakedAmount 计算（向后兼容）
      const usdtValue = equivalentAmount
        ? parseStakeAmount(equivalentAmount)
        : calculateUSDTFromGBC(stakedAmount);

      if (!usdtValue || parseFloat(usdtValue) <= 0) {
        setSnackbarMessage('质押金额无效');
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
        return;
      }
      console.log("usdtValue", usdtValue);

      // 获取质押类型 ID
      const typeId = getStakingTypeId(activeTab, nodeType);
      
      // 1. 使用统一的支付前检查 hook（检查 GBC 余额和授权）
      const checkResult = await checkPayment({
        checkGBC: true,
        usdtAmount: usdtValue,
        gbcAmount: convertUsdtToGbc(usdtValue),
        usdtSpender: CONTRACT_ADDRESSES.STAKING,
        autoApprove: true,
        waitForApproval: true,
      });

      // 2. 检查是否通过
      if (!checkResult.success) {
        // 将错误信息中的 USDT 余额改为 GBC 余额
        let errorMessage = checkResult.error || '余额或授权检查失败';
        if (checkResult.error && checkResult.error.includes('USDT 余额不足')) {
          // 从 checkResult 中获取 GBC 余额信息，或重新获取钱包信息
          try {
            const walletInfo = await getWalletInfo();
            const gbcBalanceFormatted = formatAmount(walletInfo.gbcBalanceFormatted);
            const requiredGbcAmount = formatAmount(convertUsdtToGbc(usdtValue));
            // 将 USDT 余额提示改为 GBC 余额提示
            errorMessage = `GBC 余额不足，当前余额: ${gbcBalanceFormatted} GBC，需要: ${requiredGbcAmount} GBC`;
          } catch (error) {
            console.error('获取钱包信息失败:', error);
            // 如果获取失败，使用原始错误信息
          }
        }
        setSnackbarMessage(errorMessage);
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
        return;
      }

      // 3. 显示开始提示
      setSnackbarMessage('开始质押，请确认交易...');
      setSnackbarSeverity('info');
      setSnackbarOpen(true);

      // 4. 调用质押方法（直接使用 USDT 价值）
      await stakeWithType(usdtValue, typeId);
      // 注意：不在这里重置 isProcessingRef，等待交易确认或失败后再重置
    } catch (err: unknown) {
      console.error('质押失败:', err);

      // 检查是否为用户取消支付
      if (isUserCancelledTransaction(err)) {
        setSnackbarMessage('已取消支付');
        setSnackbarSeverity('info');
      } else {
        const errorMessage = getTransactionErrorMessage(err, '未知错误');
        setSnackbarMessage(`质押失败: ${errorMessage}`);
        setSnackbarSeverity('error');
      }
      setSnackbarOpen(true);

      // 错误时重置处理状态
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  }, [isConnected, isPending, isConfirming, isSwitchingChain, isProcessing, currentChainId, defaultChainId, activeTab, checkPayment, convertUsdtToGbc, getWalletInfo, stakeWithType, switchChain]);

  // 根据标签页获取身份福利
  const getBenefits = (): Array<{ label: string; icon: string }> => {
    return BENEFITS_CONFIG[activeTab] || [];
  };

  // 根据标签页获取所有身份勋章
  const achievementIcons = useMemo(() => {
    const achievements: Array<{ icon: string; name: string; status: 'active' | 'locked' }> = [];

    if (activeTab === 'node') {
      // 耕耘者tab：显示所有三个耕耘者的勋章
      realNodes.forEach((node) => {
        const achievementIcon = getAchievementIcon(activeTab, node.status, node.type);
        if (achievementIcon) {
          achievements.push({
            icon: achievementIcon,
            name: node.name,
            status: node.status
          });
        }
      });
    } else if (activeTab === 'provider') {
      const achievementIcon = getAchievementIcon(activeTab, realProvider.status);
      if (achievementIcon) {
        achievements.push({
          icon: achievementIcon,
          name: realProvider.name,
          status: realProvider.status
        });
      }
    } else if (activeTab === 'club') {
      const achievementIcon = getAchievementIcon(activeTab, realClub.status);
      if (achievementIcon) {
        achievements.push({
          icon: achievementIcon,
          name: realClub.name,
          status: realClub.status
        });
      }
    } else if (activeTab === 'creator') {
      const achievementIcon = getAchievementIcon(activeTab, realCreator.status);
      if (achievementIcon) {
        achievements.push({
          icon: achievementIcon,
          name: realCreator.name,
          status: realCreator.status
        });
      }
    } else if (activeTab === 'merchant') {
      const achievementIcon = getAchievementIcon(activeTab, realMerchant.status);
      if (achievementIcon) {
        achievements.push({
          icon: achievementIcon,
          name: realMerchant.name,
          status: realMerchant.status
        });
      }
    }
    console.log(achievements, 111222);

    return achievements;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, realNodes, realProvider, realClub, realCreator, realMerchant, profile]);

  // 根据标签页获取规则标题（用于注释掉的规则卡片，见第1260行）
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getRulesTitle = () => {
    return '耕耘者规则：';
  };

  // 打开申请抽屉
  const handleOpenApplyDrawer = (type: 'club' | 'merchant') => {
    setApplyType(type);
    setApplyDrawerOpen(true);
    setReferrerAddress('');
    setReferrerInfo(null);
  };

  // 关闭申请抽屉
  const handleCloseApplyDrawer = () => {
    setApplyDrawerOpen(false);
    setApplyType(null);
    setReferrerAddress('');
    setReferrerInfo(null);
  };

  // 处理粘贴按钮点击
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.startsWith('0x') && text.length === 42) {
        setReferrerAddress(text);
        // useEffect 会自动获取推荐人信息
      } else {
        setSnackbarMessage('无效的地址格式');
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
      }
    } catch (error) {
      console.error('粘贴失败:', error);
      setSnackbarMessage('粘贴失败，请手动输入');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  // 监听推荐人地址变化，自动获取信息
  useEffect(() => {
    if (!referrerAddress) {
      setReferrerInfo(null);
      return;
    }

    if (!referrerAddress.startsWith('0x') || referrerAddress.length !== 42) {
      setReferrerInfo(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const formattedAddress = `${referrerAddress.slice(0, 6)}...${referrerAddress.slice(-4)}`;

        // 调用 API 获取用户信息
        let userId: number | undefined;
        let username: string | undefined;
        let avatar_url: string | undefined;

        try {
          const userInfo = await userApiService.getUserInfo(referrerAddress);
          userId = userInfo.user.id;
          username = userInfo.user.username;
          avatar_url = userInfo.user.avatar_url;
        } catch (error) {
          console.warn('获取推荐人用户信息失败，仅使用地址:', error);
        }

        setReferrerInfo({
          address: referrerAddress,
          formattedAddress,
          userId,
          username,
          avatar_url
        });
      } catch (error) {
        console.error('获取推荐人信息失败:', error);
        setReferrerInfo(null);
      }
    }, 500); // 防抖，500ms后获取

    return () => clearTimeout(timer);
  }, [referrerAddress]);

  // 检查地址是否有效
  const isValidAddress = (address: string): boolean => {
    return !!address && address.startsWith('0x') && address.length === 42;
  };

  // 处理确认申请
  const handleConfirmApply = async () => {
    if (!isValidAddress(referrerAddress)) {
      setSnackbarMessage(applyType === "club" ? "请输入有效的俱乐部地址" : "请输入有效的创客/俱乐部地址");
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    if (!isConnected || !address) {
      setSnackbarMessage('请先连接钱包');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
      return;
    }

    try {
      if (applyType === 'club') {
        // 创客申请俱乐部
        const response = await userApiService.creatorApply({
          address: address,
          auditor_address: referrerAddress
        });

        // 接口返回新创建的申请记录ID（如果申请人已是创客，则返回ID为0）
        // response.data 可能是数字ID，也可能是包含id字段的对象
        const applicationId = typeof response.data === 'number'
          ? response.data
          : response.data?.id ?? 0;

        // 如果返回ID为0，说明申请人已是创客，不需要更新状态
        // 如果返回ID不为0，说明创建了新的申请记录，更新状态为pending
        if (applicationId !== 0) {
          const updated = creatorClubIdentities.map(item =>
            item.id === '1' ? { ...item, status: 'pending' as const } : item
          );
          setCreatorClubIdentities(updated);
        }

        setSnackbarMessage("绑定成功");
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        handleCloseApplyDrawer();
      } else if (applyType === 'merchant') {
        // 商户申请（被推荐）
        await userApiService.merchantRecommend({
          address: address,
          auditor_address: referrerAddress
        });

        // 重新获取profile数据以更新商户身份状态
        try {
          const response = await apiService.get<ProfileResponse>(
            API_ENDPOINTS.USER.GET_PROFILE
          );
          const profileData = response.data as ProfileResponse;
          if (profileData?.user?.benefit_ratio && typeof profileData.user.benefit_ratio === 'string') {
            profileData.user.benefit_ratio = parseFloat(profileData.user.benefit_ratio) || 0;
          }
          setProfile(profileData);
        } catch (error) {
          console.error('获取用户 profile 失败:', error);
        }

        setSnackbarMessage('申请已提交');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        setIsMerchant(true);
        handleCloseApplyDrawer();
      }
    } catch (error: any) {
      console.error('申请失败:', error);
      const errorMessage = error?.response?.data?.message || error?.message || '申请失败，请重试';
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity('error');
      setIsMerchant(false);
      setSnackbarOpen(true);
    }
  };

  // 安全获取字段值
  const getFieldValue = (data: IdentityData, key: FieldKey): string | undefined => {
    return (data as unknown as Record<string, string | undefined>)[key];
  };

  // 渲染字段值
  const renderFieldValue = (field: FieldConfig, data: IdentityData): React.ReactNode => {
    if (field.render) {
      const value = getFieldValue(data, field.key);
      return field.render(value, data);
    }

    const value = getFieldValue(data, field.key);
    if (!value) return null;

    // 默认渲染逻辑
    if (field.key === 'stakedAmount' || field.key === 'remainingAmount') {
      // 如果label为"质押金额"，显示上下两个金额
      if (field.label === '质押金额') {
        const equivalentAmount = (data as NodeInfo | ProviderInfo | ClubInfo | CreatorInfo | MerchantInfo).equivalentAmount;
        // 根据 USDT 数量动态计算 GBC 数量
        const calculatedGbcAmount = equivalentAmount ? convertUsdtToGbc(equivalentAmount) : '0.00';
        const formattedGbcAmount = formatAmount(calculatedGbcAmount);

        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px"
            }}
          >
            {/* 上方：USDT单位 */}
            {equivalentAmount && (
              <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#51678E"
                  }}
                >
                  {formatAmount(equivalentAmount)}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: "#51678E"
                  }}
                >
                  USDT
                </Typography>
              </Box>
            )}
            {/* 下方：根据 USDT 动态计算的 GBC 数量 */}
            {equivalentAmount && (
              <Typography
                sx={{
                  fontSize: "12px",
                  color: data.status === "active" ? "#94A3B8" : "#94A3B8"
                }}
              >
                ≈ {formattedGbcAmount} GBC
              </Typography>
            )}
          </Box>
        );
      }

      // 其他情况保持原有逻辑
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Typography
            sx={{
              fontSize: '12px',
              fontWeight: '600',
              color: data.status === 'active' ? colors.textGray : '#94A3B8',
            }}
          >
            {value}
          </Typography>
          <Typography
            sx={{
              fontSize: '12px',
              color: data.status === 'active' ? colors.textGray : '#94A3B8',
            }}
          >
            {data.stakedCurrency || data.remainingCurrency}
          </Typography>
        </Box>
      );
    }

    if (field.key === 'startTime' || field.key === 'endTime') {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Typography
            sx={{
              fontSize: '12px',
              color: colors.navText,
            }}
          >
            {value}
          </Typography>
          <Typography
            sx={{
              fontSize: '12px',
              color: colors.navText,
            }}
          >
            23:23:45
          </Typography>
        </Box>
      );
    }

    return (
      <Typography
        sx={{
          fontSize: '12px',
          color: field.key === 'releaseRule' ? colors.navText : colors.textDark,
          textAlign: field.key === 'releaseRule' ? 'right' : 'left',
          flex: field.key === 'releaseRule' ? 1 : undefined,
        }}
      >
        {value}
      </Typography>
    );
  };

  // 渲染身份卡片
  const renderIdentityCard = (data: IdentityData, nodeType?: 'large' | 'medium' | 'small') => {
    const icon = nodeType ? NODE_ICON_MAP[nodeType] :
      activeTab === 'provider' ? serviceIcon :
        activeTab === 'club' ? clubIcon :
          activeTab === 'merchant' ? merchantIcon :
            activeTab === 'creator' ? smallNode : serviceIcon;
    console.log("data", data);

    // 定义字段配置
    const fields: FieldConfig[] = [
      {
        key: 'stakedAmount',
        label: '质押金额',
        condition: () => true,
      },
      {
        key: 'startTime',
        label: '开始时间',
        condition: (d) => !!getFieldValue(d, 'startTime'),
      },
      {
        key: 'endTime',
        label: '结束时间',
        condition: (d) => !!getFieldValue(d, 'endTime'),
      },
      {
        key: 'releaseRule',
        label: '释放规则',
        condition: () => true,
      },
    ];

    return (
      <Box
        key={data.id}
        sx={{
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "12px",
          position: "relative"
        }}
      >
        {/* 标题和状态 */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: "16px"
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Box
              sx={{
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}
            >
              <img src={icon} alt={data.name} width="36px" height="36px" />
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: colors.textDark
                }}
              >
                {data.name}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              px: "16px",
              py: "4px",
              borderRadius: "5px",
              bgcolor:
                data.status === "active"
                  ? "rgba(235, 242, 252, 0.92)"
                  : "#DFE1EB",
              fontSize: "12px",
              fontWeight: "600",
              color: data.status === "active" ? "#3F75FF" : colors.white
            }}
          >
            {data.status === "active" ? "生效中" : "未解锁"}
          </Box>
        </Box>

        {/* 分隔线 */}
        <Box
          sx={{
            width: "100%",
            height: "1px",
            bgcolor: colors.gray,
            mb: "16px",
            opacity: 0.3
          }}
        />

        {/* 解锁条件（仅部分身份类型显示） */}
        {activeTab === "provider" && (data as ProviderInfo).unlockCondition && (
          <Box sx={{ mb: "10px" }}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "600",
                color: colors.textDark,
                mb: "8px"
              }}
            >
              解锁条件
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textDark
                }}
              >
                {(data as ProviderInfo).unlockCondition}
              </Typography>
              {(data as ProviderInfo).unlockProgress && (
                <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#0273DF"
                    }}
                  >
                    {(data as ProviderInfo).unlockProgress!.split("/")[0]}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#273B76"
                    }}
                  >
                    /{(data as ProviderInfo).unlockProgress!.split("/")[1]}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* 字段列表 */}
        {fields.map((field) => {
          if (field.condition && !field.condition(data)) return null;
          return (
            <Box
              key={field.key}
              sx={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                mb: "10px"
              }}
            >
              <Typography
                sx={{
                  fontSize: "12px",
                  color: "#999999"
                }}
              >
                {field.label}
              </Typography>
              {renderFieldValue(field, data)}
            </Box>
          );
        })}

        {/* 质押解锁按钮 */}
        {data.status === "locked" && (() => {
          // 判断是否为耕耘者tab或服务商tab或商户
          const isDisabled = activeTab === "node" || activeTab === "provider";
          //判断是否可申请
          let isApply = true
          switch (data.name) {
            case "创客":
              break;
            case "商户":
              isApply = isMerchant
              break;
          }
          console.log("isApply:", isApply);
          return (
            <Box
              onClick={isDisabled ? undefined : () =>
                handleStake(
                  data.id,
                  data.stakedAmount,
                  nodeType,
                  (
                    data as
                    | NodeInfo
                    | ProviderInfo
                    | ClubInfo
                    | CreatorInfo
                    | MerchantInfo
                  ).equivalentAmount
                )
              }
              sx={{
                width: "80px",
                height: "25px",
                borderRadius: "13px",
                bgcolor: isDisabled || !isApply ? "#DFE1EB" : (isPending || isConfirming ? "#5FE7F6" : "#5FE7F6"),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: isDisabled || isPending || isConfirming || !isApply || isProcessing ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                ml: "auto",
                opacity: isDisabled || !isApply ? 0.6 : (isPending || isConfirming || isProcessing ? 0.6 : 1),
                "&:hover": {
                  opacity: isDisabled || !isApply ? 0.6 : (isPending || isConfirming || isProcessing ? 0.6 : 0.8)
                },
                pointerEvents: (isDisabled || isPending || isConfirming || !isApply || isProcessing) ? 'none' : 'auto'
              }}
            >
              <Typography
                sx={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: isDisabled || !isApply ? "#94A3B8" : "#005C66"
                }}
              >
                {isDisabled ? "即将上线" : (isProcessing || isPending ? "提交中" : isConfirming ? "确认中" : "质押解锁")}
              </Typography>
            </Box>
          );
        })()}
      </Box>
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        pb: "50px",
        height: "auto",
        background: "linear-gradient(178deg, #E7F9FD -2%, #F5F6F8 27%);"
      }}
    >
      {/* 标题栏 */}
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
            position: "relative",
            fontSize: "18px",
            fontWeight: "600",
            color: colors.textDark,
            textAlign: "center",
            zIndex: 1
          }}
        >
          身份
        </Typography>
        <Box />
      </Box>

      {/* 标签栏 */}
      <Box
        sx={{
          position: "relative",
          height: "44px",
          display: "flex",
          alignItems: "center",
          px: "15px",
          mb: "12px"
        }}
      >
        {/* 背景 */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: colors.white,
            opacity: 0.1
          }}
        />

        {/* 标签 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            gap: "12px",
            zIndex: 1
          }}
        >
          {[
            { key: "node", label: "耕耘者" },
            { key: "provider", label: "服务商" },
            { key: "club", label: "俱乐部" },
            { key: "creator", label: "创客" },
            { key: "merchant", label: "商户" }
          ].map((tab) => (
            <Box
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as IdentityType);
                // 更新 URL 参数
                const newSearchParams = new URLSearchParams(searchParams);
                newSearchParams.set("tab", tab.key);
                navigate(`/identity/node?${newSearchParams.toString()}`, {
                  replace: true
                });
              }}
              sx={{
                px: "10px",
                py: "5px",
                borderRadius: "5px",
                bgcolor: activeTab === tab.key ? "#B0D8FC" : colors.white,
                color: activeTab === tab.key ? colors.black : colors.textGray,
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s",
                whiteSpace: "nowrap"
              }}
            >
              {tab.label}
            </Box>
          ))}
        </Box>
      </Box>

      {/* 内容区域 耕耘者*/}
      {activeTab === "node" && (
        <Box sx={{ px: "15px" }}>
          {realNodes.map((node) => renderIdentityCard(node, node.type))}
        </Box>
      )}

      {/* 服务商内容 */}
      {activeTab === "provider" && (
        <Box sx={{ px: "15px" }}>
          {renderIdentityCard(realProvider)}
          {/* 俱乐部身份列表 */}
          {mockClubIdentities.map((club) => {
            // 根据俱乐部质押状态判断按钮状态
            const isClubStaked = realClub.status === 'active';

            return (
              <Box
                key={club.id}
                sx={{
                  bgcolor: colors.white,
                  borderRadius: "8px",
                  p: "16px",
                  mb: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: colors.textDark
                  }}
                >
                  {club.name}
                </Typography>
                {club.progress && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#0273DF"
                      }}
                    >
                      {club.progress.split("/")[0]}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#273B76"
                      }}
                    >
                      /{club.progress.split("/")[1]}
                    </Typography>
                  </Box>
                )}
                {!club.progress && (
                  <Box
                    onClick={!isClubStaked ? () => {
                      // 跳转到俱乐部tab
                      setActiveTab('club');
                      const newSearchParams = new URLSearchParams(searchParams);
                      newSearchParams.set("tab", "club");
                      navigate(`/identity/node?${newSearchParams.toString()}`, {
                        replace: true
                      });
                    } : undefined}
                    sx={{
                      px: "16px",
                      py: "4px",
                      borderRadius: "13px",
                      bgcolor: isClubStaked ? "#F1F2F9" : "#5FE7F6",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: isClubStaked ? colors.textDark : "#005C66",
                      cursor: isClubStaked ? "default" : "pointer",
                      transition: "all 0.2s",
                      "&:hover": {
                        opacity: isClubStaked ? 1 : 0.8
                      }
                    }}
                  >
                    {isClubStaked ? "已完成" : "去获取"}
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      )}

      {/* 俱乐部内容 */}
      {activeTab === "club" && (
        <Box sx={{ px: "15px" }}>{renderIdentityCard(realClub)}</Box>
      )}

      {/* 创客内容 */}
      {activeTab === "creator" && (
        <Box sx={{ px: "15px" }}>
          {renderIdentityCard(realCreator)}
          {/* 俱乐部身份列表 */}
          {creatorClubIdentities.map((club) => (
            <Box
              key={club.id}
              sx={{
                bgcolor: colors.white,
                borderRadius: "8px",
                p: "16px",
                mb: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: colors.textDark
                }}
              >
                {club.name}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {club.nickname && (
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: colors.textDark
                    }}
                  >
                    {club.nickname}
                  </Typography>
                )}
                <Box
                  onClick={() => {
                    if (club.status === "unbound") {
                      handleOpenApplyDrawer("club");
                    }
                  }}
                  sx={{
                    width: "80px",
                    height: "25px",
                    borderRadius: "13px",
                    bgcolor:
                      club.status === "bound" || realCreator.status !== "active" || profile?.roles?.[0]?.recommender_id
                        ? "#ecedf3"
                        : "#5FE7F6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor:
                      club.status === "pending" || club.status === "bound"
                        ? "not-allowed"
                        : "pointer",
                    transition: "all 0.2s",
                    opacity:
                      club.status === "pending" || club.status === "bound"
                        ? 0.6
                        : 1,
                    "&:hover": {
                      opacity:
                        club.status === "pending" || club.status === "bound"
                          ? 0.6
                          : 0.8
                    },
                    pointerEvents:
                      club.status === "pending" || club.status === "bound" || realCreator.status !== "active" || profile?.roles?.[0]?.recommender_id
                        ? "none"
                        : "auto"
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color:
                        club.status === "pending" || club.status === "bound" || realCreator.status !== "active" || profile?.roles?.[0]?.recommender_id
                          ? "#94A3B8"
                          : "#005C66"
                    }}
                  >
                    {club.status === "pending"
                      ? "绑定中"
                      : club.status === "bound" || profile?.roles?.[0]?.recommender_id
                        ? "已绑定"
                        : "绑定"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* 商户内容 */}
      {activeTab === "merchant" && (
        <Box sx={{ px: "15px" }}>
          {renderIdentityCard(realMerchant)}
          {/* 商户身份列表 */}
          {merchantIdentities.map((merchant) => (
            <Box
              key={merchant.id}
              sx={{
                bgcolor: colors.white,
                borderRadius: "8px",
                p: "16px",
                mb: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: colors.textDark
                }}
              >
                {merchant.name}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {merchant.nickname && (
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: colors.textDark
                    }}
                  >
                    {merchant.nickname}
                  </Typography>
                )}
                <Box
                  onClick={() => {
                    if (merchant.status === "unbound") {
                      handleOpenApplyDrawer("merchant");
                    }
                  }}
                  sx={{
                    width: "80px",
                    height: "25px",
                    borderRadius: "13px",
                    bgcolor:
                      merchant.status === "pending" ||
                        merchant.status === "bound"
                        ? "#DFE1EB"
                        : "#5FE7F6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor:
                      merchant.status === "pending" ||
                        merchant.status === "bound"
                        ? "not-allowed"
                        : "pointer",
                    transition: "all 0.2s",
                    opacity:
                      merchant.status === "pending" ||
                        merchant.status === "bound" ||
                        isMerchant
                        ? 0.6
                        : 1,
                    "&:hover": {
                      opacity:
                        merchant.status === "pending" ||
                          merchant.status === "bound" ||
                          isMerchant
                          ? 0.6
                          : 0.8
                    },
                    pointerEvents:
                      merchant.status === "pending" ||
                        merchant.status === "bound" ||
                        isMerchant
                        ? "none"
                        : "auto"
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color:
                        merchant.status === "pending" ||
                          merchant.status === "bound" ||
                          isMerchant
                          ? "#94A3B8"
                          : "#005C66"
                    }}
                  >
                    {merchant.status === "pending" || isPendingMerchant
                      ? "申请中"
                      : merchant.status === "bound" || isMerchant
                        ? "已解锁"
                        : "申请"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* 身份勋章卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "12px"
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: "8px", mb: "16px" }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark
            }}
          >
            身份勋章：
          </Typography>
          <Box
            sx={{
              width: "7px",
              height: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {/* 问号图标占位 */}
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            justifyContent: "center"
          }}
        >
          {achievementIcons.map((achievement, index) => (
            <Box
              key={index}
              sx={{
                borderRadius: "6px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": {
                  opacity: 0.8
                }
              }}
            >
              {/* 勋章图标 */}
              <Box
                sx={{
                  bgcolor: "#F9F9F9",
                  padding: "10px 26px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
                onClick={() => showImageModal(achievement.icon, achievement.name)}
              >
                <img
                  src={achievement.icon}
                  alt={achievement.name}
                  style={{ width: "50px", height: "auto" }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textDark
                }}
              >
                {achievement.name}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 身份福利卡片 */}
      <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "12px"
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: "8px", mb: "16px" }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark
            }}
          >
            身份福利：
          </Typography>
          <Box
            sx={{
              width: "7px",
              height: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {/* 问号图标占位 */}
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            justifyContent: "space-between"
          }}
        >
          {getBenefits().map((benefit, index) => (
            <Box
              key={index}
              sx={{
                borderRadius: "6px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": {
                  opacity: 0.8
                }
              }}
            >
              {/* 图标 */}
              <Box sx={{}}>
                <img src={benefit.icon} alt={benefit.label} />
              </Box>
              <Typography
                sx={{
                  fontSize: "14px",
                  color: colors.textDark
                }}
              >
                {benefit.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* 规则显示 */}
      <Box sx={{
        mx: "15px",
        bgcolor: colors.white,
        borderRadius: "14px",
        p: "16px",
        mb: "12px",
        whiteSpace: "pre-line"   // 让 \n 被当作换行符渲染
      }}>
        <Typography sx={{ fontWeight: "600", mb: "10px" }}>{"规则:\n"}</Typography>
        {getRule(activeTab)}
      </Box>

      {/* 耕耘者规则卡片 */}
      {/* <Box
        sx={{
          mx: "15px",
          bgcolor: colors.white,
          borderRadius: "14px",
          p: "16px",
          mb: "12px"
        }}
      >
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "600",
            color: colors.textDark,
            mb: "16px"
          }}
        >
          {getRulesTitle()}
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {RULES_CONFIG.map((rule, index) => (
            <Box key={index}>
              <Typography
                sx={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#4B5563",
                  mb: "4px"
                }}
              >
                {rule.title}
              </Typography>
              {Array.isArray(rule.content) ? (
                rule.content.map((text, textIndex) => (
                  <Typography
                    key={textIndex}
                    sx={{
                      fontSize: "12px",
                      color: "#4B5563",
                      lineHeight: "1.6",
                      mb: textIndex < rule.content.length - 1 ? "8px" : 0
                    }}
                  >
                    {text}
                  </Typography>
                ))
              ) : (
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: "#4B5563",
                    lineHeight: "1.6"
                  }}
                >
                  {rule.content}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Box> */}

      {/* 申请抽屉 */}
      <Drawer
        anchor="bottom"
        open={applyDrawerOpen}
        onClose={handleCloseApplyDrawer}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            bgcolor: colors.white,
            position: "relative",
            height: isKeyboardOpen ? "90vh" : "50vh",
            maxHeight: isKeyboardOpen ? "90vh" : "50vh",
            pb: "20px",
            maxWidth: "100%",
            margin: "0 auto",
            width: "100%",
            backgroundImage: `url(${drawerBG})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            "@media (min-width: 768px)": {
              maxWidth: "365px"
            }
          }
        }}
        ModalProps={{
          sx: {
            "&": {
              top: "auto"
            },
            "& .MuiBackdrop-root": {
              bgcolor: "rgba(68, 69, 70, 0.6)"
            }
          }
        }}
        sx={{
          zIndex: 1300
        }}
      >
        {/* 标题区域 */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mt: "30px",
            mb: "30px",
            px: "20px"
          }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: "bold",
              color: "#1D1605",
              textAlign: "center",
              lineHeight: "28px"
            }}
          >
            {applyType === "club" ? "绑定俱乐部" : "商户申请"}
          </Typography>
          {/* 关闭按钮 */}
          <Box
            onClick={handleCloseApplyDrawer}
            sx={{
              position: "absolute",
              right: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "24px",
              height: "24px",
              transition: "opacity 0.2s",
              "&:hover": {
                opacity: 0.7
              }
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 1L13 13M13 1L1 13"
                stroke="#1D1605"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>
        </Box>

        {/* 内容区域 */}
        <Box
          sx={{
            px: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "20px"
          }}
        >
          {/* 创客/俱乐部地址label */}
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "600",
              color: colors.textDark
            }}
          >
            {applyType === "club" ? "俱乐部地址" : "创客/俱乐部地址"}
          </Typography>

          {/* 输入框和粘贴按钮 */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}
          >
            <TextField
              value={referrerAddress}
              onChange={(e) => setReferrerAddress(e.target.value)}
              placeholder={applyType === "club" ?"请输入或粘贴俱乐部地址":"请输入或粘贴创客/俱乐部地址"}
              fullWidth
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  bgcolor: "#F5F6F8",
                  "& fieldset": {
                    border: "none"
                  },
                  "&:hover fieldset": {
                    border: "none"
                  },
                  "&.Mui-focused fieldset": {
                    border: "1px solid #5FE7F6"
                  }
                },
                "& input": {
                  fontSize: "14px",
                  color: colors.textDark,
                  py: "12px"
                }
              }}
            />
            <Box
              onClick={handlePaste}
              sx={{
                minWidth: "60px",
                height: "44px",
                borderRadius: "8px",
                bgcolor: "#5FE7F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "opacity 0.2s",
                "&:active": {
                  opacity: 0.8
                }
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#005C66"
                }}
              >
                粘贴
              </Typography>
            </Box>
          </Box>

          {/* 推荐人信息展示 */}
          {referrerInfo && (
            <Box
              sx={{
                mx: "15px",
                borderRadius: "12px",
                bgcolor: colors.white,
                p: "20px",
                position: "relative"
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px"
                }}
              >
                {/* 用户头像 */}
                <Box
                  sx={{
                    width: "49px",
                    height: "49px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    position: "relative",
                    bgcolor: colors.gray,
                    border: `1px solid ${colors.white}`
                  }}
                >
                  <Box
                    component="img"
                    src={referrerInfo.avatar_url || defaultAvatar}
                    alt={referrerInfo.username || "创客/俱乐部"}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover"
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = defaultAvatar;
                    }}
                  />
                </Box>

                {/* 用户信息文本 */}
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: colors.textDark,
                      fontFamily: "PingFangSC",
                      lineHeight: "22px",
                      mb: "6px"
                    }}
                  >
                    {referrerInfo.username || referrerInfo.formattedAddress}
                  </Typography>
                  {referrerInfo.userId && (
                    <Typography
                      sx={{
                        fontSize: "12px",
                        color: colors.textSecondary,
                        fontFamily: "PingFang SC"
                      }}
                    >
                      ID：{referrerInfo.userId}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* 确认申请按钮 */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            px: "50px",
            mt: "40px",
            position: "absolute",
            bottom: 10,
            left: 0,
            right: 0,
            width: "100%",
            backgroundColor: "white"
          }}
        >
          <Box
            onClick={
              isValidAddress(referrerAddress) ? handleConfirmApply : undefined
            }
            sx={{
              width: "275px",
              height: "48px",
              borderRadius: "32px",
              bgcolor: isValidAddress(referrerAddress) ? "#5FE7F6" : "#DFE1EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: isValidAddress(referrerAddress)
                ? "pointer"
                : "not-allowed",
              transition: "opacity 0.2s",
              opacity: isValidAddress(referrerAddress) ? 1 : 0.6,
              "&:active": {
                opacity: isValidAddress(referrerAddress) ? 0.8 : 0.6
              }
            }}
          >
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: "600",
                color: isValidAddress(referrerAddress) ? "#005C66" : "#94A3B8"
              }}
            >
              {applyType === "club" ? "确认绑定" : "确认申请"}
            </Typography>
          </Box>
        </Box>
      </Drawer>

      {/* 交易状态提示 */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* 图片预览模态框 */}
      {imageModalOpen && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            cursor: 'pointer'
          }}
          onClick={closeImageModal}
        >
          {/* 关闭按钮 */}
          <Box
            sx={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.3)'
              }
            }}
            onClick={closeImageModal}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>

          {/* 图片显示区域 */}
          <Box
            sx={{
              maxWidth: '90%',
              maxHeight: '90%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={modalImage.icon}
              alt={modalImage.name}
              style={{
                width: '200px',
                height: '200px',
                objectFit: 'contain',
                borderRadius: '8px'
              }}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default IdentityNodePage;


