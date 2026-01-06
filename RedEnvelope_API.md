# RedEnvelope 合约调用文档（BSC Testnet）

## 网络与地址
- 合约 `RedEnvelope`: `0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4`
- 代币 `USDT`: `0x475b4e3b3A991900Fd205085a3CB40D9095E1De0`
- 代币 `GBC`: `0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A`
- 头寸管理器 `manager`: `0x427bF5b37357632377eCbEC9de3626C71A5396c1`
- 交易池 `pool`: `0x3832E355309e7B2159CE599D29635A4123c106Ae`
- 价格预言机 `priceOracle`: `0x301d1ee63F201f20fFc91Ba3C060119f860e39A3`

## 费率参数
- `FeeBpsMaxEffective = 1000`（10%）：默认有效手续费基点
- `FeeBpsMinEffective = 500`（5%）：在满足质押条件时的优惠费率
- `RESERVE_BPS = 1000`（10%）：让利部分预留入库的比例

## 方法概览

### 算力红包
- 签名：`sendPowerEnvelope(address recipient, uint16 concessionBps, uint256 usdtAmount)`
- 位置：`src/RedEnvelope.sol:232`
- 功能：按“线上填写的 USDT 金额”进行分配与 LP 铸造，手续费以 USDT 为基数（默认 10%，可因质押降至 5%），并计算等值 `gbcFee` 随事件上报。
- 前置：调用者需先为合约地址授权 USDT（红包金额），且合约需已配置 `pair/pool/manager/priceOracle`。
- 关键计算：
  - `feeBpsEffective = staked ? FeeBpsMinEffective : FeeBpsMaxEffective`
  - `feeUSDT = usdtAmount * feeBpsEffective / 10000`
  - `priceE18 = IPoolPrice(priceOracle).getPriceToken1PerToken0(pool)`（1e18 精度，token1/token0）
  - `gbcFee = feeUSDT * priceE18 / 1e18`
  - 预留入库：`reserveUSDT = usdtAmount * RESERVE_BPS / 10000`
  - LP 注入：`lqUSDT = usdtAmount - reserveUSDT`
- 事件：`EnvelopeSent`（`envelopeType=1`）包含 `feeBpsEffective` 与 `gbcFee` 等字段

### 正常红包
- 签名：`sendNormalEnvelope(uint256 usdtAmount, uint16 concessionBps, address recipient)`
- 位置：`src/RedEnvelope.sol:296`
- 功能：按总额与让利比例拆分，让利部分预留入库并参与 LP；手续费以 USDT 总额为基数计算并通过事件上报为 `gbcFee`，不再有 USDT 手续费扣减。
- 关键计算：
  - `concede = usdtAmount * concessionBps / 10000`
  - `reserveUSDT = concede * RESERVE_BPS / 10000`
  - `lqUSDT = concede - reserveUSDT`
  - `feeBpsEffective` 与 `gbcFee` 计算同上
  - `recipientUSDT = usdtAmount - concede`
- 事件：`EnvelopeSent`（`envelopeType=2`）包含 `feeBpsEffective` 与 `gbcFee`

### 红包领取（链下签名）
- 签名：`claim(uint256 amountUSDT, address to, uint256 expireAt, uint8 claimType, bytes sig)`
- 位置：`src/RedEnvelope.sol:176`
- 功能：校验 `signer` 签名，按 `claimType` 将指定 USDT 或 GBC 转给 `to`。

### 只读方法（部分）
- `gbc()`, `usdt()`, `manager()`, `pool()`, `priceOracle()`, `staking()`
- `FeeBpsMaxEffective()`, `FeeBpsMinEffective()`, `RESERVE_BPS()`, `minSharing()`, `maxSharing()`

## 事件
- `EnvelopeSent(address sender,address recipient,uint8 envelopeType,uint256 tokenId,uint256 totalUSDT,uint16 concessionBps,uint16 feeBpsEffective,uint256 concede,uint256 reserveUSDT,uint256 lqUSDT,uint256 recipientUSDT,uint256 feeUSDT,uint256 gbcFee,uint256 amount0Used,uint256 amount1Used,uint256 liquidity)`（`src/RedEnvelope.sol:50-67`）
- `EnvelopeClaimed(address user, uint256 amountUSDT, uint8 claimType)`（`src/RedEnvelope.sol:36-41`）
- 其他配置事件：`PairUpdated/SignerUpdated/PoolUpdated/ManagerUpdated/PriceOracleUpdated/RouterUpdated/StakingUpdated`

## 前端集成（ethers.js）

```js
import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider("https://bsc-testnet.blockpi.network/v1/rpc/e148043a46bc75775619f0d36b7e6c81272034d8");
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const RED_ADDR = "0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4";
const USDT_ADDR = "0x475b4e3b3A991900Fd205085a3CB40D9095E1De0";
const GBC_ADDR  = "0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A";

const redAbi = [
  "function sendPowerEnvelope(address recipient, uint16 concessionBps, uint256 usdtAmount) external",
  "function sendNormalEnvelope(uint256 usdtAmount, uint16 concessionBps, address recipient) external",
  "event EnvelopeSent(address,address,uint8,uint256,uint256,uint16,uint16,uint256,uint256,uint256,uint256,uint256,uint256,uint256,uint256,uint256)",
  "function priceOracle() view returns (address)",
];
const erc20Abi = [
  "function approve(address spender, uint256 value) external returns (bool)",
  "function balanceOf(address account) external view returns (uint256)",
  "function decimals() external view returns (uint8)",
];

const red  = new ethers.Contract(RED_ADDR, redAbi, wallet);
const usdt = new ethers.Contract(USDT_ADDR, erc20Abi, wallet);
const gbc  = new ethers.Contract(GBC_ADDR,  erc20Abi, wallet);

// 算力红包：线上填写 20U
const recipient = "0x1F75C686A417265dFC1FFeC1a2881c865d48E350";
const amountUSDT = ethers.parseUnits("20", 18);

await (await usdt.approve(RED_ADDR, amountUSDT)).wait();
await (await gbc.approve(RED_ADDR, ethers.MaxUint256)).wait();

const concessionBps = 2000; // 20%
const tx = await red.sendPowerEnvelope(recipient, concessionBps, amountUSDT);
const receipt = await tx.wait();
```

## 命令行示例（Foundry cast）

```bash
# 读取配置
cast call 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 "signer()" --rpc-url bsctest
cast call 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 "manager()" --rpc-url bsctest
cast call 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 "pool()" --rpc-url bsctest
cast call 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 "priceOracle()" --rpc-url bsctest

# 授权与算力红包（20U）
cast send 0x475b4e3b3A991900Fd205085a3CB40D9095E1De0 "approve(address,uint256)" 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 20000000000000000000 --rpc-url bsctest --private-key $PRIVATE_KEY --legacy --gas-price 3000000000
cast send 0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4 "sendPowerEnvelope(address,uint16,uint256)" 0x1F75C686A417265dFC1FFeC1a2881c865d48E350 2000 20000000000000000000 --rpc-url bsctest --private-key $PRIVATE_KEY --legacy --gas-price 3000000000 --gas-limit 1500000
```

## 方法与事件参数说明

### 方法参数
- `claim(uint256 amountUSDT, address to, uint256 expireAt, uint8 claimType, bytes sig)`
  - `amountUSDT` (`uint256`): 领取的 USDT 数量，`1e18` 精度。
  - `to` (`address`): 接收红包的地址。
  - `expireAt` (`uint256`): 过期时间戳（秒）。
  - `claimType` (`uint8`): 领取类型编码（与业务侧定义一致）。
  - `sig` (`bytes`): 来自 `signer()` 的链下签名，避免重放，校验 `usedDigests`。
- `sendPowerEnvelope(address recipient, uint16 concessionBps, uint256 usdtAmount)`
  - `recipient` (`address`): 红包/NFT 所属地址。
  - `concessionBps` (`uint16`): 让利比例，基点表示（0–10000）。
  - `usdtAmount` (`uint256`): 线上填写的 USDT 金额，`1e18` 精度。
- `sendNormalEnvelope(uint256 usdtAmount, uint16 concessionBps, address recipient)`
  - `usdtAmount` (`uint256`): 红包总额，`1e18` 精度。
  - `concessionBps` (`uint16`): 让利比例，基点表示（0–10000）。
  - `recipient` (`address`): 红包/NFT 所属地址。

- ### 事件参数
- `EnvelopeSent`
  - `sender` (`address`, indexed)
  - `recipient` (`address`, indexed)
  - `envelopeType` (`uint8`)
  - `tokenId` (`uint256`)
  - `totalUSDT` (`uint256`)
  - `concessionBps` (`uint16`)
  - `feeBpsEffective` (`uint16`)
  - `concede` (`uint256`)
  - `reserveUSDT` (`uint256`)
  - `lqUSDT` (`uint256`)
  - `recipientUSDT` (`uint256`)
  - `feeUSDT` (`uint256`)
  - `gbcFee` (`uint256`)
  - `amount0Used` (`uint256`)
  - `amount1Used` (`uint256`)
  - `liquidity` (`uint256`)
- `EnvelopeClaimed`
  - `user` (`address`, indexed): 领取红包的用户。
  - `amountUSDT` (`uint256`): 领取的 USDT 数量（`1e18`）。
  - `claimType` (`uint8`): 领取类型编码。

### 配置事件参数
- `PairUpdated(address gbc, address usdt)`
- `PoolUpdated(address pool)`
- `PriceOracleUpdated(address oracle)`
- `RouterUpdated(address router)`
- `ManagerUpdated(address manager)`
- `StakingUpdated(address staking)`
- `SignerUpdated(address signer)`

## 注意事项
- USDT/GBC 当前均为 18 位小数；前端需统一用 `parseUnits` 处理。
- 仅需 USDT 授权；手续费以 `gbcFee` 字段随事件上报。
- `concessionBps` 需要在 `minSharing` 与 `maxSharing` 范围内（默认 20% 到 80%）。
- 价格来源为 V3 池价格预言机接口 `getPriceToken1PerToken0(pool)`，精度 1e18。
- 若节点估算气不稳定，可增加 `--gas-limit 1500000` 强制发送。
- 常见错误：`priceOracle` 或 `manager` 地址不正确会导致回退；请使用上述地址。

## ABI 导出
- 路径：`docs/abi/RedEnvelope.json`
- 获取方式：`forge inspect src/RedEnvelope.sol:RedEnvelope abi --json`
- 前端加载：
  ```js
  import abi from "./abi/RedEnvelope.json";
  const red = new ethers.Contract("0xe6fC37CB5C04f82a8A1B871Cd86383a86974e3F4", abi, wallet);
  ```

### Staking ABI
- 路径：`docs/abi/Staking.json`
- 获取方式：`forge inspect src/Staking.sol:Staking abi --json`
- 前端加载：
  ```js
  import stakingAbi from "./abi/Staking.json";
  const staking = new ethers.Contract("0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", stakingAbi, wallet);
  ```
