# 钱包管理模块业务逻辑文档

## 一、模块概述

钱包管理模块是"我的"页面中的核心功能组件，用于展示用户账户余额信息并提供提现、查看收益明细、查看提现记录等功能。

**技术栈**: uniapp + Vue3 + TypeScript
**平台**: 微信小程序

---

## 二、文件结构

```
AssetManageUniApp/src/
├── pages/my/
│   ├── index.vue                          # 我的页面（主页面）
│   ├── components/
│   │   └── wallet.vue                     # 钱包组件
│   └── viewModel/
│       └── myViewModel.ts                 # 我的页面业务逻辑
├── pages-sub/
│   ├── withdrawalAmount/
│   │   ├── index.vue                      # 提现金额输入页面
│   │   ├── components/
│   │   │   ├── receivingAccount.vue       # 收款账户组件
│   │   │   ├── amountInput.vue            # 金额输入组件
│   │   │   └── numericKeypad.vue          # 数字键盘组件
│   │   └── viewModel/
│   │       └── withdrawalAmountViewModel.ts
│   ├── withdrawalHistory/
│   │   ├── index.vue                      # 提现记录页面
│   │   └── components/
│   │       └── listItem.vue               # 提现记录列表项
│   ├── earningsDetails/
│   │   ├── index.vue                      # 收益明细页面
│   │   └── components/
│   │       └── listItem.vue               # 收益明细列表项
│   └── withdrawalPasswordSettings/
│       ├── index.vue                      # 提现密码设置页面
│       └── components/
│           └── psdItem.vue                # 密码输入组件
└── components/dialogs/
    └── withdrawalAmount.vue               # 提现确认弹窗
```

---

## 三、钱包组件 (wallet.vue)

### 3.1 组件位置
`AssetManageUniApp/src/pages/my/components/wallet.vue`

### 3.2 显示条件
钱包组件仅在以下条件满足时显示：
```javascript
// 用户状态为1（已认证）且用户类型为工程师
userInfo.status === 1 && userInfo.userType === 'ENGINEER'
```

### 3.3 数据结构
组件接收 `dataObj` 属性，包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| `amount` | number | 当前余额（数值） |
| `amountStr` | string | 当前余额（格式化字符串，如"￥100.00"） |
| `totalRevenueAmountStr` | string | 累计收益（格式化字符串） |
| `totalTransferAmountStr` | string | 累计提现（格式化字符串） |

### 3.4 事件定义

| 事件名 | 触发时机 | 目标页面 |
|--------|----------|----------|
| `extractBalance` | 点击"提现"按钮 | `/pages-sub/withdrawalAmount/index` |
| `totalSpending` | 点击"累计收益" | `/pages-sub/earningsDetails/index` |
| `totalWithdrawn` | 点击"累计提现" | `/pages-sub/withdrawalHistory/index` |

---

## 四、核心业务流程

### 4.1 提现流程 (extractBalance)

```
点击提现按钮
    ↓
是否实名认证? ──否──→ 弹窗提示并跳转实名认证
    ↓是
是否设置提现密码? ──否──→ 弹窗提示并跳转设置提现密码
    ↓是
余额是否大于0? ──否──→ 提示"暂无可提现金额"
    ↓是
跳转提现页面
```

**代码实现** (`pages/my/index.vue`):
```javascript
function extractBalance() {
  // 1. 检查实名认证
  if (!userInfo.value.verifiedFlag) {
    uni.showModal({
      title: '提示',
      content: '未进行实名认证，请确定实名认证',
      success: (res) => { if (res.confirm) onRealNameClick() }
    })
    return
  }
  // 2. 检查提现密码
  if (!validate.value) {
    uni.showModal({
      title: '提示',
      content: '您暂未设置提现密码，请设置提现密码',
      success: (res) => { if (res.confirm) onWithdrawalPasswordSettings() }
    })
    return
  }
  // 3. 检查余额
  if (accountInfo.value.amount <= 0) {
    uni.showToast({ title: '暂无可提现金额', icon: 'none', mask: true })
    return
  }
  // 4. 跳转提现页面
  uni.navigateTo({ url: '/pages-sub/withdrawalAmount/index' })
}
```

### 4.2 提现金额输入页面

**页面路径**: `/pages-sub/withdrawalAmount/index`

**金额限制**:
- 最小提现金额: `0.3` 元
- 最大提现金额: `999,999.99` 元
- 不能超过当前可用余额

**提现执行流程**:
1. 用户输入提现金额
2. 调用 `uni.login()` 获取微信code
3. 调用 `/drsp_pay/api/pay/rate` 计算手续费
4. 弹窗显示提现信息，用户输入提现密码
5. 调用 `/drsp_pay/api/pay/transfer` 发起提现
6. 根据返回结果：
   - `isApprove = true`: 需要审核，跳转提现记录页面
   - `isApprove = false`: 直接调用微信商户转账 `requestMerchantTransfer`

### 4.3 提现密码设置流程

**前置条件**: 需要通过人脸活体检测验证

```
点击提现密码设置
    ↓
是否实名认证? ──否──→ 跳转实名认证
    ↓是
跳转人脸活体检测页面
    ↓
检测成功? ──否──→ 提示"人脸检测失败"
    ↓是
调用验证接口 /verification/start
    ↓
调用验证接口 /verification/verify
    ↓
验证成功? ──否──→ 提示"验证失败"
    ↓是
跳转提现密码设置页面
```

**密码加密方式**:
```javascript
const newPassword = md5(params.newPassword + extractPasswordSalt)
```

---

## 五、API 接口清单

### 5.1 账户信息相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/drsp_pay/api/pay/record/account/info` | GET | 获取账户信息（余额、累计收益、累计提现） |
| `/drsp_pay/api/password/setting/validate` | GET | 校验是否已设置提现密码 |
| `/drsp_pay/api/password/setting` | GET | 设置/修改提现密码 |

### 5.2 提现相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/drsp_pay/api/pay/rate` | POST | 计算提现手续费 |
| `/drsp_pay/api/pay/transfer` | POST | 发起提现申请 |
| `/drsp_pay/api/pay/transfer/confirm` | POST | 确认收款（审核通过后） |
| `/drsp_pay/api/pay/record/self/page` | POST | 提现记录分页查询 |

### 5.3 收益相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/drsp_pay/api/pay/record/account/record/page` | POST | 收益明细分页查询 |

### 5.4 身份验证相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/drsp_operation/verification/start` | POST | 开始人脸验证 |
| `/drsp_operation/verification/verify` | POST | 提交验证token |

---

## 六、数据流向

```
┌─────────────────────────────────────────────────────────────────┐
│                         我的页面 (index.vue)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  onShow() → fetchUserInfo() → apiPayRecordAccountInfo()  │   │
│  │                              → apiPasswordSettingValidate()│   │
│  └──────────────────────────────────────────────────────────┘   │
│                              ↓                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              钱包组件 (wallet.vue)                         │   │
│  │  Props: dataObj (accountInfo)                             │   │
│  │  Events: extractBalance, totalSpending, totalWithdrawn    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 七、关键状态变量

| 变量 | 位置 | 说明 |
|------|------|------|
| `userInfo.verifiedFlag` | userStore | 是否已实名认证 |
| `userInfo.verified` | userStore | 实名认证状态 |
| `userInfo.status` | userStore | 用户状态 (1=已认证) |
| `userInfo.userType` | userStore | 用户类型 ('ENGINEER'=工程师) |
| `validate` | my/index.vue | 是否已设置提现密码 |
| `accountInfo` | my/index.vue | 账户信息对象 |

---

## 八、微信支付集成

提现到账使用微信商户转账API：

```javascript
uni.requestMerchantTransfer({
  appId: uni.getAccountInfoSync().miniProgram.appId,
  merchantId: dataObj.merchantId,    // 商户号
  package: dataObj.packageInfo,      // 支付参数包
  success: (res) => { /* 提现成功 */ },
  fail: (err) => { /* 提现失败 */ }
})
```

---

## 九、提现记录状态

提现记录页面 (`/pages-sub/withdrawalHistory/index`) 支持以下功能：
- 分页加载提现记录
- 下拉刷新
- 上拉加载更多
- "确认收款"操作（审核通过后）

确认收款调用 `/drsp_pay/api/pay/transfer/confirm` 接口完成转账确认。

---

## 十、收益明细

收益明细页面 (`/pages-sub/earningsDetails/index`) 展示用户的收益记录：
- 分页加载收益记录
- 下拉刷新
- 上拉加载更多
- 调用接口: `/drsp_pay/api/pay/record/account/record/page`

---

## 十一、注意事项

1. **实名认证前置**: 提现和设置提现密码都需要先完成实名认证
2. **人脸验证**: 设置提现密码需要通过人脸活体检测
3. **密码加密**: 提现密码使用 MD5 + salt 加密传输
4. **审核机制**: 提现可能需要审核，审核通过后用户需手动确认收款
5. **金额限制**: 最小0.3元，最大999,999.99元，不超过可用余额
6. **工程师专属**: 钱包功能仅对认证通过的工程师用户显示
