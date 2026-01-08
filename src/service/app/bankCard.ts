/* eslint-disable */
// @ts-ignore
import request from '@/utils/request'
import { CustomRequestOptions } from '@/interceptors/request'
import type {
  BankResponse,
  BankCardResponse,
  BankBranchResponse,
  BankBranchQueryRequest,
  BankBindRequest,
  BankListQueryParams,
  BankUnbindParams,
} from '@/service/types/bankCard'

/**
 * 银行卡管理相关接口
 */

/**
 * 查询银行列表
 * @description 用于银行名称下拉列表
 * 接口ID: 53807
 * @param params - 查询参数
 * @returns 银行列表
 */
export async function getBankList({
  params,
  options,
}: {
  params?: BankListQueryParams
  options?: CustomRequestOptions
} = {}) {
  return request<IResData<BankResponse[]>>('/drsp_pay/api/bank/list', {
    method: 'GET',
    params,
    ...(options || {}),
  })
}

/**
 * 查询用户绑定的银行卡列表
 * @description 用于展示银行卡列表
 * 接口ID: 53800
 * @returns 银行卡列表
 */
export async function getBankCardList({
  options,
}: {
  options?: CustomRequestOptions
} = {}) {
  return request<IResData<BankCardResponse[]>>('/drsp_pay/api/bank/card/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/**
 * 查询银行开户行列表
 * @description 用于开户行下拉列表
 * 接口ID: 53786
 * @param data - 查询参数
 * @returns 开户行列表
 */
export async function getBankBranchList({
  data,
  options,
}: {
  data: BankBranchQueryRequest
  options?: CustomRequestOptions
}) {
  return request<IResData<BankBranchResponse[]>>('/drsp_pay/api/bank/branch/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  })
}

/**
 * 绑定银行卡信息
 * @description 添加银行卡
 * 接口ID: 53793
 * @param data - 绑定参数
 * @returns 是否成功
 */
export async function bindBankCard({
  data,
  options,
}: {
  data: BankBindRequest
  options?: CustomRequestOptions
}) {
  return request<IResData<boolean>>('/drsp_pay/api/bank/card/bind', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  })
}

/**
 * 解绑银行卡信息
 * @description 解绑用户的银行卡
 * 接口ID: 58749
 * @param params - 解绑参数
 * @returns 是否成功
 */
export async function unbindBankCard({
  params,
  options,
}: {
  params: BankUnbindParams
  options?: CustomRequestOptions
}) {
  return request<IResData<boolean>>('/drsp_pay/api/bank/card/unbind', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    params,
    ...(options || {}),
  })
}
