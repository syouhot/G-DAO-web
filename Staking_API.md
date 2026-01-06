# Staking 前端调用文档

## 网络与地址
- 网络: BSC Testnet (chainId=97)
- RPC: `https://bsc-testnet.blockpi.network/v1/rpc/e148043a46bc75775619f0d36b7e6c81272034d8`
- 合约地址:
  - `Staking`: `0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab`
  - `GBC(ERC20)`: `0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A` (18位精度)
  - `NFT(ERC721)`: `0x6A7EAe7a6492504360cE710A43DA49F3009aF56b`
  - `PoolPrice(Oracle)`: `0x301d1ee63F201f20fFc91Ba3C060119f860e39A3`
  - `V3Pool`: `0x3832E355309e7B2159CE599D29635A4123c106Ae`

## 类型映射与最小门槛
- 类型:
  - 1: 商户
  - 2: 创客
  - 3: 俱乐部
  - 4: 服务商
  - 5: 小节点
  - 6: 中节点
  - 7: 大节点
- 最小 USDT 价值门槛 (1e18 口径): 以链上 `stakeValueUSDTType(typeId)` 为准（可由管理员更新）。当前默认值：
  - typeId=1: 1,000
  - typeId=2: 1,000
  - typeId=3: 10,000
  - typeId=4: 50,000
  - typeId=5: 10,000
  - typeId=6: 50,000
  - typeId=7: 100,000
- 校验通过条件 (满足其一):
  - `amount >= minUSDT_1e18`
  - `amount * price_1e18 / 10^decimals >= minUSDT_1e18` (GBC `decimals=18`)

## 主流程
1. 钱包连接并选择账户 `user`
2. 计算授权额度：`need = Staking.getTokenAmount(amount)`
3. 授权 GBC：`GBC.approve(Staking, need)`
4. 发起质押：`Staking.stakeWithType(amount, typeId)`
5. 监听/查询仓位与释放情况

## 主要方法
- `stakeWithType(uint256 amount, uint8 typeId)` 发起质押并铸造 NFT
- `getTokenAmount(uint256 amount) -> uint256` 将 `amount` 换算为需要授权的 GBC 数量（1e18）
- `claimReleased()` 领取全部可释放质押
- `claimReleasedByType(uint8 typeId)` 按类型领取
- `claimPosition(uint256 index)` 领取指定仓位
- `stakedOf(address user) -> uint256` 用户总质押（vUSDT18）
- `stakedByTypeOf(address user, uint8 typeId) -> uint256` 指定类型的总质押（vUSDT18）
- `claimableOf(address user) -> uint256` 当前可领取的 GBC（vUSDT18）
- `claimableOfByIndex(address user, uint256 index) -> uint256` 指定仓位当前可领取（vUSDT18）
- `positionCount(address user) -> uint256` 仓位数量
- `getPosition(address user, uint256 index) -> (amount, claimed, typeId, startAt, endAt, initialValueUSDE8, tokenId, rateBpsPerDay)`
- `getPositions(address user) -> Position[]`
- `getPositionsRange(address user, offset, limit) -> Position[]`
- `stakeValueUSDE8(address user) -> uint256` 用户质押的 USDE8 价值

## 事件
- `StakePosition(address user, uint256 index, uint8 typeId, uint256 amount, uint256 vUsdt18, uint256 tokenId, uint64 startAt, uint64 endAt)`
- `ClaimReleased(address user, uint256 amount)`
- `ClaimReleasedByType(address user, uint8 typeId, uint256 amount)`
- `ClaimPosition(address user, uint256 index, uint256 amount)`
- 管理事件：`RateUpdated(uint256 rateBpsPerDay)`、`PriceOracleUpdated(address oracle)`、`NodeTiersUpdated(uint256 t1, uint256 t2, uint256 t3)`

## 价格与口径
- 价格来源: `IPoolPrice(priceOracle).getPriceToken1PerToken0(pool)` (1e18)
- Staking 内部换算口径: `USDE8`（内部已自动转换）
- 前端展示等值 USDT:
  - `valueUSDT_1e18 = amountGBC_1e18 * price_1e18 / 1e18`

## Cast 示例
- 查询 nonce:
  - `cast nonce <ACCOUNT> --rpc-url bsctest`
- 计算授权额度并授权：
  - `NEED=$(cast call <Staking> "getTokenAmount(uint256)(uint256)" 1000000000000000000000 --rpc-url bsctest)`
  - `cast send <GBC> "approve(address,uint256)" <Staking> $NEED --rpc-url bsctest --private-key <PK> --legacy --gas-price 1000000000 --nonce <N>`
- 质押 (typeId=1):
  - `cast send <Staking> "stakeWithType(uint256,uint8)" 1000000000000000000000 1 --rpc-url bsctest --private-key <PK> --legacy --gas-price 1000000000 --nonce <N+1>`
- 验证:
  - `cast call <Staking> "stakedOf(address)(uint256)" <ACCOUNT> --rpc-url bsctest`
  - `cast call <Staking> "positionCount(address)(uint256)" <ACCOUNT> --rpc-url bsctest`
  - `cast call <Staking> "getPosition(address,uint256)(uint256,uint256,uint8,uint64,uint64,uint256,uint256,uint256)" <ACCOUNT> 0 --rpc-url bsctest`

## Ethers.js 示例
```ts
import { ethers } from "ethers";
const provider = new ethers.providers.JsonRpcProvider("https://bsc-testnet.blockpi.network/v1/rpc/e148043a46bc75775619f0d36b7e6c81272034d8");
const signer = new ethers.Wallet("<PK>", provider);
const staking = new ethers.Contract("0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", stakingAbi, signer);
const gbc = new ethers.Contract("0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A", erc20Abi, signer);
const amount = ethers.utils.parseEther("1000");
const need = await staking.getTokenAmount(amount);
await gbc.approve(staking.address, need);
await staking.stakeWithType(amount, 1);
staking.on("StakePosition", (user, index, typeId, amount, vUsdt18, tokenId, startAt, endAt) => {
  console.log({ user, index, typeId, amount: amount.toString(), vUsdt18: vUsdt18.toString(), tokenId: tokenId.toString(), startAt, endAt });
});
```

## Viem 示例
```ts
import { createWalletClient, http } from "viem";
import { bscTestnet } from "viem/chains";
const client = createWalletClient({ chain: bscTestnet, transport: http("https://bsc-testnet.blockpi.network/v1/rpc/e148043a46bc75775619f0d36b7e6c81272034d8") });
const need = await client.readContract({ address: "0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", abi: stakingAbi, functionName: "getTokenAmount", args: [amount] });
await client.writeContract({ address: "0x6DD7a42D4d8d072e0BcCE92Bc6B182704879191A", abi: erc20Abi, functionName: "approve", args: ["0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", need] });
await client.writeContract({ address: "0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", abi: stakingAbi, functionName: "stakeWithType", args: [amount, 1] });
```

## ABI 最小子集 (JSON)
```json
[
  {"type":"function","name":"stakeWithType","stateMutability":"nonpayable","inputs":[{"name":"amount","type":"uint256"},{"name":"typeId","type":"uint8"}],"outputs":[]},
  {"type":"function","name":"getTokenAmount","stateMutability":"view","inputs":[{"name":"amount","type":"uint256"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"stakedOf","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"stakedByTypeOf","stateMutability":"view","inputs":[{"name":"user","type":"address"},{"name":"typeId","type":"uint8"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"claimableOf","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"claimableOfByIndex","stateMutability":"view","inputs":[{"name":"user","type":"address"},{"name":"index","type":"uint256"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"positionCount","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  {"type":"function","name":"getPosition","stateMutability":"view","inputs":[{"name":"user","type":"address"},{"name":"index","type":"uint256"}],"outputs":[{"name":"amount","type":"uint256"},{"name":"claimed","type":"uint256"},{"name":"typeId","type":"uint8"},{"name":"startAt","type":"uint64"},{"name":"endAt","type":"uint64"},{"name":"initialValueUSDE8","type":"uint256"},{"name":"tokenId","type":"uint256"},{"name":"rateBpsPerDay","type":"uint256"}]},
  {"type":"function","name":"stakeValueUSDE8","stateMutability":"view","inputs":[{"name":"user","type":"address"}],"outputs":[{"type":"uint256"}]},
  {"type":"event","name":"StakePosition","inputs":[{"name":"user","type":"address","indexed":true},{"name":"index","type":"uint256","indexed":true},{"name":"typeId","type":"uint8","indexed":true},{"name":"amount","type":"uint256","indexed":false},{"name":"vUsdt18","type":"uint256","indexed":false},{"name":"tokenId","type":"uint256","indexed":false},{"name":"startAt","type":"uint64","indexed":false},{"name":"endAt","type":"uint64","indexed":false}]},
  {"type":"event","name":"ClaimReleased","inputs":[{"name":"user","type":"address","indexed":true},{"name":"amount","type":"uint256","indexed":false}]},
  {"type":"event","name":"ClaimReleasedByType","inputs":[{"name":"user","type":"address","indexed":true},{"name":"typeId","type":"uint8","indexed":true},{"name":"amount","type":"uint256","indexed":false}]},
  {"type":"event","name":"ClaimPosition","inputs":[{"name":"user","type":"address","indexed":true},{"name":"index","type":"uint256","indexed":true},{"name":"amount","type":"uint256","indexed":false}]}
]
```

## 代码参考
- 质押入口: `src/Staking.sol:122`
- 价格获取: `src/Staking.sol:247–252`, GBC→USDT: `src/Staking.sol:352–355`
- 事件定义: `src/Staking.sol:41–66`；质押触发: `src/Staking.sol:162–171`
- 账户/仓位查询: `stakeValueUSDE8 src/Staking.sol:240–245`，`claimableOf src/Staking.sol:224–233`，`claimableOfByIndex src/Staking.sol:234–238`，`stakedOf src/Staking.sol:254–256`，`stakedByTypeOf src/Staking.sol:258–268`，`positionCount src/Staking.sol:270–272`，`getPosition src/Staking.sol:274–302`，`getPositions src/Staking.sol:304–308`，`getPositionsRange src/Staking.sol:310–325`

## 管理接口
- `setPriceOracle(address _oracle)` 更新价格预言机
- `setPool(address _pool)` 更新池地址
- `setGbcNft(address _nft)` 设置 NFT 合约地址
- `setRateBpsPerDay(uint256 newRate)` 更新每日释放基点
- `setNodeTiers(uint256 t1, uint256 t2, uint256 t3)` 更新 5/6/7 三档节点门槛
- 只读: `priceOracle()`、`pool()`、`gbcNft()`、`rateBpsPerDay()`、`stakeValueUSDTType(uint8 typeId)`

## 常见问题
- 最低 gas 限制: 使用 `--legacy --gas-price >= 1 gwei` 并显式设置 `--nonce`
- gapped-nonce: 分笔发送并确保 nonce 连续；待挂起交易落块或取消后再发
- 门槛不足: 提高 `amount` 或选择更低门槛的 `typeId`
## Forge 脚本
- 授权并质押（自动计算授权额度）：
  - `AMOUNT=1000000000000000000000 TYPE_ID=1 forge script script/StakeWithType.s.sol:StakeWithType --rpc-url bsctest --broadcast --legacy --gas-price 1000000000 -vvvv`
- 仅授权（自动计算授权额度）：
  - `AMOUNT=1000000000000000000000 forge script script/ApproveStake.s.sol:ApproveStake --rpc-url bsctest --broadcast --legacy --gas-price 1000000000 -vvvv`

## 一键脚本
- `./stake_with_type.sh`
## 方法与事件参数说明

### 方法参数
- `stakeWithType(uint256 amount, uint8 typeId)`
  - `amount` (`uint256`): 用户输入的名义质押量（`1e18`，GBC 精度），内部将换算为等值 USDT 的 `vUsdt18` 并按此数额进行授权与转账。
  - `typeId` (`uint8`): 质押类型/档位（1–7），用于门槛判断与 NFT 元数据标识。
- `getTokenAmount(uint256 amount) -> uint256`
  - 输入 `amount`（`1e18`），返回需要授权的 GBC 数量（`vUsdt18`）。
- `claimReleased()`
  - 聚合领取当前已释放的全部仓位金额（`vUsdt18` 口径）。
- `claimReleasedByType(uint8 typeId)`
  - 仅领取指定 `typeId` 仓位的已释放金额。
- `claimPosition(uint256 index)`
  - 领取指定索引仓位的已释放金额。
- `stakedOf(address user) -> uint256`
  - 返回用户当前剩余质押总额（`vUsdt18`）。
- `stakedByTypeOf(address user, uint8 typeId) -> uint256`
  - 返回用户在指定类型下的质押总额（`vUsdt18`）。
- `claimableOf(address user) -> uint256`
  - 返回用户所有仓位当前可领取总额（`vUsdt18`）。
- `claimableOfByIndex(address user, uint256 index) -> uint256`
  - 返回指定仓位当前可领取金额（`vUsdt18`）。
- `positionCount(address user) -> uint256`
  - 返回仓位数量。
- `getPosition(address user, uint256 index)`
  - 返回仓位：`amount(vUsdt18), claimed(vUsdt18), typeId, startAt, endAt, initialValueUSDE8, tokenId, rateBpsPerDay`。
- `getPositions(address user) -> Position[]`
  - 返回用户全部仓位列表。
- `getPositionsRange(address user, uint256 offset, uint256 limit) -> Position[]`
  - 分页返回仓位列表。
- `stakeValueUSDE8(address user) -> uint256`
  - 返回用户质押对应的 USDE8 等值（价格从 `priceOracle` 获取）。

### 事件参数
- `StakePosition(address user, uint256 index, uint8 typeId, uint256 amount, uint256 vUsdt18, uint256 tokenId, uint64 startAt, uint64 endAt)`
  - `user` (`address`, indexed): 质押用户。
  - `index` (`uint256`, indexed): 仓位索引。
  - `typeId` (`uint8`, indexed): 质押类型。
  - `amount` (`uint256`): 用户输入的名义质押量（`1e18`）。
  - `vUsdt18` (`uint256`): 等值 USDT 的授权与实际转账量（`1e18`）。
  - `tokenId` (`uint256`): 铸造并分配的 NFT 标识。
  - `startAt` (`uint64`): 质押开始时间戳。
  - `endAt` (`uint64`): 质押预计结束时间戳（按 `rateBpsPerDay` 推导）。
- `ClaimReleased(address user, uint256 amount)`
  - `user` (`address`, indexed): 领取用户。
  - `amount` (`uint256`): 本次领取金额（`vUsdt18`）。
- `ClaimReleasedByType(address user, uint8 typeId, uint256 amount)`
  - `user` (`address`, indexed): 领取用户。
  - `typeId` (`uint8`, indexed): 领取的类型。
  - `amount` (`uint256`): 本次领取金额（`vUsdt18`）。
- `ClaimPosition(address user, uint256 index, uint256 amount)`
  - `user` (`address`, indexed): 领取用户。
  - `index` (`uint256`, indexed): 领取的仓位索引。
  - `amount` (`uint256`): 本次领取金额（`vUsdt18`）。

## ABI 导出
- 路径：`docs/abi/Staking.json`
- 获取方式：`forge inspect src/Staking.sol:Staking abi --json`
- 前端加载：
  ```js
  import abi from "./abi/Staking.json";
  const staking = new ethers.Contract("0x1dd868FcBBB98285213e3f99a5d43456C4C0c9ab", abi, wallet);
  ```
