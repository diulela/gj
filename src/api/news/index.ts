import http from '@/api'

import type { notifyNumRes, notifyLsParams, notifyLsRes, notifyInfoRes } from './model'

enum Api {
  // notifyNumApi = '/api/notify/num/get',
  untreatedNumApi = '/api/untreated/num/get',
  notifyLsApi = '/api/notify/list',
  notifyReadApi = '/api/notify/read',
  notifyInfoApi = '/api/notify/info',
  readAllApi = '/api/notify/read/all'
}

/**
 * @name 获取通知未读数，小红点状态
 */
// export const notifyNum = () => {
//   return http.post<notifyNumRes>(Api.notifyNumApi, {}, { noLoading: true })
// }

/**
 * @name 获取未审核的数量，tag
 */
export const untreatedNum = (data: any, abortController?: AbortController) => {
  return http.post<notifyNumRes>(Api.untreatedNumApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 获取消息列表(非员工)
 */
export const notifyLsApi = (data: notifyLsParams) => {
  return http.post<notifyLsRes>(Api.notifyLsApi, data, { noLoading: true })
}

/**
 * @name 读消息
 */
export const notifyReadApi = (data: { notifyId: number }) => {
  return http.post<any>(Api.notifyReadApi, data, { noLoading: true })
}

/**
 * @name 消息详情
 */
export const notifyInfoApi = (data: { notifyId: number }) => {
  return http.post<notifyInfoRes>(Api.notifyInfoApi, data, { noLoading: true })
}

/**
 * @name 读全部消息
 */
export const readAllApi = () => {
  return http.post<any>(Api.readAllApi, {}, { noLoading: true })
}