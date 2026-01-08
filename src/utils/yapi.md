# YApi 接口对接流程指南 (AI 专用)

本文档为 AI 提供标准化的 YApi 接口对接流程，确保高效准确地完成接口对接任务。

---

## � Cookie 配置（重要）

**YApi Cookie 配置**（用于身份认证）：

```
Cookie: _yapi_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOjM4NywiaWF0IjoxNzY0OTE2Nzg1LCJleHAiOjE3NjU1MjE1ODV9.o-o7b7KzyILMM3xItjSp4hqAKUQ54BODeVcE3pEozhY; _yapi_uid=387
```

**使用说明**：
- ✅ AI 在调用 YApi API 时，直接使用上述 Cookie 进行身份认证
- ✅ 用户无需在每次对话时重复提供 Cookie
- ⚠️ 如果 Cookie 过期（接口返回 401 或认证失败），请用户更新此配置

**Cookie 有效期**：
- 过期时间：2025-12-13（根据 exp: 1763513500 计算）
- 如果过期，用户需要重新登录 YApi 并更新此配置

---

## �📋 一、接口信息获取方案（必读）

### ⚠️ 重要提示

**获取接口完整定义是对接工作的第一步，也是最重要的一步！**
- ❌ 禁止凭猜测对接接口
- ❌ 禁止在未获取完整定义时就开始编码
- ✅ 必须先获取接口 ID，然后调用 YApi API 获取完整定义

---

### 1.1 标准方案：使用 YApi API（必须使用）

#### 步骤 1：用户提供必要信息

**用户需要提供两个信息：**
1. **接口分类页面 URL**：
   ```
   http://192.168.1.128:3000/project/193/interface/api/cat_9895
   ```

2. **YApi Cookie**（用于身份认证）：
   ```
   _yapi_token=xxx; _yapi_uid=xxx
   ```

#### 步骤 2：从 URL 中提取分类 ID

```bash
# 从 URL 中提取 catid（cat_ 后面的数字）
# 示例：http://192.168.1.128:3000/project/193/interface/api/cat_9895
# catid = 9895
```

#### 步骤 3：调用 YApi 列表 API 获取该分类下的所有接口

**使用 curl 命令调用 YApi API：**

```bash
curl -X GET \
  'http://192.168.1.128:3000/api/interface/list_cat?page=1&limit=100&catid=9895' \
  -H 'Cookie: _yapi_token=xxx; _yapi_uid=xxx' \
  -H 'Content-Type: application/json'
```

**返回结果会保存到临时文件，然后解析获取接口列表**

**返回的接口列表数据结构：**
```json
{
  "errcode": 0,
  "data": {
    "count": 10,
    "list": [
      {
        "_id": 55676,
        "title": "获取巡视区域列表",
        "method": "GET",
        "path": "/web/patrol/config/areas",
        "status": "done"
      },
      // ... 更多接口
    ]
  }
}
```

#### 步骤 4：根据页面需求筛选接口

**从接口列表中筛选需要的接口（通过关键字匹配）**

例如，对接"巡台管理"页面，需要：
- 获取统计概览（关键字：统计、overview）
- 获取最近活动（关键字：最近、recent、activity）

#### 步骤 5：逐个调用详情 API 获取完整定义

**为每个需要的接口调用详情 API：**

```bash
curl -X GET \
  'http://192.168.1.128:3000/api/interface/get?id=55676' \
  -H 'Cookie: _yapi_token=xxx; _yapi_uid=xxx' \
  -H 'Content-Type: application/json'
```

**解析返回的 JSON Schema，获取完整的字段定义**

#### 步骤 6：向用户展示收集到的接口，请求确认

展示格式：
```
📋 已收集到以下接口定义：

1. 获取统计概览
   接口 ID: 55676
   方法: GET /web/patrol/statistics/overview
   返回字段: totalRecords, pendingCount, completedCount, reviewingCount, rejectedCount

2. 获取最近活动
   接口 ID: 55704
   方法: GET /web/patrol/records/recent
   返回字段: id, areaLabel, problemDescription, createTime, status, ...

请确认是否开始对接这些接口？
```

#### 步骤 7：解析接口定义

```javascript
// 解析 JSON Schema 格式的返回数据
const resBodySchema = JSON.parse(interfaceData.res_body);

// resBodySchema 结构示例：
{
  "type": "object",
  "properties": {
    "code": {
      "type": "integer",
      "format": "int32",
      "description": "业务编号"
    },
    "data": {
      "type": "object",
      "properties": {
        "totalRecords": {
          "type": "integer",
          "format": "int64",
          "description": "总巡检数"
        }
      }
    }
  }
}
```

**关键字段说明：**
- `data.method` - 请求方法（GET/POST/PUT/DELETE）
- `data.path` - 接口路径（如 `/web/patrol/statistics/overview`）
- `data.req_query` - Query 参数数组
  ```javascript
  [{ name: "limit", desc: "数量限制", required: "0" }]
  ```
- `data.req_body_form` - Body 参数（POST 请求）
- `data.res_body` - 返回数据的 JSON Schema（**最重要！**）

---

### 1.2 故障排查清单

**如果遇到问题，按以下顺序检查：**

1. **未提供 Cookie**
   ```
   ❌ 直接放弃 → ✅ 请求用户提供 YApi Cookie
   ```

2. **无法从 URL 提取分类 ID**
   ```
   ❌ 开始猜测 → ✅ 告诉用户 "URL 格式不正确，请提供类似 .../cat_9895 格式的 URL"
   ```

3. **curl 调用失败**
   ```
   ❌ 忽略错误 → ✅ 报告错误（检查 Cookie 是否有效），停止对接
   ```

4. **返回数据解析失败**
   ```
   ❌ 使用默认值 → ✅ 检查 errcode，报告具体错误
   ```

---

### 1.3 完整的获取流程示例

```bash
# 步骤 1：用户提供信息
URL="http://192.168.1.128:3000/project/193/interface/api/cat_9895"
COOKIE="_yapi_token=xxx; _yapi_uid=xxx"

# 步骤 2：提取分类 ID
CATID="9895"

# 步骤 3：获取接口列表
curl -X GET \
  "http://192.168.1.128:3000/api/interface/list_cat?page=1&limit=100&catid=${CATID}" \
  -H "Cookie: ${COOKIE}" \
  -H "Content-Type: application/json" \
  -o /tmp/yapi_list.json

# 步骤 4：从列表中筛选需要的接口（通过 jq 或手动）
# 假设找到接口 ID：55676, 55704

# 步骤 5：逐个获取接口详情
curl -X GET \
  "http://192.168.1.128:3000/api/interface/get?id=55676" \
  -H "Cookie: ${COOKIE}" \
  -H "Content-Type: application/json" \
  -o /tmp/yapi_55676.json

curl -X GET \
  "http://192.168.1.128:3000/api/interface/get?id=55704" \
  -H "Cookie: ${COOKIE}" \
  -H "Content-Type: application/json" \
  -o /tmp/yapi_55704.json

# 步骤 6：解析 JSON Schema，定义类型和函数
# ... 开始编码 ...
```

---

### 1.4 禁止的错误做法

**❌ 错误示例 1：没有 Cookie 就放弃**
```
❌ 错误：Cookie 过期了，直接猜测接口结构
✅ 正确：请求用户提供新的 Cookie
```

**❌ 错误示例 2：不获取完整定义就开始编码**
```typescript
// ❌ 错误：只看了页面上显示的几个字段就开始写代码
interface ApiResponse {
  totalRecords: number;  // 可能遗漏了很多字段！
}
```

**❌ 错误示例 3：接口文档"看起来"不完整就自己补充**
```typescript
// ❌ 错误：YApi 返回的字段是 reviewingCount，但觉得应该是 inProgressCount
// 于是自己改了字段名
interface Statistics {
  inProgressCount: number;  // 错误！实际是 reviewingCount
}
```

**✅ 正确做法：**
```
1. 必须通过 curl 调用 YApi API 获取完整定义
2. 完全按照接口文档定义类型
3. 在对接报告中说明字段映射关系
4. 如有疑问，在报告中标注"需要与后端确认"
```

---

## 🔧 二、接口定义规范

### 2.1 文件结构与职责分离

**⚠️ 重要：类型定义与 API 函数必须分离！**

#### 类型定义文件位置
所有类型定义（interface、type）必须定义在：
```
/src/service/model/[模块名].ts
```

例如，巡台管理相关的类型定义在：
```
/src/service/model/patrol.ts
```

**类型定义文件结构：**
```typescript
/**
 * 巡台管理相关类型定义
 */

/**
 * 统计概览响应数据
 */
export interface PatrolStatisticsOverview {
    /** 总巡检数 */
    totalRecords?: number
    // ... 其他字段
}

/**
 * 巡台记录项
 */
export interface PatrolRecord {
    /** 记录ID */
    id: number
    // ... 其他字段
}

// ... 更多类型定义
```

#### API 函数定义位置
所有 API 函数定义在：
```
/src/service/app/[模块名].ts
```

例如，巡台管理相关的 API 函数定义在：
```
/src/service/app/patrol.ts
```

**API 函数文件结构：**
```typescript
/* eslint-disable */
// @ts-ignore
import request from '@/utils/request'
import { CustomRequestOptions } from '@/interceptors/request'
import type {
    PatrolStatisticsOverview,
    PatrolRecord,
    // ... 导入所需的类型
} from '@/service/model/patrol'

/**
 * 巡台管理相关接口
 */

/**
 * 获取统计概览
 */
export async function getPatrolStatisticsOverview({ options }: { options?: CustomRequestOptions } = {}) {
    return request<PatrolStatisticsOverview>('/web/patrol/statistics/overview', {
        method: 'GET',
        ...(options || {}),
    })
}

// ... 更多 API 函数
```

#### 在页面中使用
```typescript
// 导入 API 函数
import { getPatrolStatisticsOverview, getPatrolRecentActivity } from '@/service/app/patrol'
// 导入类型定义
import type { PatrolStatisticsOverview, PatrolRecord } from '@/service/model/patrol'
```

**为什么要分离？**
1. ✅ **职责单一**：类型定义和业务逻辑分离，更清晰
2. ✅ **复用性强**：类型可以在多个地方导入使用
3. ✅ **易于维护**：修改类型定义不影响 API 函数
4. ✅ **代码组织**：符合模块化开发规范

### 2.2 类型定义规范

**⚠️ 重要原则：全部数据以接口数据格式为准**

**核心规范：**
1. ✅ **完全按照接口返回的字段定义类型**，不要修改字段名
2. ✅ **Mock 数据格式必须与接口数据格式一致**，如果不一致则修改 mock 数据
3. ✅ **页面展示的字段多少以页面需求为准**，不以接口定义的字段多少为准
4. ❌ **禁止将接口数据转换为 mock 数据格式**
5. ❌ **禁止在页面中使用与接口不一致的字段名**

**字段使用原则：**
- **字段名称**：必须使用接口定义的字段名（如 `banquetCategoryName`）
- **字段数量**：根据页面实际需要使用，不需要使用接口返回的所有字段
- **类型定义**：在类型定义中包含接口返回的所有字段（标记为可选 `?:`），但页面可以只使用部分字段
- **对接报告**：在报告中说明哪些字段已使用、哪些字段未使用

**根据 YApi 返回的 JSON Schema 定义 TypeScript 类型：**

```typescript
/**
 * 接口描述
 */
export interface ResponseType {
  /** 字段描述 */
  fieldName: type
  /** 可选字段 */
  optionalField?: type
}
```

**类型映射规则：**
- `integer` (int32/int64) → `number`
- `string` → `string`
- `boolean` → `boolean`
- `array` → `Type[]`
- `object` → 自定义 `interface`
- `string` (format: date-time) → `string` (注释说明格式)

**示例 1：接口优先原则**

```typescript
// ✅ 正确：完全按照接口定义类型（包含所有接口字段）
// 接口返回：{ id, banquetCategoryCode, banquetCategoryName, banquetCategoryUrl,
//           banquetCategoryDesc, banquetCategorySort }
export interface BanquetCategory {
  /** 宴会类型ID */
  id?: number
  /** 宴会类型编码 */
  banquetCategoryCode?: string
  /** 宴会类型名称 */
  banquetCategoryName?: string
  /** 宴会类型图标 URL */
  banquetCategoryUrl?: string
  /** 宴会类型描述 */
  banquetCategoryDesc?: string
  /** 排序 */
  banquetCategorySort?: number
}

// ✅ 正确：Mock 数据格式与接口一致（可以只包含页面需要的字段）
export const mockScenes = [
  {
    id: 1,
    banquetCategoryName: '家庭宴',
    banquetCategoryUrl: '🏡',
    banquetCategoryDesc: '温馨团聚'
    // 注意：banquetCategoryCode 和 banquetCategorySort 页面不需要，可以不包含
  }
]

// ✅ 正确：页面模板只使用需要的字段
// <view>{{ scene.banquetCategoryName }}</view>
// <view>{{ scene.banquetCategoryUrl }}</view>
// <view>{{ scene.banquetCategoryDesc }}</view>
// 注意：不需要显示 banquetCategoryCode 和 banquetCategorySort

// ❌ 错误：Mock 数据使用不同的字段名
export const mockScenes = [
  {
    id: 1,
    name: '家庭宴',      // ❌ 应该是 banquetCategoryName
    icon: '🏡',          // ❌ 应该是 banquetCategoryUrl
    desc: '温馨团聚'     // ❌ 应该是 banquetCategoryDesc
  }
]

// ❌ 错误：在页面中转换数据格式
const scenesData = computed(() => {
  return apiData.value.map(item => ({
    name: item.banquetCategoryName,  // ❌ 不要转换字段名
    icon: item.banquetCategoryUrl,   // ❌ 不要转换字段名
    desc: item.banquetCategoryDesc   // ❌ 不要转换字段名
  }))
})

// ✅ 正确：直接使用接口数据，不做转换
const scenesData = computed(() => {
  if (isDevelopEnv() && apiData.value.length > 0) {
    return apiData.value  // 直接返回接口数据
  }
  return mockScenes  // Mock 数据格式已与接口一致
})
```

**示例 2：字段使用原则**

```typescript
// 场景：接口返回 10 个字段，但页面只需要显示 3 个字段

// ✅ 正确：类型定义包含所有接口字段
export interface Comment {
  /** 评论ID */
  commentId?: number
  /** 评论内容 */
  commentContent?: string
  /** 评论分数 */
  commentScore?: number
  /** 评论日期 */
  commentDate?: string
  /** 评论图片列表 */
  commentImageList?: string[]
  /** 用户名称 */
  personName?: string
  /** 用户头像 */
  personUrl?: string
  /** 订单ID（页面不需要） */
  orderId?: string
  /** 创建时间（页面不需要） */
  createTime?: string
  /** 更新时间（页面不需要） */
  updateTime?: string
}

// ✅ 正确：Mock 数据只包含页面需要的字段
export const mockReviews = [
  {
    commentId: 1,
    personName: '文先生',
    personUrl: '👤',
    commentDate: '2024-11-02',
    commentScore: 5,
    commentContent: '王师傅的手艺确实了得...',
    commentImageList: ['📷', '📷', '📷']
    // orderId, createTime, updateTime 页面不需要，不包含
  }
]

// ✅ 正确：页面模板只使用需要的字段
// <view>{{ review.personName }}</view>
// <view>{{ review.commentContent }}</view>
// <view>{{ review.commentScore }}</view>
// 不使用 orderId, createTime, updateTime

// ✅ 正确：在对接报告中说明字段使用情况
// 已使用：commentId, commentContent, commentScore, commentDate,
//        commentImageList, personName, personUrl
// 未使用：orderId, createTime, updateTime
// 优化建议：未使用的字段可以在后续版本中考虑是否需要显示
```

### 2.3 API 函数规范

**基本模板：**
```typescript
/**
 * 接口名称
 * @description 接口描述
 * @param {Object} params - 请求参数（可选）
 * @returns {Promise} - 返回数据说明
 */
export async function apiName({
  params,
  data,
  options,
}: {
  params?: QueryParams
  data?: BodyData
  options?: CustomRequestOptions
}) {
  return request<ResponseType>('/api/path', {
    method: 'GET',
    params,        // GET 请求的 query 参数
    data,          // POST/PUT 请求的 body 数据
    ...(options || {}),
  })
}
```

**命名规范：**
- 获取列表：`getXxxList`
- 获取详情：`getXxxDetail`
- 创建：`createXxx`
- 更新：`updateXxx`
- 删除：`deleteXxx`
- 提交：`submitXxx`

---

### 2.4 时间格式化规范（⚠️ 重要）

**⚠️ 核心原则：统一使用项目公共函数进行时间格式化**

#### 时间格式化函数

项目中提供了统一的时间格式化函数，位于 `/src/utils/index.ts`：

```typescript
/**
 * 格式化日期
 * @param indate 日期时间戳（字符串格式）
 * @param fmt 格式化模板
 * @returns 格式化后的日期字符串
 */
export function formatDate(indate: string, fmt: string): string
```

**函数说明：**
- **第一个参数 `indate`**：时间戳（字符串格式），例如 `String(Date.now())`
- **第二个参数 `fmt`**：格式化模板，支持以下占位符：
  - `yyyy` - 四位年份
  - `MM` - 两位月份（01-12）
  - `dd` - 两位日期（01-31）
  - `hh` - 两位小时（00-23）
  - `mm` - 两位分钟（00-59）
  - `ss` - 两位秒数（00-59）

#### 常用格式化模板

| 格式 | 模板 | 示例输出 |
|------|------|----------|
| 日期时间（完整） | `yyyy-MM-dd hh:mm:ss` | `2025-11-18 14:30:45` |
| 仅日期 | `yyyy-MM-dd` | `2025-11-18` |
| 仅时间 | `hh:mm:ss` | `14:30:45` |
| 年月 | `yyyy-MM` | `2025-11` |
| 中文格式 | `yyyy年MM月dd日` | `2025年11月18日` |

#### 使用示例

**✅ 正确示例 1：格式化当前时间为接口所需格式**
```typescript
import { formatDate } from '@/utils/index'

// 创建评论时，commentDate 字段需要 YYYY-MM-DD HH:mm:ss 格式
const requestData: CommentCreateRequest = {
  personName: '张三',
  commentScore: 5,
  commentContent: '很好的服务',
  commentImageList: [],
  personUrl: '👤',
  commentDate: formatDate(String(Date.now()), 'yyyy-MM-dd hh:mm:ss'), // ✅ 正确
}
```

**✅ 正确示例 2：格式化为仅日期格式**
```typescript
import { formatDate } from '@/utils/index'

// 订单日期字段需要 YYYY-MM-DD 格式
const orderData = {
  orderDate: formatDate(String(Date.now()), 'yyyy-MM-dd'), // ✅ 正确
  // ...其他字段
}
```

**❌ 错误示例 1：使用 ISO 8601 格式**
```typescript
// ❌ 错误：使用 toISOString() 会生成 "2025-11-18T02:35:23.734Z" 格式
const requestData = {
  commentDate: new Date().toISOString(), // ❌ 错误！后端无法正确解析
}
```

**❌ 错误示例 2：手动拼接字符串**
```typescript
// ❌ 错误：手动拼接容易出错，且不统一
const now = new Date()
const commentDate = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}` // ❌ 错误！
```

**❌ 错误示例 3：使用其他格式化函数**
```typescript
// ❌ 错误：不要使用 dayjs、moment 等第三方库
import dayjs from 'dayjs'
const commentDate = dayjs().format('YYYY-MM-DD HH:mm:ss') // ❌ 错误！应使用项目统一函数
```

#### 接口字段时间格式要求

根据后端接口定义，不同字段可能需要不同的时间格式：

| 字段类型 | 后端类型 | 前端格式化 | 示例 |
|---------|---------|-----------|------|
| 评论时间 `commentDate` | `LocalDateTime` | `yyyy-MM-dd hh:mm:ss` | `2025-11-18 14:30:45` |
| 订单日期 `orderDate` | `LocalDate` | `yyyy-MM-dd` | `2025-11-18` |
| 创建时间 `createTime` | `LocalDateTime` | `yyyy-MM-dd hh:mm:ss` | `2025-11-18 14:30:45` |
| 更新时间 `updateTime` | `LocalDateTime` | `yyyy-MM-dd hh:mm:ss` | `2025-11-18 14:30:45` |

**⚠️ 注意事项：**
1. ✅ **必须使用 `formatDate` 函数**，不要使用其他格式化方式
2. ✅ **第一个参数必须是字符串类型的时间戳**：`String(Date.now())`
3. ✅ **格式化模板要与后端接口要求一致**
4. ✅ **如果接口文档未明确说明格式，默认使用 `yyyy-MM-dd hh:mm:ss`**
5. ❌ **禁止使用 `new Date().toISOString()`**
6. ❌ **禁止手动拼接日期字符串**
7. ❌ **禁止使用第三方时间库（如 dayjs、moment）**

#### 展示时间的格式化规范（⚠️ 重要）

**⚠️ 核心原则：展示接口返回的时间数据时，需要判断数据格式**

当从接口获取时间数据并在页面上展示时，需要遵循以下规则：

1. **判断时间数据格式**：
   - 如果是**时间戳**（纯数字字符串，如 `"1732012800000"`），使用 `formatDate` 函数格式化后展示
   - 如果是**已格式化的日期字符串**（如 `"2024-11-19"` 或 `"2024-11-19 14:30:45"`），直接展示

2. **判断方法**：
   ```typescript
   // 判断是否为纯数字（时间戳）
   const isTimestamp = /^\d+$/.test(dateStr)
   ```

3. **格式化函数示例**：
   ```typescript
   /**
    * 格式化展示时间
    * @param dateStr 时间字符串（可能是时间戳或已格式化的日期）
    * @returns 格式化后的日期字符串
    */
   const formatDisplayDate = (dateStr: string | undefined): string => {
     if (!dateStr) return ''

     // 判断是否为纯数字（时间戳）
     const isTimestamp = /^\d+$/.test(dateStr)

     if (isTimestamp) {
       // 是时间戳，使用 formatDate 格式化
       return formatDate(dateStr, 'yyyy-MM-dd')
     } else {
       // 不是时间戳，直接返回
       return dateStr
     }
   }
   ```

4. **使用示例**：
   ```vue
   <template>
     <!-- 展示评论日期 -->
     <view class="review-date">{{ formatDisplayDate(review.commentDate) }}</view>
   </template>

   <script setup>
   import { formatDate } from '@/utils/index'

   const formatDisplayDate = (dateStr: string | undefined): string => {
     if (!dateStr) return ''
     const isTimestamp = /^\d+$/.test(dateStr)
     return isTimestamp ? formatDate(dateStr, 'yyyy-MM-dd') : dateStr
   }
   </script>
   ```

**为什么要这样做？**
- ✅ **兼容性**：后端可能返回时间戳或已格式化的日期字符串，前端需要兼容两种格式
- ✅ **统一性**：使用统一的格式化函数，确保展示格式一致
- ✅ **健壮性**：避免因数据格式不一致导致的显示错误

#### 完整示例：评论创建接口

```typescript
// src/pages/my/components/ReviewModal.vue
import { formatDate } from '@/utils/index'
import { createComment } from '@/service/app/evaluation'
import type { CommentCreateRequest } from '@/service/model/evaluation'

const submitReviewForm = async () => {
  // 构造请求数据
  const requestData: CommentCreateRequest = {
    personName: reviewForm.value.user,
    commentScore: reviewForm.value.rating,
    commentContent: reviewForm.value.content,
    commentImageList: [...reviewForm.value.images],
    personUrl: '👤',
    // ✅ 正确：使用 formatDate 格式化为 YYYY-MM-DD HH:mm:ss
    commentDate: formatDate(String(Date.now()), 'yyyy-MM-dd hh:mm:ss'),
  }

  const res = await createComment({ data: requestData })
  // ...处理响应
}
```

---

## 📝 三、接口对接流程

### 步骤 1：分析页面需求

1. 查看页面 UI 和功能
2. 确定需要对接哪些接口
3. 识别页面使用的数据字段
4. **列出需要对接的接口清单**

**示例：**
```
页面：新增巡台记录
需要的接口：
1. 获取巡视区域列表 - 用于区域下拉选择
2. 根据区域获取检查项目 - 用于检查项目多选
3. 创建巡台记录 - 用于提交表单
```

### 步骤 2：获取所有接口的完整定义（⚠️ 必须执行！）

**参考第一章的详细流程**，简要步骤如下：

1. 请求用户提供接口分类页面 URL 和 YApi Cookie
2. 从 URL 中提取分类 ID
3. 调用 YApi 列表 API 获取所有接口
4. 根据页面需求筛选接口
5. 逐个调用详情 API 获取完整定义
6. 向用户展示收集到的接口，请求确认
7. 验证接口定义完整性

### 步骤 3：定义类型与准备Mock数据

#### 3.1 定义类型

**⚠️ 在 `service/model/[模块].ts` 中定义类型：**
1. 根据接口返回的 JSON Schema 定义 TypeScript 类型
2. **包含接口返回的所有字段**（即使页面暂时不使用）
3. 确保字段名称、类型、是否可选都正确
4. 添加清晰的注释说明
5. **不要在 `service/app/[模块].ts` 中定义类型！**
6. **如果接口字段缺失或描述模糊，在注释中标注并在对接报告中说明**

#### 3.2 准备Mock数据（⚠️ 非常重要！必须执行！）

**⚠️ 这是接口对接流程中最容易被忽略但最重要的步骤之一！**

**⚠️ Mock数据必须按接口定义的数据格式和结构来创建或重写**

**核心原则：**
1. ✅ **Mock数据格式必须与接口数据格式完全一致**
2. ✅ **Mock数据使用接口字段名，不使用自定义字段名**
3. ✅ **Mock数据可以只包含页面需要的字段**（不需要包含所有接口字段）
4. ✅ **Mock数据要尽可能全面**，满足前端页面的展示和交互逻辑
5. ✅ **在开发环境下，优先使用接口数据，降级使用Mock数据**
6. ✅ **每个接口对应一个独立的 Mock 数据文件，文件名根据接口路径转换**

### 📁 Mock 数据文件命名规则

**⚠️ 核心原则：一个接口对应一个 Mock 数据文件**

**命名规则**：将接口路径转换为文件名
1. 移除开头的 `/`
2. 将所有 `/` 替换为 `-`
3. 添加 `.js` 后缀
4. 文件存放在 `/src/data/` 目录下

**转换公式**：
```
接口路径: /path/to/endpoint
         ↓ 移除开头的 /
文件名:   path/to/endpoint
         ↓ 将所有 / 替换为 -
文件名:   path-to-endpoint
         ↓ 添加 .js 后缀
最终:     /src/data/path-to-endpoint.js
```

**转换示例**：

| 接口路径 | 转换步骤 | Mock 数据文件路径 |
|---------|---------|------------------|
| `/open/combo/detail` | `open/combo/detail` → `open-combo-detail` | `/src/data/open-combo-detail.js` |
| `/open/combo/list` | `open/combo/list` → `open-combo-list` | `/src/data/open-combo-list.js` |
| `/order/create` | `order/create` → `order-create` | `/src/data/order-create.js` |
| `/order/detail` | `order/detail` → `order-detail` | `/src/data/order-detail.js` |
| `/open/home/banquetCategories` | `open/home/banquetCategories` → `open-home-banquetCategories` | `/src/data/open-home-banquetCategories.js` |
| `/user/info` | `user/info` → `user-info` | `/src/data/user-info.js` |
| `/web/patrol/statistics/overview` | `web/patrol/statistics/overview` → `web-patrol-statistics-overview` | `/src/data/web-patrol-statistics-overview.js` |

**⚠️ 注意事项**：
- ✅ **保持路径段的原始大小写**：如 `banquetCategories` 保持驼峰命名，不要改成 `banquet-categories`
- ✅ **完整转换所有路径段**：不要省略任何路径段
- ✅ **文件名与接口路径一一对应**：看到文件名就能知道对应的接口路径

**为什么要一个接口一个文件？**
- ✅ **职责清晰**：每个文件只负责一个接口的 Mock 数据
- ✅ **易于维护**：修改某个接口的 Mock 数据时，直接定位到对应文件
- ✅ **避免冲突**：多人协作时，不会因为修改同一个文件而产生冲突
- ✅ **按需加载**：只导入需要的 Mock 数据，减少内存占用
- ✅ **可追溯性**：文件名直接反映接口路径，便于查找和管理

**⚠️ 重要提醒：**
- **每次对接接口时，必须检查是否有Mock数据**
- **如果没有Mock数据，必须创建**
- **如果有Mock数据但格式不一致，必须重写**
- **Mock数据必须按接口路径转换为文件名，一个接口一个文件**
- **不要跳过这一步！这是规范要求！**

---

## 📝 Mock 数据创建步骤

### 情况1：如果没有Mock数据

```javascript
// 步骤1：确定接口路径，转换为 Mock 数据文件名
// 接口路径：/open/home/banquetCategories
// 转换规则：移除开头 /，将 / 替换为 -，添加 .js 后缀
// Mock 数据文件：/src/data/open-home-banquetCategories.js

// 步骤2：分析页面需求，确定需要哪些字段
// 页面需要显示：场景名称、场景图标、场景描述

// 步骤3：在 /src/data/open-home-banquetCategories.js 中创建Mock数据
/**
 * 宴会类型查询接口的 Mock 数据
 * 接口路径：/open/home/banquetCategories
 * 接口 ID: xxxxx
 */

// ✅ 正确：使用接口字段名，只包含页面需要的字段
export const banquetCategories = [
  {
    id: 1,
    banquetCategoryName: '家庭宴',      // ✅ 使用接口字段名
    banquetCategoryUrl: '🏡',           // ✅ 使用接口字段名
    banquetCategoryDesc: '温馨团聚'     // ✅ 使用接口字段名
    // banquetCategoryCode 和 banquetCategorySort 页面不需要，不包含
  },
  {
    id: 2,
    banquetCategoryName: '商会宴',
    banquetCategoryUrl: '🤝',
    banquetCategoryDesc: '商务隆重'
  },
  // ... 更多数据，尽可能全面，满足页面展示需求
]
```

### 情况2：如果有Mock数据但格式不一致（⚠️ 最常见的情况）

**⚠️ 这是最容易被忽略的问题！必须检查并修复！**

```javascript
// 文件：/src/data/open-home-banquetCategories.js

// 现有Mock数据（格式不一致）
// ❌ 错误：使用自定义字段名
export const mockScenes = [
  {
    id: 1,
    name: '家庭宴',      // ❌ 应该是 banquetCategoryName
    icon: '🏡',          // ❌ 应该是 banquetCategoryUrl
    desc: '温馨团聚'     // ❌ 应该是 banquetCategoryDesc
  }
]

// 步骤1：重写Mock数据，使其与接口格式一致
// ✅ 正确：修改字段名，使用接口字段名
export const banquetCategories = [
  {
    id: 1,
    banquetCategoryName: '家庭宴',      // ✅ 改为接口字段名
    banquetCategoryUrl: '🏡',           // ✅ 改为接口字段名
    banquetCategoryDesc: '温馨团聚'     // ✅ 改为接口字段名
  },
  {
    id: 2,
    banquetCategoryName: '商会宴',
    banquetCategoryUrl: '🤝',
    banquetCategoryDesc: '商务隆重'
  },
  // ... 更多数据
]

// 步骤2：修改页面模板中的字段引用
// ❌ 错误：使用旧字段名
// <view>{{ scene.name }}</view>
// <view>{{ scene.icon }}</view>

// ✅ 正确：使用接口字段名
// <view>{{ scene.banquetCategoryName }}</view>
// <view>{{ scene.banquetCategoryUrl }}</view>
```

**情况3：如果Mock数据是嵌套结构（⚠️ 特别注意）**

```javascript
// 示例：套餐详情Mock数据

// ❌ 错误：使用自定义嵌套结构
export const packages = [
  {
    id: 1,
    name: '宋式雅宴',
    dishes: [
      { category: '凉菜', items: ['蟹酿橙', '拌三丝'] }  // ❌ 错误的嵌套结构
    ],
    origin: {
      '东坡肉': '选用黑猪五花'  // ❌ 错误：对象格式
    },
    includes: ['主厨', '服务员']  // ❌ 错误：字符串数组
  }
]

// ✅ 正确：使用接口定义的嵌套结构
export const packages = [
  {
    comboId: 1,
    comboName: '宋式雅宴',
    comboItems: [  // ✅ 使用接口字段名
      {
        foodCategoryName: '凉菜',  // ✅ 使用接口字段名
        foodList: [  // ✅ 使用接口字段名
          { foodName: '蟹酿橙' },  // ✅ 使用接口字段名
          { foodName: '拌三丝' }
        ]
      }
    ],
    ingredients: [  // ✅ 使用接口字段名（数组格式）
      { ingredientName: '东坡肉', ingredientDesc: '选用黑猪五花' }
    ],
    serves: [  // ✅ 使用接口字段名（数组格式）
      { serveName: '主厨' },
      { serveName: '服务员' }
    ]
  }
]
```

**Mock数据要求：**
- ✅ **数据量充足**：至少3-5条数据，覆盖不同场景
- ✅ **数据真实**：使用符合业务场景的真实数据，不要用"测试1"、"测试2"
- ✅ **数据完整**：包含页面需要的所有字段
- ✅ **数据多样**：包含不同状态、不同类型的数据，测试各种UI展示
- ✅ **字段名一致**：完全使用接口字段名
- ✅ **文件命名正确**：根据接口路径转换为文件名（如 `/open/combo/detail` → `/src/data/open-combo-detail.js`）
- ✅ **一个接口一个文件**：不要将多个接口的 Mock 数据放在同一个文件中

**为什么要这样做？**
1. ✅ **无缝切换**：接口数据和Mock数据格式一致，降级时无需转换
2. ✅ **开发效率**：前端可以在接口未完成时使用Mock数据进行开发
3. ✅ **测试完整**：充足的Mock数据可以测试各种UI状态和交互逻辑
4. ✅ **代码简洁**：不需要在代码中做数据格式转换

---

**📋 Mock数据检查清单（⚠️ 每次对接接口时必须执行）**

在完成接口对接后，必须按以下清单检查Mock数据：

- [ ] **1. Mock数据是否存在？**
  - 如果不存在，必须创建
  - **每个接口对应一个独立的 Mock 数据文件**
  - **文件命名规则**：
    1. 移除接口路径开头的 `/`
    2. 将所有 `/` 替换为 `-`
    3. 保持路径段的原始大小写（如 `banquetCategories` 不要改成 `banquet-categories`）
    4. 添加 `.js` 后缀
  - **转换示例**：
    - `/open/combo/detail` → `open-combo-detail.js` → `/src/data/open-combo-detail.js`
    - `/order/create` → `order-create.js` → `/src/data/order-create.js`
    - `/open/home/banquetCategories` → `open-home-banquetCategories.js` → `/src/data/open-home-banquetCategories.js`

- [ ] **2. Mock数据字段名是否与接口一致？**
  - 检查所有字段名是否使用接口定义的字段名
  - 不能使用自定义字段名（如 `name` 应该是 `banquetCategoryName`）

- [ ] **3. Mock数据嵌套结构是否与接口一致？**
  - 检查数组、对象的嵌套结构是否与接口定义一致
  - 特别注意：对象 vs 数组的区别（如 `{ key: value }` vs `[{ name, desc }]`）

- [ ] **4. Mock数据量是否充足？**
  - 至少包含 3-5 条数据
  - 覆盖不同的业务场景
  - 数据要真实，符合业务逻辑

- [ ] **5. Mock数据是否包含页面需要的所有字段？**
  - 检查页面模板中使用的所有字段是否都在Mock数据中
  - 可以不包含页面不需要的字段

- [ ] **6. 页面代码是否使用接口字段名？**
  - 检查页面模板中的字段引用是否使用接口字段名
  - 如果Mock数据被重写，页面代码也需要相应修改

- [ ] **7. 是否使用封装的 isDevelopEnv 函数？**
  - 检查页面是否从 `@/utils/index` 导入 `isDevelopEnv`
  - 禁止在页面中重复定义 `isDevelopEnv` 函数
  - 所有开发环境判断都使用 `isDevelopEnv()`

- [ ] **8. 是否正确实现 Mock 数据降级逻辑？**
  - ✅ **开发环境下**：优先使用接口数据，接口数据为空或报错时降级使用 Mock 数据
  - ✅ **非开发环境下（体验版、正式版）**：**只能使用接口真实数据，禁止使用 Mock 数据**
  - ❌ **禁止在非开发环境下使用 Mock 数据作为降级方案**

**⚠️ 如果以上任何一项不符合，必须修复后才能认为接口对接完成！**

**类型定义示例：**
```typescript
// /src/service/model/patrol.ts

/**
 * 统计概览响应数据
 */
export interface PatrolStatisticsOverview {
    /** 总巡检数 */
    totalRecords?: number
    /** 待处理数量 */
    pendingCount?: number
    /** 已完成数量 */
    completedCount?: number
    /** 复查中数量 */
    reviewingCount?: number
    /** 已拒绝数量 */
    rejectedCount?: number
    // 注意：即使页面只显示 totalRecords 和 pendingCount，
    // 类型定义也要包含接口返回的所有字段

    // 以下字段接口未返回，但页面需要
    // TODO: 需要后端添加
    // imageUrl?: string  // 统计图表图片
}
```

**Mock数据示例：**
```typescript
// 假设接口路径为：/patrol/statistics/overview
// Mock 数据文件：/src/data/patrol-statistics-overview.js

/**
 * 巡检统计概览接口的 Mock 数据
 * 接口路径：/patrol/statistics/overview
 * 接口 ID: xxxxx
 */

// 统计概览Mock数据（格式与接口 PatrolStatisticsOverview 一致）
export const patrolStatisticsOverview = {
  totalRecords: 156,
  pendingCount: 23,
  completedCount: 98,
  reviewingCount: 15,
  rejectedCount: 20
  // 注意：Mock数据可以只包含页面需要的字段
  // 如果页面只显示 totalRecords 和 pendingCount，可以只包含这两个字段
}
```

**字段使用说明：**
- ✅ **类型定义**：包含接口返回的所有字段
- ✅ **页面使用**：根据页面需求只使用部分字段
- ✅ **Mock 数据**：可以只包含页面需要的字段
- ✅ **对接报告**：说明哪些字段已使用、哪些未使用、哪些字段缺失

### 步骤 4：创建 API 函数

**在 `service/app/patrol.ts` 中创建 API 函数：**
1. 导入所需的类型（从 `@/service/model/patrol` 导入）
2. 创建 API 函数，使用 `request` 工具
3. 设置正确的请求方法和路径
4. 定义参数类型和返回类型
5. 添加 JSDoc 注释

**示例：**
```typescript
// /src/service/app/patrol.ts

import type { PatrolStatisticsOverview } from '@/service/model/patrol'

/**
 * 获取统计概览
 */
export async function getPatrolStatisticsOverview({ options }: { options?: CustomRequestOptions } = {}) {
    return request<PatrolStatisticsOverview>('/web/patrol/statistics/overview', {
        method: 'GET',
        ...(options || {}),
    })
}
```

### 步骤 5：在页面中对接

1. **分别导入 API 函数和类型定义**
   ```typescript
   // 导入 API 函数（从 app 文件夹）
   import { getPatrolStatisticsOverview } from '@/service/app/patrol'
   // 导入类型定义（从 model 文件夹）
   import type { PatrolStatisticsOverview } from '@/service/model/patrol'
   ```

2. **创建响应式数据（使用接口数据类型）**
   ```typescript
   // ✅ 正确：使用接口数据类型定义响应式数据
   const statistics = ref<PatrolStatisticsOverview>({})

   // ❌ 错误：不要定义与接口不一致的本地数据格式
   // const localData = ref({ count: 0, status: '' })  // 字段名与接口不一致
   ```

3. **⚠️ 必须使用封装的 isDevelopEnv 函数（从 @/utils/index 导入）**
   ```typescript
   // ✅ 正确：从 @/utils/index 导入 isDevelopEnv
   import { isDevelopEnv } from '@/utils/index'

   // ❌ 错误：不要在页面中重复定义 isDevelopEnv
   // const isDevelopEnv = () => { ... }  // 禁止！
   ```

4. **创建数据加载函数（⚠️ 重要：只有开发环境能使用 mock 数据）**
   ```typescript
   // 导入 Mock 数据（根据接口路径转换的文件名导入）
   // 接口路径：/patrol/statistics/overview
   // Mock 文件：/src/data/patrol-statistics-overview.js
   import { patrolStatisticsOverview } from '@/data/patrol-statistics-overview.js'
   // 导入开发环境判断函数
   import { isDevelopEnv } from '@/utils/index'

   const loadStatistics = async () => {
     try {
       const res = await getPatrolStatisticsOverview()

       // ✅ 开发环境：优先使用接口数据，降级使用 Mock 数据
       if (isDevelopEnv()) {
         if (res.code === 0 && res.data && Object.keys(res.data).length > 0) {
           statistics.value = res.data
           console.log('统计数据加载成功（接口数据）:', statistics.value)
         } else {
           // 接口返回数据为空，使用 mock 数据
           statistics.value = patrolStatisticsOverview
           console.log('接口数据为空，使用 mock 数据:', statistics.value)
         }
       } else {
         // ✅ 非开发环境（体验版、正式版）：只使用接口真实数据，不使用 Mock 数据
         if (res.code === 0 && res.data) {
           statistics.value = res.data
         } else {
           // 接口返回失败或数据为空，不使用 Mock 数据
           console.error('接口数据为空或失败')
           statistics.value = {}
         }
       }
     } catch (error) {
       // ✅ 开发环境：接口报错时使用 mock 数据
       if (isDevelopEnv()) {
         statistics.value = patrolStatisticsOverview
         console.error('接口调用失败，使用 mock 数据:', error)
       } else {
         // ✅ 非开发环境：接口报错时不使用 Mock 数据，显示错误提示
         console.error('加载失败:', error)
         statistics.value = {}
         uni.showToast({
           title: '加载失败，请重试',
           icon: 'none'
         })
       }
     }
   }
   ```

   **⚠️ 核心原则：**
   - ✅ **开发环境（`isDevelopEnv() === true`）**：可以使用 Mock 数据作为降级方案
   - ❌ **非开发环境（体验版、正式版）**：**禁止使用 Mock 数据**，只能使用接口真实数据
   - ✅ **非开发环境下接口失败时**：显示错误提示，不使用 Mock 数据

**⚠️ 开发环境判断规范（必须遵守）：**
1. ✅ **必须使用封装的 `isDevelopEnv` 函数**（从 `@/utils/index` 导入）
2. ❌ **禁止在页面中重复定义 `isDevelopEnv` 函数**
3. ✅ **所有需要判断开发环境的地方都使用 `isDevelopEnv()`**
4. ✅ **`isDevelopEnv` 函数已在 `/src/utils/index.ts` 中定义并导出**

4. **使用计算属性实现数据源降级（推荐方式）**
   ```typescript
   import { mockStatistics } from '@/data/mockData'

   // 接口数据
   const apiStatistics = ref<PatrolStatisticsOverview>({})

   // 数据源（在开发环境下优先使用接口数据，若为空则使用 mock 数据）
   const statistics = computed(() => {
     if (isDevelopEnv() && Object.keys(apiStatistics.value).length > 0) {
       return apiStatistics.value
     }
     return mockStatistics
   })

   const loadStatistics = async () => {
     try {
       const res = await getPatrolStatisticsOverview()
       if (isDevelopEnv()) {
         if (res.code === 0 && res.data && Object.keys(res.data).length > 0) {
           apiStatistics.value = res.data
           console.log('统计数据加载成功（接口数据）:', apiStatistics.value)
         } else {
           console.log('接口数据为空，使用 mock 数据')
         }
       } else {
         if (res.code === 0 && res.data) {
           apiStatistics.value = res.data
         }
       }
     } catch (error) {
       if (isDevelopEnv()) {
         console.error('接口调用失败，使用 mock 数据:', error)
       }
     }
   }
   ```

5. 在合适的生命周期调用（`onMounted`, `onPullDownRefresh` 等）
6. 处理响应数据，更新页面状态
7. 添加错误处理和用户提示

### 步骤 6：验证和测试

1. 检查是否有 linter 错误
2. 确认字段映射正确
3. 确认响应码判断逻辑（`res.code === 0`）

---

## 📊 四、对接报告生成

### 4.1 报告文件规则

**⚠️ 重要：接口对接文档更新规范**

1. **如果页面目录下已经存在 `index.md` 文件**：
   - ✅ **在已有的 `index.md` 中更新补充内容**
   - ✅ **在合适的位置添加新的章节或更新现有章节**
   - ✅ **保留原有的对接记录，添加更新日期标记**
   - ❌ **不要创建新的接口对接报告文件**（如 `接口对接报告.md`）
   - ❌ **不要删除原有的 `index.md` 重新创建**

2. **如果页面目录下不存在 `index.md` 文件**：
   - ✅ **创建新的 `index.md` 文件**
   - ✅ **按照下面的报告模板编写**

**为什么要这样做？**
- ✅ **保持文档的连续性**：所有对接记录都在一个文件中，便于查看历史
- ✅ **避免文档碎片化**：不会产生多个对接报告文件
- ✅ **便于维护**：只需要维护一个文档文件
- ✅ **可追溯性**：通过更新日期标记可以追溯每次修改

**更新示例**：
```markdown
# 我的订单页面接口对接报告

**页面路径**: `src/pages-sub/order/index.vue`
**初次对接日期**: 2025-01-15
**最后更新日期**: 2025-01-17

---

## 一、已对接接口
...

## 二、最新更新（2025-01-17）

### 1. 状态筛选改为后端筛选
**更新原因**: 切换订单状态时，应该发起接口请求进行后端筛选，而不是前端筛选
...

---

## 三、对接改进（初次对接）
...
```

### 4.2 报告模板

每次对接完成后，在页面同级目录创建或更新 `index.md` 报告：

**⚠️ 重要：每个接口必须包含 YApi 访问地址！**

YApi 访问地址格式：`http://192.168.1.128:3000/project/339/interface/api/{接口ID}`

**作用**：
- ✅ 方便 AI 下次根据接口 ID 直接查询接口定义
- ✅ 方便开发者快速访问接口文档
- ✅ 确保接口信息的可追溯性

```markdown
# [页面名称]接口对接报告

**页面路径**: `src/pages-sub/xxx/index.vue`
**对接日期**: YYYY-MM-DD
**对接方式**: 使用 curl 调用 YApi API 获取完整接口定义

---

## 一、已对接接口

### 1. 接口名称
- **接口 ID**: xxxxx
- **接口路径**: `METHOD /api/path`
- **YApi 访问地址**: `http://192.168.1.128:3000/project/339/interface/api/xxxxx`
- **用途**: 接口用途说明
- **存在问题**: 问题描述（无问题写"无"）

### 2. 接口名称
- **接口 ID**: xxxxx
- **接口路径**: `METHOD /api/path`
- **YApi 访问地址**: `http://192.168.1.128:3000/project/339/interface/api/xxxxx`
- **用途**: 接口用途说明
- **存在问题**: 问题描述

---

## 二、字段使用情况与优化建议

### 接口名称
- **已使用**: field1, field2, field3
- **未使用**: field4, field5
- **优化建议**: 是否需要显示这些字段

---

## 三、接口字段缺失情况

### 接口名称（如有）
- **接口 ID**: xxxxx
- **接口**: `METHOD /api/path`
- **缺失字段**：
  - `fieldName1`：页面需要显示xxx，但接口未返回此字段
  - `fieldName2`：页面需要显示xxx，但接口未返回此字段
- **影响**：无法显示xxx功能
- **临时方案**：使用默认值/不显示
- **建议**：与后端沟通，在接口中添加缺失字段

---

## 四、接口定义模糊情况

### 接口名称（如有）
- **接口 ID**: xxxxx
- **接口**: `METHOD /api/path`
- **模糊字段**：
  - 接口返回了 `field1`、`field2`、`field3` 三个相似字段
  - 页面需要显示xxx，但不确定使用哪个字段
  - **当前使用**: `field1`（根据字段名推测）
- **建议**：与后端确认字段用途
```

### 4.2 报告要求

**✅ 必须包含的内容：**
1. 页面基本信息（路径、日期、对接方式）
2. 已对接的接口列表（接口 ID、路径、用途、存在的问题）
3. 字段使用情况（已使用、未使用的字段）
4. **接口字段缺失情况**（缺失哪些字段、影响、临时方案、建议）
5. **接口定义模糊情况**（哪些字段描述不清楚、当前使用方式、建议）
6. 优化建议（可选字段是否需要显示、功能改进等）

**❌ 不需要包含的内容：**
1. ❌ Query 参数详细列表（不要列出所有参数的说明）
2. ❌ 返回数据结构详细说明
3. ❌ 代码改动说明（Before/After 对比）
4. ❌ 代码示例和类型定义
5. ❌ 验证结果部分（类型定义验证、API 函数验证等）
6. ❌ 对接总结部分（对接状态、修正内容等）

**报告风格：**
- 简洁明了，不啰嗦
- 只列出关键信息
- 问题和建议分开列出
- 使用列表格式，不要大段文字

---

## ⚠️ 五、常见问题和注意事项

### 5.1 响应状态码

**本项目使用的成功状态码：**
- ✅ 统一使用：`res.code === 0`
- ❌ 不要使用：`res.code === 200`

### 5.2 字段类型不匹配

**YApi 接口返回：**
- ID 字段：可能是 `integer` 不是 `string`
- 时间字段：注意是 `date-time` 格式（ISO 8601）

### 5.3 字段名称不一致

**⚠️ 核心原则：全部数据以接口数据格式为准**

**前端假设 vs 实际返回：**
- 假设：`inProgressCount`
- 实际：`reviewingCount`
- **解决**：
  1. ✅ **优先以 YApi 接口文档为准**，使用 `reviewingCount`
  2. ✅ **修改 mock 数据字段名**，使其与接口一致
  3. ✅ **修改页面模板中的字段引用**，使用接口字段名
  4. ❌ **禁止将接口数据转换为 mock 数据格式**

**示例：**
```typescript
// ❌ 错误做法：将接口数据转换为 mock 格式
const data = computed(() => {
  return apiData.value.map(item => ({
    name: item.banquetCategoryName,  // ❌ 不要转换
    icon: item.banquetCategoryUrl    // ❌ 不要转换
  }))
})

// ✅ 正确做法 1：修改 mock 数据格式，使其与接口一致
// mockData.js
export const mockScenes = [
  {
    banquetCategoryName: '家庭宴',  // ✅ 使用接口字段名
    banquetCategoryUrl: '🏡'        // ✅ 使用接口字段名
  }
]

// ✅ 正确做法 2：直接使用接口数据，不做转换
const data = computed(() => {
  if (isDevelopEnv() && apiData.value.length > 0) {
    return apiData.value  // 直接返回
  }
  return mockScenes  // Mock 格式已与接口一致
})

// ✅ 正确做法 3：模板中使用接口字段名
// <view>{{ scene.banquetCategoryName }}</view>  ✅ 使用接口字段名
// <view>{{ scene.name }}</view>  ❌ 不要使用旧字段名
```

### 5.4 可选字段处理

所有可能为空的字段都应该标记为可选（`?:`），避免类型错误。

### 5.5 字段使用原则

**⚠️ 重要：页面展示的字段多少以页面需求为准，不以接口定义的字段多少为准**

**核心原则：**
1. ✅ **类型定义**：必须包含接口返回的所有字段（完整性）
2. ✅ **页面使用**：根据页面实际需求只使用部分字段（实用性）
3. ✅ **Mock 数据**：可以只包含页面需要的字段（简洁性）
4. ✅ **对接报告**：必须说明哪些字段已使用、哪些未使用（透明性）

**示例场景：**

```typescript
// 场景：接口返回 15 个字段，但页面只需要显示 5 个字段

// ✅ 正确：类型定义包含所有 15 个字段
export interface ProductDetail {
  id?: number
  productName?: string          // 页面使用 ✓
  productPrice?: number          // 页面使用 ✓
  productImage?: string          // 页面使用 ✓
  productDesc?: string           // 页面使用 ✓
  productStock?: number          // 页面使用 ✓
  productCode?: string           // 页面不使用
  productCategory?: string       // 页面不使用
  productBrand?: string          // 页面不使用
  productWeight?: number         // 页面不使用
  productSize?: string           // 页面不使用
  createTime?: string            // 页面不使用
  updateTime?: string            // 页面不使用
  creatorId?: number             // 页面不使用
  updaterId?: number             // 页面不使用
  isDeleted?: boolean            // 页面不使用
}

// ✅ 正确：Mock 数据只包含页面需要的 5 个字段
export const mockProducts = [
  {
    id: 1,
    productName: '商品名称',
    productPrice: 99.99,
    productImage: '🎁',
    productDesc: '商品描述',
    productStock: 100
    // 其他 10 个字段页面不需要，不包含
  }
]

// ✅ 正确：页面模板只使用需要的 5 个字段
// <view>{{ product.productName }}</view>
// <view>{{ product.productPrice }}</view>
// <view>{{ product.productImage }}</view>
// <view>{{ product.productDesc }}</view>
// <view>{{ product.productStock }}</view>

// ✅ 正确：在对接报告中说明
// 已使用字段（5个）：id, productName, productPrice, productImage, productDesc, productStock
// 未使用字段（10个）：productCode, productCategory, productBrand, productWeight,
//                    productSize, createTime, updateTime, creatorId, updaterId, isDeleted
// 优化建议：未使用的字段可以在后续版本中根据需求考虑是否显示
```

**为什么这样做？**
1. ✅ **类型完整性**：类型定义包含所有字段，确保类型安全
2. ✅ **页面简洁性**：页面只显示必要信息，不会信息过载
3. ✅ **扩展性**：未来需要显示更多字段时，类型定义已经包含，无需修改
4. ✅ **可维护性**：对接报告清楚说明字段使用情况，便于后续维护

**错误做法：**
```typescript
// ❌ 错误：类型定义只包含页面使用的字段
export interface ProductDetail {
  productName?: string
  productPrice?: number
  // 缺少其他 13 个接口返回的字段
}
// 问题：类型不完整，未来扩展时需要修改类型定义

// ❌ 错误：Mock 数据包含所有 15 个字段
export const mockProducts = [
  {
    id: 1,
    productName: '商品名称',
    productPrice: 99.99,
    productCode: 'P001',
    productCategory: '分类',
    // ... 包含所有字段
  }
]
// 问题：Mock 数据冗余，页面不需要的字段也包含了

// ❌ 错误：页面使用所有 15 个字段
// <view>{{ product.productCode }}</view>
// <view>{{ product.createTime }}</view>
// 问题：显示了页面不需要的信息，用户体验差
```

### 5.5 开发环境数据降级策略

**⚠️ 重要：只有开发环境能使用 Mock 数据**

**核心原则：**
- ✅ **开发环境（`isDevelopEnv() === true`）**：可以使用 Mock 数据作为降级方案
- ❌ **非开发环境（体验版、正式版）**：**禁止使用 Mock 数据**，只能使用接口真实数据

在开发环境下（通过 `isDevelopEnv()` 判断），应实现接口数据优先、Mock 数据降级的策略：

**实现原则：**
1. ✅ **开发环境 - 优先使用接口数据**：接口调用成功且返回数据不为空时使用接口数据
2. ✅ **开发环境 - 自动降级到 Mock 数据**：接口报错或返回数据为空时使用 Mock 数据
3. ❌ **非开发环境 - 禁止使用 Mock 数据**：无论接口成功或失败，都不使用 Mock 数据
4. ✅ **最小改动实现**：只在数据源赋值时判断，不修改业务逻辑
5. ✅ **Mock 数据格式与接口一致**：确保降级时无需数据转换

**推荐实现方式：使用计算属性**

```typescript
import { mockScenes } from '@/data/mockData'
// 导入开发环境判断函数
import { isDevelopEnv } from '@/utils/index'

// 接口数据
const apiScenes = ref<BanquetCategory[]>([])

// ✅ 数据源（只在开发环境下使用 Mock 数据降级）
const scenesData = computed(() => {
  // 开发环境：优先使用接口数据，若为空则使用 mock 数据
  if (isDevelopEnv() && apiScenes.value.length > 0) {
    return apiScenes.value  // 使用接口数据
  }
  // 开发环境且接口数据为空：使用 Mock 数据
  if (isDevelopEnv()) {
    return mockScenes  // 使用 Mock 数据（格式已与接口一致）
  }
  // 非开发环境：只使用接口数据，不使用 Mock 数据
  return apiScenes.value
})

// 加载接口数据
const loadScenes = async () => {
  try {
    const res = await getBanquetCategories()

    // ✅ 开发环境：优先使用接口数据，降级使用 Mock 数据
    if (isDevelopEnv()) {
      if (res.code === 0 && res.data && res.data.length > 0) {
        apiScenes.value = res.data
        console.log('场景数据加载成功（接口数据）:', apiScenes.value)
      } else {
        // 接口返回数据为空，计算属性会自动使用 mock 数据
        console.log('接口数据为空，使用 mock 数据')
      }
    } else {
      // ✅ 非开发环境：只使用接口数据，不使用 Mock 数据
      if (res.code === 0 && res.data) {
        apiScenes.value = res.data
      } else {
        // 接口返回失败或数据为空，不使用 Mock 数据
        console.error('接口数据为空或失败')
        apiScenes.value = []
      }
    }
  } catch (error) {
    // ✅ 开发环境：接口报错时使用 mock 数据
    if (isDevelopEnv()) {
      console.error('接口调用失败，使用 mock 数据:', error)
      // 计算属性会自动使用 mock 数据
    } else {
      // ✅ 非开发环境：接口报错时不使用 Mock 数据
      console.error('接口调用失败:', error)
      apiScenes.value = []
      uni.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      })
    }
  }
}
```

**关键要点：**
- ✅ 使用计算属性实现数据源切换，无需在模板中修改
- ✅ 接口数据存储在独立的 ref 变量中（如 `apiScenes`）
- ✅ 计算属性根据环境和数据状态自动选择数据源
- ✅ Mock 数据格式已与接口一致，无需转换
- ✅ **只在开发环境下启用 Mock 数据降级逻辑**
- ❌ **非开发环境下禁止使用 Mock 数据**

### 5.6 接口缺失处理

如果页面功能需要某个接口，但 YApi 中没有：
1. 在对接报告中明确说明缺失的接口
2. 描述接口的用途和影响
3. 建议与后端沟通添加

### 5.7 接口字段缺失或描述模糊的处理

**⚠️ 重要：这是对接过程中最容易被忽略的问题！**

#### 场景 1：接口定义缺少前端需要的字段

**如果接口定义中没有提供前端需要使用的字段：**

1. ✅ **在对接报告中明确说明缺失的字段**：
   ```markdown
   ## 三、接口字段缺失情况

   ### 获取商品列表
   - **接口 ID**: 12345
   - **接口**: `GET /api/products`
   - **缺失字段**：
     - `productImage`：页面需要显示商品图片，但接口未返回此字段
     - `productStock`：页面需要显示库存数量，但接口未返回此字段
   - **影响**：无法显示商品图片和库存信息
   - **临时方案**：使用默认占位图片，库存信息不显示
   - **建议**：与后端沟通，在接口中添加 `productImage` 和 `productStock` 字段
   ```

2. ✅ **在类型定义中标注缺失字段**：
   ```typescript
   export interface Product {
     id?: number
     productName?: string
     productPrice?: number

     // 以下字段接口未返回，但页面需要
     // TODO: 需要后端添加
     // productImage?: string  // 商品图片URL
     // productStock?: number  // 库存数量
   }
   ```

3. ✅ **在代码中添加临时处理**：
   ```typescript
   // 临时处理：使用默认图片
   const displayImage = product.productImage || '/static/default-product.png'

   // 临时处理：库存不存在时不显示
   <view v-if="product.productStock !== undefined">
     库存：{{ product.productStock }}
   </view>
   ```

#### 场景 2：接口定义描述模糊，不知道使用哪个字段

**如果接口返回多个相似字段，不确定使用哪个：**

1. ✅ **在对接报告中明确说明**：
   ```markdown
   ## 四、接口定义模糊情况

   ### 获取用户信息
   - **接口 ID**: 12345
   - **接口**: `GET /api/user/info`
   - **模糊字段**：
     - 接口返回了 `userName`、`userNickname`、`userRealName` 三个字段
     - 字段说明：
       - `userName`: 用户登录名
       - `userNickname`: 用户昵称（描述不清楚）
       - `userRealName`: 真实姓名（描述不清楚）
     - 页面需要显示用户名称，但不确定使用哪个字段
     - **当前使用**: `userName`（根据字段名推测）
   - **建议**：与后端确认字段用途，明确各字段的使用场景
   ```

2. ✅ **在代码中添加注释**：
   ```typescript
   // 注意：接口返回了 userName、userNickname、userRealName
   // 当前使用 userName，需要与后端确认是否正确
   const displayName = userData.value.userName
   ```

#### 场景 3：接口字段类型或枚举值不明确

**如果接口定义中字段类型描述不清楚：**

1. ✅ **在对接报告中说明**：
   ```markdown
   ## 四、接口定义模糊情况

   ### 获取订单列表
   - **接口 ID**: 12345
   - **接口**: `GET /api/orders`
   - **类型不明确**：
     - `orderStatus` 字段：接口定义为 `string`，但不清楚具体值
     - **当前假设**: 'pending' | 'completed' | 'cancelled'（根据页面UI推测）
   - **建议**：与后端确认 `orderStatus` 的所有可能值及其含义
   ```

2. ✅ **在类型定义中标注**：
   ```typescript
   export interface Order {
     orderId?: number
     // 注意：orderStatus 的具体值需要与后端确认
     // 当前假设：'pending' | 'completed' | 'cancelled'
     orderStatus?: string
   }
   ```

### 5.8 字段使用情况说明

**在对接报告中必须说明字段使用情况：**

```markdown
## 二、字段使用情况与优化建议

### 获取商品详情
- **已使用**：id, productName, productPrice, productImage, productDesc, productStock
- **未使用**：productCode, productCategory, productBrand, productWeight, productSize,
             createTime, updateTime, creatorId, updaterId, isDeleted
- **优化建议**：
  - productCategory 和 productBrand 可以考虑在商品详情页显示
  - 其他字段为后台管理字段，前端页面不需要显示
```

---

## 📚 六、参考示例

### 示例 1：完整的接口对接

**YApi API 返回：**
```json
{
  "data": {
    "method": "GET",
    "path": "/web/patrol/statistics/overview",
    "res_body": "{\"type\":\"object\",\"properties\":{\"totalRecords\":{\"type\":\"integer\"}}}"
  }
}
```

**步骤 1：在 `service/model/patrol.ts` 中定义类型：**
```typescript
/**
 * 统计概览响应数据
 */
export interface PatrolStatisticsOverview {
  /** 总巡检数 */
  totalRecords?: number
  /** 待处理数量 */
  pendingCount?: number
  /** 已完成数量 */
  completedCount?: number
}
```

**步骤 2：在 `service/app/patrol.ts` 中创建 API 函数：**
```typescript
import type { PatrolStatisticsOverview } from '@/service/model/patrol'

/**
 * 获取统计概览
 * @description 获取巡台管理的统计数据
 * @returns {Promise} - 返回统计概览数据
 */
export async function getPatrolStatisticsOverview({ 
  options 
}: { 
  options?: CustomRequestOptions 
} = {}) {
  return request<PatrolStatisticsOverview>('/web/patrol/statistics/overview', {
    method: 'GET',
    ...(options || {}),
  })
}
```

**步骤 3：在页面中使用：**
```typescript
// 导入 API 函数
import { getPatrolStatisticsOverview } from '@/service/app/patrol'
// 导入类型定义
import type { PatrolStatisticsOverview } from '@/service/model/patrol'

const loadStatistics = async () => {
  try {
    const res = await getPatrolStatisticsOverview()
    if (res.code === 0 && res.data) {
      state.statistics = res.data
    }
  } catch (error) {
    console.error('加载失败:', error)
  }
}
```

---

## 🎯 七、对接检查清单

**完成接口对接前，请确认：**

### 接口定义获取
- [ ] 已通过 YApi API 获取完整接口定义
- [ ] 已向用户展示收集到的接口并获得确认

### 类型定义
- [ ] ✅ **类型定义在 `service/model/[模块].ts` 中，不在 `service/app/[模块].ts` 中**
- [ ] ✅ **类型定义完全按照接口返回的字段定义，未修改字段名**
- [ ] ✅ **类型定义包含接口返回的所有字段（即使页面暂时不使用）**
- [ ] 类型定义准确（字段名、类型、可选性）
- [ ] 添加了清晰的字段注释

### API 函数
- [ ] API 函数在 `service/app/[模块].ts` 中
- [ ] API 函数已从 `service/model/[模块].ts` 导入所需类型
- [ ] API 函数命名规范
- [ ] 函数参数和返回类型正确
- [ ] 添加了完整的 JSDoc 注释

### Mock 数据
- [ ] ✅ **如果没有Mock数据，已按接口定义创建Mock数据**
- [ ] ✅ **如果有Mock数据但格式不一致，已重写Mock数据使其与接口一致**
- [ ] ✅ **Mock 数据格式与接口数据格式完全一致**
- [ ] ✅ **Mock 数据使用接口字段名，未使用自定义字段名**
- [ ] ✅ **Mock 数据可以只包含页面需要的字段，不需要包含所有接口字段**
- [ ] ✅ **Mock 数据量充足（至少3-5条），覆盖不同场景**
- [ ] ✅ **Mock 数据真实，符合业务场景**
- [ ] ✅ **Mock 数据文件命名正确**（严格按照接口路径转换规则）
  - 移除接口路径开头的 `/`
  - 将所有 `/` 替换为 `-`
  - 保持路径段的原始大小写
  - 添加 `.js` 后缀
  - 示例：`/open/combo/detail` → `open-combo-detail.js` → `/src/data/open-combo-detail.js`
  - 示例：`/order/create` → `order-create.js` → `/src/data/order-create.js`
  - 示例：`/open/home/banquetCategories` → `open-home-banquetCategories.js` → `/src/data/open-home-banquetCategories.js`
- [ ] ✅ **一个接口对应一个 Mock 数据文件**（不要将多个接口的 Mock 数据放在同一个文件中）

### 页面对接
- [ ] 页面中正确导入 API 函数（从 `@/service/app/[模块]`）
- [ ] 页面中正确导入类型定义（从 `@/service/model/[模块]`）
- [ ] ✅ **页面模板中使用接口字段名，未使用自定义字段名**
- [ ] ✅ **页面只使用需要的字段，不需要使用接口返回的所有字段**
- [ ] ✅ **未在页面中将接口数据转换为 mock 数据格式**
- [ ] 添加了错误处理

### 开发环境降级（如适用）
- [ ] ✅ **实现了开发环境判断（使用 `isDevelopEnv()` 函数）**
- [ ] ✅ **开发环境：优先使用接口数据，接口报错或数据为空时降级到 Mock 数据**
- [ ] ✅ **非开发环境（体验版、正式版）：只使用接口真实数据，禁止使用 Mock 数据**
- [ ] ✅ **使用计算属性实现数据源切换，最小改动**
- [ ] 添加了开发环境日志输出

### 代码质量
- [ ] 无 linter 错误
- [ ] 无 TypeScript 类型错误

### 对接报告
- [ ] 生成了对接报告（`index.md`）
- [ ] ✅ **报告中每个接口都包含了 YApi 访问地址（格式：`http://192.168.1.128:3000/project/339/interface/api/{接口ID}`）**
- [ ] ✅ **报告中明确说明了哪些字段已使用、哪些字段未使用**
- [ ] ✅ **报告中说明了接口字段缺失情况（缺失哪些字段、影响、临时方案、建议）**
- [ ] ✅ **报告中说明了接口定义模糊情况（哪些字段描述不清楚、当前使用方式、建议）**
- [ ] 报告中说明了接口缺失情况（如有）
- [ ] 报告中说明了数据降级策略（如适用）
- [ ] 报告中说明了未使用字段的优化建议（如适用）

---

## 🔥 八、核心原则（必读）

### 原则 1：永远不要猜测

```
❌ "我觉得这个接口应该返回 xxx 字段"
❌ "接口文档看起来不完整，我自己补充一下"
❌ "连接失败了，用硬编码的数据结构先写着"

✅ "我必须先通过 YApi API 获取完整的接口定义"
✅ "如果无法获取，我要请求用户提供接口 ID 或打开浏览器"
✅ "我要完全按照接口文档定义类型，有疑问在报告中说明"
```

### 原则 1.5：全部数据以接口数据格式为准

**⚠️ 这是最重要的原则之一！**

```
❌ "接口字段名太长了，我改成简短的字段名"
❌ "Mock 数据已经定义好了，我把接口数据转换成 Mock 格式"
❌ "页面模板已经写好了，我在计算属性里转换一下数据格式"

✅ "完全按照接口返回的字段定义类型，不修改字段名"
✅ "类型定义包含接口返回的所有字段，即使页面暂时不使用"
✅ "Mock 数据格式不一致？修改 Mock 数据，使其与接口一致"
✅ "Mock 数据可以只包含页面需要的字段，不需要包含所有接口字段"
✅ "页面模板使用旧字段名？修改模板，使用接口字段名"
✅ "页面只使用需要的字段，不需要使用接口返回的所有字段"
✅ "直接使用接口数据，不做任何格式转换"
```

**正确的工作流程：**
```
1. 获取接口定义 → 发现接口返回 10 个字段，包括 banquetCategoryName
   ↓
2. 在 service/model 中定义类型，包含所有 10 个字段
   ↓
3. 分析页面需求 → 页面只需要显示 3 个字段（banquetCategoryName, banquetCategoryUrl, banquetCategoryDesc）
   ↓
4. 检查 Mock 数据
   ↓
   情况A：没有Mock数据
   → ✅ 根据接口路径创建 Mock 数据文件（如 /open/home/banquetCategories → /src/data/open-home-banquetCategories.js）
   → ✅ 使用接口字段名（banquetCategoryName, banquetCategoryUrl, banquetCategoryDesc）
   → ✅ 只包含页面需要的 3 个字段
   → ✅ 创建至少3-5条真实数据

   情况B：有Mock数据但格式不一致（使用 name, icon, desc）
   → ✅ 修改 Mock 数据，将字段名改为接口字段名
   → ✅ Mock 数据只包含页面需要的 3 个字段即可
   ↓
5. 检查页面模板 → 发现使用的是 scene.name, scene.icon, scene.desc
   ↓
6. ✅ 修改模板，改为 scene.banquetCategoryName, scene.banquetCategoryUrl, scene.banquetCategoryDesc
   ✅ 页面只使用需要的 3 个字段，不使用其他 7 个字段
   ↓
7. 在计算属性中直接返回数据，不做转换
   ↓
8. 在对接报告中说明：
   - 已使用：banquetCategoryName, banquetCategoryUrl, banquetCategoryDesc
   - 未使用：其他 7 个字段
   - Mock数据：已按接口格式创建/重写
```

**错误的工作流程：**
```
❌ 1. 获取接口定义 → 发现接口返回 10 个字段
   ↓
❌ 2. 在 service/model 中只定义页面使用的 3 个字段
   // ❌ 错误：类型定义不完整
   ↓
❌ 3. 在计算属性中转换数据格式
   const data = computed(() => {
     return apiData.value.map(item => ({
       name: item.banquetCategoryName  // ❌ 不要这样做！
     }))
   })
   ↓
❌ 4. Mock 数据和模板保持不变
   ↓
❌ 5. 对接报告中没有说明字段使用情况
```

### 原则 2：获取接口定义是第一步

**正确的工作流程：**
```
1. 分析页面需求 → 列出需要的接口
2. ⚠️ 从用户提供的 URL 中提取分类 ID (catid)
3. ⚠️ 调用 list_cat API 获取该分类下的所有接口列表
4. ⚠️ 根据页面需求筛选需要的接口（通过接口名称或路径匹配）
5. ⚠️ 逐个调用 /api/interface/get 获取每个接口的完整定义 ← 必须！
6. 展示收集到的接口，请求用户确认
7. 验证接口定义完整性
8. 定义 TypeScript 类型（完全按照接口字段定义）
9. ⚠️ 准备 Mock 数据 ← 重要！
   - 如果没有Mock数据：按接口定义创建Mock数据
   - 如果有Mock数据但格式不一致：重写Mock数据使其与接口一致
   - Mock数据使用接口字段名
   - Mock数据只包含页面需要的字段
   - Mock数据量充足（至少3-5条），真实且符合业务场景
10. 创建 API 函数
11. 在页面中对接（使用接口字段名）
12. 实现开发环境降级策略（如需要）
13. 生成对接报告
```

**错误的工作流程：**
```
❌ 1. 分析页面需求
❌ 2. 直接开始写代码 ← 跳过了获取接口定义！
❌ 3. 根据页面 UI 猜测字段
❌ 4. 遇到字段不匹配再去查文档
❌ 5. 在计算属性中转换数据格式 ← 不要这样做！
```

### 原则 3：遇到问题不要绕过

**遇到这些情况时，必须停下来请求帮助：**

1. **未提供 Cookie**
   ```
   ❌ 不要：直接放弃，开始猜测
   ✅ 要做：告诉用户 "请提供 YApi Cookie（_yapi_token 和 _yapi_uid）"
   ```

2. **无法从 URL 中提取分类 ID**
   ```
   ❌ 不要：随便猜一个 ID
   ✅ 要做：告诉用户 "URL 格式不正确，请提供类似 .../cat_9895 格式的 URL"
   ```

3. **调用 list_cat API 失败**
   ```
   ❌ 不要：忽略错误，开始猜测接口
   ✅ 要做：报告具体错误（如：Cookie 过期、网络错误），停止对接
   ```

4. **无法在接口列表中找到匹配的接口**
   ```
   ❌ 不要：根据接口名称猜测结构，自己编造接口
   ✅ 要做：展示未匹配的接口，询问用户："在列表中未找到 xxx 接口，请确认接口名称或提供准确的关键词"
   ```

5. **调用接口详情 API 失败**
   ```
   ❌ 不要：忽略错误继续
   ✅ 要做：报告具体错误（如：interfaceId、curl 失败等），停止对接
   ```

6. **接口文档"看起来"不完整**
   ```
   ❌ 不要：自己补充字段
   ✅ 要做：在对接报告中标注"需要与后端确认"
   ```

### 原则 4：对接报告必须准确

**报告中必须包含：**
- ✅ 实际对接的接口 ID
- ✅ 实际使用的字段（不要列出所有字段）
- ✅ 未使用的字段（说明为什么）
- ✅ **接口字段缺失情况**（缺失哪些字段、影响、临时方案、建议）
- ✅ **接口定义模糊情况**（哪些字段描述不清楚、当前使用方式、建议）
- ✅ 页面需要但接口缺失的功能

**报告中不要包含：**
- ❌ 猜测的字段结构
- ❌ 冗长的代码示例
- ❌ 重复的信息

### 原则 5：类型定义必须准确且位置正确

**❌ 错误示例 1：类型定义在错误的位置**
```typescript
// ❌ 错误：在 service/app/patrol.ts 中定义类型
// service/app/patrol.ts
export interface PatrolStatisticsOverview {
  totalRecords?: number
}

export async function getPatrolStatisticsOverview() {
  return request<PatrolStatisticsOverview>('/web/patrol/statistics/overview', {
    method: 'GET',
  })
}
```

**✅ 正确示例 1：类型定义和 API 函数分离**
```typescript
// ✅ 正确：在 service/model/patrol.ts 中定义类型
// service/model/patrol.ts
export interface PatrolStatisticsOverview {
  /** 总巡检数 */
  totalRecords?: number
  /** 待处理数量 */
  pendingCount?: number
  /** 已完成数量 */
  completedCount?: number
}

// ✅ 正确：在 service/app/patrol.ts 中定义 API 函数
// service/app/patrol.ts
import type { PatrolStatisticsOverview } from '@/service/model/patrol'

export async function getPatrolStatisticsOverview({ options }: { options?: CustomRequestOptions } = {}) {
  return request<PatrolStatisticsOverview>('/web/patrol/statistics/overview', {
    method: 'GET',
    ...(options || {}),
  })
}
```

**❌ 错误示例 2：自己猜测的类型**
```typescript
// ❌ 错误：自己猜测的类型
interface ApiResponse {
  data: any;  // 太模糊！
}

// ❌ 错误：字段名自己改了
interface Statistics {
  inProgressCount: number;  // 实际是 reviewingCount！
}
```

**✅ 正确示例 2：完全按照 YApi API 返回的 JSON Schema 定义**
```typescript
// ✅ 正确：完全按照 YApi API 返回的 JSON Schema 定义
// service/model/patrol.ts
export interface PatrolStatisticsOverview {
  /** 总巡检数 */
  totalRecords?: number
  /** 待处理数量 */
  pendingCount?: number
  /** 已完成数量 */
  completedCount?: number
  /** 复查中数量 */
  reviewingCount?: number  // ← 字段名来自接口文档，不是猜的
  /** 已拒绝数量 */
  rejectedCount?: number
}
```

### 最后的提醒

**如果你不确定怎么做，记住这个标准流程：**

```
1. 请求用户提供信息
   - 接口分类页面 URL (如 .../cat_9895)
   - YApi Cookie (_yapi_token 和 _yapi_uid)
   ↓
2. 提取分类 ID (9895)
   ↓
3. 使用 curl 调用 list_cat API 获取接口列表
   ↓
4. 根据页面需求筛选接口（通过名称或路径匹配）
   ↓
5. 使用 curl 逐个调用 interface/get 获取完整定义
   ↓
6. 展示收集到的接口，请求用户确认
   ↓
7. 用户确认后，开始对接
   ↓
8. 在 service/model/[模块].ts 中定义类型（⚠️ 重要！）
   ↓
9. 在 service/app/[模块].ts 中创建 API 函数
   - 导入类型：import type { ... } from '@/service/model/[模块]'
   - 定义函数
   ↓
10. 在页面中使用
   - 导入 API：import { ... } from '@/service/app/[模块]'
   - 导入类型：import type { ... } from '@/service/model/[模块]'
```

> **核心原则**：用户提供 Cookie → 提取 catid → curl 调用 list_cat → 筛选匹配 → curl 调用 interface/get → 再开始编码

**关键 API：**
- 列表：`http://192.168.1.128:3000/api/interface/list_cat?page=1&limit=100&catid={catid}`
- 详情：`http://192.168.1.128:3000/api/interface/get?id={interfaceId}`

**必须使用 Cookie 进行身份认证！**

**绝对不要做的事：**
1. ❌ 没有 Cookie 就开始猜测
2. ❌ 遇到困难就绕过去
3. ❌ 凭感觉猜测接口结构
4. ❌ 只看了页面 UI 就开始写代码
5. ❌ 在对接报告中说"无法访问 YApi API"但实际上没有尝试调用 curl
6. ❌ 跳过"展示接口并请求用户确认"这一步，直接开始对接
7. ❌ 从 URL 提取不出 catid 就放弃，要告诉用户 URL 格式不正确
8. ❌ **在 `service/app/[模块].ts` 中定义 interface 或 type**
9. ❌ **在页面中从 `@/service/app/[模块]` 导入类型定义**
10. ❌ **将接口数据转换为 mock 数据格式（在计算属性或函数中使用 `.map()` 转换字段名）**
11. ❌ **修改接口返回的字段名（如将 `banquetCategoryName` 改为 `name`）**
12. ❌ **在页面模板中使用与接口不一致的字段名**
13. ❌ **Mock 数据格式与接口不一致时，不修改 Mock 数据而是转换接口数据**
14. ❌ **没有Mock数据时，不创建Mock数据就开始对接**
15. ❌ **有Mock数据但格式不一致时，不重写Mock数据就开始对接**
16. ❌ **Mock数据使用自定义字段名（如 name, icon），而不使用接口字段名**
17. ❌ **Mock数据量不足（少于3条）或使用"测试1"、"测试2"等不真实的数据**
18. ❌ **Mock数据文件命名不符合规范**（如 `/open/combo/detail` 接口的 Mock 数据文件命名为 `open-combo.js` 而不是 `open-combo-detail.js`）
19. ❌ **将多个接口的 Mock 数据放在同一个文件中**（如将 `/open/combo/detail` 和 `/open/combo/list` 的 Mock 数据都放在 `open-combo.js` 中）
20. ❌ **Mock数据文件命名时改变了路径段的大小写**（如 `/open/home/banquetCategories` 改成 `open-home-banquet-categories.js` 而不是 `open-home-banquetCategories.js`）
21. ❌ **类型定义只包含页面使用的字段，而不包含接口返回的所有字段**
22. ❌ **强制页面使用接口返回的所有字段（页面只需要使用必要的字段）**
23. ❌ **对接报告中不说明字段使用情况（必须说明哪些字段已使用、哪些未使用）**
24. ❌ **对接报告中不说明Mock数据的创建/重写情况**
25. ❌ **接口字段缺失时不在对接报告中说明（必须说明缺失哪些字段、影响、临时方案、建议）**
26. ❌ **接口定义模糊时不在对接报告中说明（必须说明哪些字段描述不清楚、当前使用方式、建议）**
27. ❌ **页面目录下已有 `index.md` 时，创建新的接口对接报告文件**（如 `接口对接报告.md`）
28. ❌ **页面目录下已有 `index.md` 时，删除原有文件重新创建**
29. ❌ **不在已有的 `index.md` 中添加更新日期标记**


