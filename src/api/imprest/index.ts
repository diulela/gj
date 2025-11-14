import http from '@/api'

import type { applyLsParams, applyImprestParams, applyImprestRes, useCarParams, useCarInfoRes } from './model'

enum Api {
  applyLsApi = '/api/application/list/amount',
  applyImprestApi = '/api/application/amount',
  applyDeleteApi = '/api/application/delete',
  useCarStartApi = '/api/application/car/start',
  useCarEndApi = '/api/application/car/finish',
  useCarInfoApi = '/api/attendance/info',
  updateApplyApi = '/api/application/update',
  amountModifyApi = '/api/application/amount/modify',
  applyStaffLsApi = '/api/application/list/amount/staff',
  applyCancelApi = '/api/application/cancel',
  applyCancelStfApi = '/api/application/to/cancel',
  examineCanaelApi = '/api/application/examine/cancel',
  getAmountByIdApi = '/api/identify/get/amount',
  applyDeleteV2Api = '/api/application/delete'
}

/**
 * @name 申请备用金列表
 */
export const applyLsApi = (data: applyLsParams, _obj: {
  abortController?: AbortController,
  await?: number
} = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<applyImprestRes>(Api.applyLsApi, data, { noLoading: true, signal: abortController?.signal, ...rest })
}

/**
 * @name 申请备用金列表
 */
export const applyStaffLsApi = (data: applyLsParams) => {
  return http.post<applyImprestRes>(Api.applyStaffLsApi, data, { noLoading: true })
}

/**
 * @name 申请备用金
 */
export const applyImprestApi = (data: applyImprestParams) => {
  return http.post<any>(Api.applyImprestApi, data, { noLoading: true })
}

/**
 * @name 删除申请
 */
export const applyDeleteApi = (data: { homeId: number; applicationId: number, nowStatus: number }) => {
  return http.post<any>(Api.applyDeleteApi, data, { noLoading: true })
}

/**
 * @name 作废申请
 */
export const applyCancelApi = (data: { applicationId: number, nowStatus: number }) => {
  return http.post<any>(Api.applyCancelApi, data, { noLoading: true })
}

/**
 * @name 开始用车
 */
export const useCarStartApi = (data: useCarParams) => {
  return http.post<any>(Api.useCarStartApi, data, { noLoading: true })
}

/**
 * @name 结束用车
 */
export const useCarEndApi = (data: useCarParams) => {
  return http.post<any>(Api.useCarEndApi, data, { noLoading: true })
}

/**
 * @name 用车详情
 */
export const useCarInfoApi = (data: { homeId: number }) => {
  return http.post<useCarInfoRes>(Api.useCarInfoApi, data, { noLoading: true })
}

/**
 * @name 修改申请
 */
export const updateApplyApi = (data: any) => {
  return http.post<any>(Api.updateApplyApi, data, { noLoading: true })
}

/**
 * @name 获取员工备用金
 */
export const getAmountByIdApi = (data: { id: number }) => {
  return http.post<any>(Api.getAmountByIdApi, data, { noLoading: true })
}

/**
 * @name 备用金发放/收回
 */
export const amountModifyApi = (data: any) => {
  return http.post<any>(Api.amountModifyApi, data, { noLoading: true })
}

/**
 * @name 员工申请作废
 */
export const applyCancelStfApi = (data: { applicationId: number; modifyResult: string }) => {
  return http.post<any>(Api.applyCancelStfApi, data, { noLoading: true })
}

/**
 * @name 员工申请作废
 */
export const examineCanaelApi = (data: { applicationId: number; reason?: string; status: number, nowStatus: number }) => {
  return http.post<any>(Api.examineCanaelApi, data, { noLoading: true })
}

/**
 * @name 删除申请
 */
export const applyDeleteV2Api = (data: { applicationId: number, nowStatus: number }) => {
  return http.post<any>(Api.applyDeleteV2Api, data, { noLoading: true })
}
