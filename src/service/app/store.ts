/* eslint-disable */
// @ts-ignore
import request from '@/utils/request';
import { CustomRequestOptions } from '@/interceptors/request';

import * as API from './types';

/** Returns pet inventories by status Returns a map of status codes to quantities GET /store/inventory */
export async function getInventory({
  options,
}: {
  options?: CustomRequestOptions;
}) {
  return request<Record<string, unknown>>('/store/inventory', {
    method: 'GET',
    ...(options || {}),
  });
}

/** Place an order for a pet POST /store/order */
export async function placeOrder({
  body,
  options,
}: {
  body: API.Order;
  options?: CustomRequestOptions;
}) {
  return request<API.Order>('/store/order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/** Find purchase order by ID For valid response try integer IDs with value >= 1 and <= 10. Other values will generated exceptions GET /store/order/${param0} */
export async function getOrderById({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.getOrderByIdParams;
  options?: CustomRequestOptions;
}) {
  const { orderId: param0, ...queryParams } = params;

  return request<API.Order>(`/store/order/${param0}`, {
    method: 'GET',
    params: { ...queryParams },
    ...(options || {}),
  });
}

/** Delete purchase order by ID For valid response try integer IDs with positive integer value. Negative or non-integer values will generate API errors DELETE /store/order/${param0} */
export async function deleteOrder({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.deleteOrderParams;
  options?: CustomRequestOptions;
}) {
  const { orderId: param0, ...queryParams } = params;

  return request<unknown>(`/store/order/${param0}`, {
    method: 'DELETE',
    params: { ...queryParams },
    ...(options || {}),
  });
}

/**
 * 获取客户商列表
 * @param {Object} data - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回客户商列表数据
 */
export async function getCustomerList({
  data = {},
  options,
}: {
  data?: Record<string, any>;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_elf/customer_service_provider/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}

/**
 * 获取机构网点列表
 * @param {string} customerTenantId - 客户商ID
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回机构网点列表数据
 */
export async function getCustomerBranchList({
  customerTenantId,
  customerId,
  options,
}: {
  customerTenantId: string;
  customerId: string;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_elf/customer/tree_with_customer_tenant`, {
    method: 'GET',
    params: {
      customerTenantId,
      customerId,
    },
    ...(options || {}),
  });
}

/**
 * 获取制造商列表
 * @param {Object} data - 请求参数，可包含 keyword、pageNo、pageSize、traceId 等字段
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回制造商列表数据
 */
export async function getManufacturerList({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_asset/manufacturer/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}

/**
 * 获取当前服务商租户下仓库下拉列表
 * @param {Object} data - 请求参数
 * @param {string} [data.keyword] - 仓库名称关键字
 * @param {string|number} [data.tenantId] - 服务商租户ID
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回仓库列表数据
 */
export async function getWarehouseList({
  data = {},
  options,
}: {
  data?: {
    keyword?: string;
    tenantId?: string | number;
  };
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_asset/warehouse/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}

/**
 * 获取产品列表
 * @param {Object} data - 请求参数，可包含 keyword、pageNo、pageSize、traceId 等字段
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回产品列表数据
 */
export async function getProductList({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_asset/product/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}

/**
 * 根据设备ID获取设备详情
 * @param {string} deviceId - 设备ID
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回设备详情数据
 */
export async function getDeviceDetailById({
  deviceId,
  options,
}: {
  deviceId: string;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_asset/device/detail_with_id`, {
    method: 'GET',
    params: {
      deviceId,
    },
    ...(options || {}),
  });
}

/**
 * 根据设备固定资产码获取设备详情
 * @param {string} fixedAssetNum - 设备固定资产码
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回设备详情数据
 */
export async function getDeviceDetailByNum({
  fixedAssetNum,
  options,
}: {
  fixedAssetNum: string;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_asset/device/detail_with_num`, {
    method: 'GET',
    params: {
      fixedAssetNum,
    },
    ...(options || {}),
  });
}


/**
 * 获取服务商机构树
 * @param {Object} params - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回服务商机构树数据
 */
export async function getProviderChildTree({
  params = {},
  options,
}: {
  params?: Record<string, any>;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_elf/provider/child_tree', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/**
 * 获取所有维修工单列表
 * @param {Object} data - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回所有维修工单列表数据
 */
export async function getAllRepairOrderList({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_elf/repair/order/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}


/**
 * 获取定制化树形客户 机构树(用于我的工单)
 * @param {Object} params - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回定制化树形客户 机构树数据
 */
export async function getProviderMyOrderTree({
  params = {},
  options,
}: {
  params?: Record<string, any>;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_elf/customer/ext/tree', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}


/**
 * 获取所有巡检工单列表
 * @param {Object} data - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回所有巡检工单列表数据
 */
export async function getAllInspectOrderPage({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>('/drsp_elf/inspect/order/page', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}

/**
 * 获取工单统计
 * @param {Object} data - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回工单统计数据
 */
export async function getOrderStat({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_elf/aggregate/order_stat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}


/**
 * 根据设备ID获取设备详情
 * @param {Object} params - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回定制化树形客户 机构树数据
 */
export async function getDeviceDetailWithId({
  params = {},
  options,
}: {
  params?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_elf/device/detail_with_id`, {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/**
 * 删除设备
 * @param {Object|string} deviceId - 设备ID或包含deviceId的对象
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回删除操作结果
 */
export async function deleteDevice({
  deviceId,
  options,
}: {
  deviceId: string | number;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_asset/device/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: { deviceId },
    ...(options || {}),
  });
}

/**
 *  设备操作日志(分页)
 * @param {Object} params - 请求参数
 * @param {Object} options - 请求配置选项
 * @returns {Promise} - 返回设备操作日志数据
 */
export async function getDeviceLogPage({
  data = {},
  options,
}: {
  data?: any;
  options?: CustomRequestOptions;
}) {
  return request<any>(`/drsp_asset/device/log/page`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data,
    ...(options || {}),
  });
}
