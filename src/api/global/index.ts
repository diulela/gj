import http from '@/api'
import type { areaRes } from './model'

enum Api {
  countryLsApi = '/api/country/list',
  logSaveApi = '/api/log/save',
  getVersionApi = '/api/base/version',
  clientHistoryApi = '/api/application/client/history',
  cleanClientHistoryApi = '/api/application/client/history/clean',
  delClientHistoryApi = '/api/application/client/history/delete',
  baseIconApi = '/api/base/icon',
  baseBgApi = '/api/base/background',
  getPayImgListApi = '/api/pay/pic',
}

/**
 * @name 获取城市列表信息
 */
export const getCountryLs = () => {
  return http.post<{ list: areaRes[] }>(Api.countryLsApi, {}, { noLoading: true })
}

/**
 * @name 获取路由跳转的错误信息
 */
export const logSaveApi = (data: any) => {
  return http.post<{ list: areaRes[] }>(Api.logSaveApi, data, { noLoading: true })
}

/**
 * @name 获取版本号
 */
export const getVersionApi = () => {
  return http.post<any>(Api.getVersionApi, {}, { noLoading: true })
}

/**
 * @name 支出/打卡人历史记录
 */
export const clientHistoryApi = () => {
  return http.post<any>(Api.clientHistoryApi, {}, { noLoading: true })
}

/**
 * @name 清空支出/打卡人历史记录
 */
export const cleanClientHistoryApi = () => {
  return http.post<any>(Api.cleanClientHistoryApi, {}, { noLoading: true })
}

/**
 * @name 删除支出/打卡人历史记录
 */
export const delClientHistoryApi = (data: { client: string }) => {
  return http.post<any>(Api.delClientHistoryApi, data, { noLoading: true })
}

/**
 * @name 获取icon列表
 */
export const baseIconApi = () => {
  return http.post<any>(Api.baseIconApi, {}, { noLoading: true })
}

/**
 * @name 获取背景
 */
export const baseBgApi = () => {
  return http.post<any>(Api.baseBgApi, {}, { noLoading: true })
}


/**
 * @name 获取支付图片列表
 */
export const getPayImgListApi = (data: { id: string }) => {
  return http.post<any>(Api.getPayImgListApi, data, { noLoading: true })
}