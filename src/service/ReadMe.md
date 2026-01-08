# @service 接口定义开发指南

## 目录结构

```
service/
├── app/                  # 主应用接口目录
│   ├── user.ts           # 用户相关接口
│   ├── user.vuequery.ts  # 用户相关接口的Vue Query封装
│   ├── pet.ts            # 宠物相关接口
│   ├── pet.vuequery.ts   # 宠物相关接口的Vue Query封装
│   ├── store.ts          # 商店相关接口
│   ├── store.vuequery.ts # 商店相关接口的Vue Query封装
│   ├── types.ts          # 类型定义
│   ├── displayEnumLabel.ts # 枚举标签显示工具
│   └── index.ts          # 导出所有接口
├── index/                # 其他模块接口目录
│   └── foo.ts            # 示例接口
└── ReadMe.md             # 本文档
```

## 接口定义规范

### 1. 基本接口定义 (\*.ts)

接口定义文件应该遵循以下格式：

```typescript
/* eslint-disable */
// @ts-ignore
import request from '@/utils/request'
import { CustomRequestOptions } from '@/interceptors/request'

import * as API from './types'

/** 接口描述 HTTP方法 /接口路径 */
export async function 接口函数名({
  params, // URL参数
  body, // 请求体
  options, // 自定义请求选项
}: {
  params: API.参数类型
  body: API.请求体类型
  options?: CustomRequestOptions
}) {
  const { paramName: param0, ...queryParams } = params // 处理路径参数

  return request<API.返回类型>(`/接口路径/${param0}`, {
    method: 'HTTP方法',
    headers: {
      'Content-Type': 'application/json',
    },
    params: { ...queryParams }, // URL查询参数
    data: body, // 请求体
    ...(options || {}),
  })
}
```

#### 注意事项：

1. 每个接口函数必须有JSDoc注释说明接口用途、HTTP方法和路径
2. 参数根据接口需要选择性包含：params(URL参数)、body(请求体)、options(请求选项)
3. 返回值类型通过泛型指定
4. 路径参数需要从params中提取并拼接到URL中

### 2. Vue Query 封装 (\*.vuequery.ts)

对于需要与Vue Query集成的接口，创建一个对应的vuequery文件：

```typescript
/* eslint-disable */
// @ts-ignore
import { queryOptions, useMutation } from '@tanstack/vue-query'
import type { DefaultError } from '@tanstack/vue-query'
import request from '@/utils/request'
import { CustomRequestOptions } from '@/interceptors/request'

import * as apis from './对应接口文件'
import * as API from './types'

// GET请求使用queryOptions
/** 接口描述 GET /路径 */
export function 接口名QueryOptions(options: {
  params: API.参数类型
  options?: CustomRequestOptions
}) {
  return queryOptions({
    queryFn: async ({ queryKey }) => {
      return apis.接口函数名(queryKey[1] as typeof options)
    },
    queryKey: ['接口标识', options],
  })
}

// POST/PUT/DELETE等修改操作使用useMutation
/** 接口描述 POST/PUT/DELETE /路径 */
export function use接口名Mutation(options?: {
  onSuccess?: (value?: unknown) => void
  onError?: (error?: DefaultError) => void
}) {
  const { onSuccess, onError } = options || {}

  const response = useMutation({
    mutationFn: apis.接口函数名,
    onSuccess(data: unknown) {
      onSuccess?.(data)
    },
    onError(error) {
      onError?.(error)
    },
  })

  return response
}
```

#### 区分规则：

1. GET请求使用`queryOptions`包装，函数名为`接口名QueryOptions`
2. POST/PUT/DELETE等修改操作使用`useMutation`包装，函数名为`use接口名Mutation`

### 3. _.ts 与 _.vuequery.ts 的区别与选择

基础接口(_.ts)和Vue Query封装(_.vuequery.ts)具有不同的使用场景和优势。理解它们的区别对于选择合适的方式非常重要。

#### 基本区别

| 特性       | \*.ts (基础接口)           | \*.vuequery.ts (Vue Query封装) |
| ---------- | -------------------------- | ------------------------------ |
| 功能定位   | 提供基础的API请求函数      | 提供响应式数据管理的高级封装   |
| 框架依赖   | 不依赖特定框架             | 依赖Vue Query框架              |
| 使用复杂度 | 简单直接                   | 需要了解Vue Query概念          |
| 状态管理   | 需手动管理加载、错误等状态 | 自动管理各种状态               |
| 缓存机制   | 无内置缓存                 | 内置数据缓存机制               |

#### 适用场景

**基础接口 (\*.ts) 适用于**：

- 非Vue组件环境（如工具函数、服务等）
- 简单的一次性请求场景
- 需要完全自定义请求流程的场景
- 不需要响应式数据或缓存的场景

**Vue Query封装 (\*.vuequery.ts) 适用于**：

- Vue组件内使用
- 需要处理加载状态、缓存、重试等复杂场景
- 数据依赖关系复杂的场景
- 需要优化请求性能的场景

#### 技术优势对比

1. **状态管理**：

   - \*.ts: 需要手动管理加载状态、错误状态
   - \*.vuequery.ts: 自动管理状态，提供 isLoading, error 等响应式状态

2. **缓存机制**：

   - \*.ts: 无缓存，每次调用都会发起新请求
   - \*.vuequery.ts: 内置智能缓存系统，避免重复请求

3. **数据依赖**：

   - \*.ts: 依赖更新需要手动处理
   - \*.vuequery.ts: 可通过 invalidateQueries 自动处理关联数据更新

4. **请求优化**：
   - \*.ts: 需要手动防止重复请求
   - \*.vuequery.ts: 自动合并短时间内的相同请求、支持后台重新获取等高级特性

#### 选择建议

- 在Vue组件中处理复杂数据流时，优先使用 \*.vuequery.ts
- 在非组件环境或简单场景下，使用 \*.ts 更加直接高效
- 同一项目中可以混合使用两种方式，根据具体场景选择最合适的方法

### 4. 类型定义 (types.ts)

所有接口相关的类型定义应集中在types.ts文件中：

```typescript
/* eslint-disable */
// @ts-ignore

// 请求参数类型，命名规则：接口函数名+Params
export type 接口函数名Params = {
  /** 参数说明 */
  参数名: 参数类型
}

// 请求/响应数据模型
export type 模型名称 = {
  属性?: 类型
  必选属性: 类型
  /** 属性说明 */
  说明属性?: 类型
}

// 枚举定义
export enum 枚举名称 {
  枚举项 = '枚举值',
}

// 枚举类型
export type I枚举名称 = keyof typeof 枚举名称
```

#### 注意事项：

1. 给字段添加JSDoc注释说明用途
2. 使用问号标记可选字段
3. 为每个接口函数的URL参数创建独立的参数类型
4. 枚举类型同时定义enum和对应的类型

### 5. 简化的接口定义方式

对于简单接口，也可以采用index/foo.ts中的方式：

```typescript
import { http } from '@/utils/http'

export interface I数据类型 {
  属性: 类型
}

/** GET请求 */
export const get接口名API = (参数: 类型) => {
  return http.get<返回类型>('/路径', { 参数 })
}

/** POST请求 */
export const post接口名API = (参数: 类型) => {
  return http.post<返回类型>('/路径', { 请求体 }, { 查询参数 })
}
```

### 6. 导出接口

在每个目录下创建index.ts文件，统一导出所有接口：

```typescript
/* eslint-disable */
// @ts-ignore
export * from './types'
export * from './file1'
export * from './file1.vuequery'
export * from './file2'
export * from './file2.vuequery'
```

## 最佳实践

1. **接口分组**：按业务模块或功能将接口分组到不同文件，保持文件结构清晰
2. **命名规范**：
   - GET请求：`get[资源名]`
   - POST请求：`create[资源名]`
   - PUT请求：`update[资源名]`
   - DELETE请求：`delete[资源名]`
3. **注释完善**：每个接口和参数都应有清晰的JSDoc注释
4. **类型严格**：明确定义请求参数和返回值的类型
5. **路径一致**：接口路径与后端API保持一致
6. **参数分离**：区分路径参数、查询参数和请求体

## 使用示例

### 基本接口调用

```typescript
import { getUserByName } from '@/service/app'

// 调用接口
const response = await getUserByName({
  params: { username: 'test' },
  options: {
    /* 自定义选项 */
  },
})
```

### Vue Query 方式调用

```typescript
import { useQuery } from '@tanstack/vue-query'
import { getUserByNameQueryOptions, useUpdateUserMutation } from '@/service/app'

// 查询数据
const { data } = useQuery(
  getUserByNameQueryOptions({
    params: { username: 'test' },
  }),
)

// 修改数据
const mutation = useUpdateUserMutation({
  onSuccess: () => {
    console.log('用户更新成功')
  },
})

// 调用修改
mutation.mutate({
  params: { username: 'test' },
  body: {
    /* 更新数据 */
  },
})
```

## 注意事项

1. 接口定义与后端API文档保持同步
2. 优先使用类型定义，避免使用any
3. 遵循RESTful API设计原则
4. 合理处理请求错误和异常
5. 定期检查和更新过时的接口

如有任何疑问，请联系技术团队。
