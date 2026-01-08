/* eslint-disable */
// @ts-ignore

/**
 * 银行卡管理相关类型定义
 */

/**
 * 银行信息（用于银行名称下拉列表）
 * 接口：GET /api/bank/list
 * 接口ID: 53807
 */
export interface BankResponse {
  /** 银行名称 */
  bankName?: string
  /** 银行行别 */
  branchLevel?: number
}

/**
 * 银行卡信息（用于展示银行卡列表）
 * 接口：GET /api/bank/card/list
 * 接口ID: 53800
 */
export interface BankCardResponse {
  /** 主键 */
  cardId?: number
  /** 银行名称 */
  bankName?: string
  /** 银行卡号 */
  bankCardNo?: string
  /** 银行卡号掩码 */
  bankCardNoMask?: string
  /** 开户行支行名称 */
  bankBranchName?: string
  /** 开户行支行编号 */
  bankBranchNo?: string
}

/**
 * 银行开户行信息（用于开户行下拉列表）
 * 接口：POST /api/bank/branch/list
 * 接口ID: 53786
 */
export interface BankBranchResponse {
  /** 开户行号 */
  branchCode?: string
  /** 开户行名称 */
  branchName?: string
}

/**
 * 开户行查询请求参数
 * 接口：POST /api/bank/branch/list
 * 接口ID: 53786
 */
export interface BankBranchQueryRequest {
  /** 银行名称 */
  bankName?: string
  /** 银行行别（必填） */
  branchLevel: number
  /** 搜索关键字 */
  key?: string
  /** 追踪ID */
  traceId?: string
}

/**
 * 绑定银行卡请求参数
 * 接口：POST /api/bank/card/bind
 * 接口ID: 53793
 */
export interface BankBindRequest {
  /** 银行卡号（必填） */
  bankCardNo: string
  /** 银行名称（必填） */
  bankName: string
  /** 银行支行号（必填） */
  branchCode: string
  /** 银行支行名称（必填） */
  branchName: string
  /** 追踪ID */
  traceId?: string
}

/**
 * 查询银行列表请求参数
 * 接口：GET /api/bank/list
 * 接口ID: 53807
 */
export interface BankListQueryParams {
  /** 搜索关键字 */
  key?: string
}

/**
 * 解绑银行卡请求参数
 * 接口：POST /api/bank/card/unbind
 * 接口ID: 58749
 */
export interface BankUnbindParams {
  /** 银行卡ID（必填） */
  cardId: number
}

