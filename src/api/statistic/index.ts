import http from '@/api'

import type { staticParams, staticRes, statisticsParams, statisticsRes, rateRes, homeSticRes } from './model'

enum Api {
  payApi = '/api/statistics/list/pay',
  imprestApi = '/api/statistics/list/amount',
  useCarApi = '/api/statistics/list/car',
  impStatisticsApi = '/api/statistics/amount',
  carStatisticsApi = '/api/statistics/use_car_time',
  payStatisticsApi = '/api/statistics/pay',
  rateStatisticsApi = '/api/statistics/rate',
  homeStatisticsApi = '/api/statistics/home/info',
  carWorkOvertimeApi = '/api/application/car/time/detail',
  rateSelectApi = '/api/statistics/rate/select',
  memberTopFiveApi = '/api/statistics/member/pay/top'
}

/**
 * @name 支出统计数据列表
 */
export const staticPayApi = (data: staticParams, _obj: { abortController?: AbortController, await?: number } = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<staticRes>(Api.payApi, data, { noLoading: true, ...rest, signal: abortController?.signal })
}

/**
 * @name 备用金统计数据列表
 */
export const staticImprestApi = (data: staticParams, _obj: { abortController?: AbortController, await?: number } = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<staticRes>(Api.imprestApi, data, { noLoading: true, ...rest, signal: abortController?.signal })
}

/**
 * @name 出车统计数据列表
 */
export const staticUseCarApi = (data: staticParams, _obj: { abortController?: AbortController, await?: number } = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<staticRes>(Api.useCarApi, data, { noLoading: true, ...rest, signal: abortController?.signal })
}

/**
 * @name 备用金数据统计（统计主页）
 */
export const impStatisticsApi = (data: statisticsParams, abortController?: AbortController) => {
  return http.post<statisticsRes>(Api.impStatisticsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 用车数据统计（统计主页）
 */
export const carStatisticsApi = (data: statisticsParams, abortController?: AbortController) => {
  return http.post<statisticsRes>(Api.carStatisticsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 支付数据统计（统计主页）
 */
export const payStatisticsApi = (data: statisticsParams, abortController?: AbortController) => {
  return http.post<statisticsRes>(Api.payStatisticsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 统计图
 */
export const rateStatisticsApi = (data: { list: { startTime: number; endTime: number }[] }, abortController?: AbortController) => {
  return http.post<rateRes>(Api.rateStatisticsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 单个家统计详情
 */
export const homeStatisticsApi = (data: statisticsParams & { homeId: any }, abortController?: AbortController) => {
  return http.post<homeSticRes>(Api.homeStatisticsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 统计员工出车加班时长
 */
export const carWorkOvertimeApi = (data: statisticsParams & { identifyId: any }, abortController?: AbortController) => {
  return http.post<any>(Api.carWorkOvertimeApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 柱状图塞选
 */
export const rateSelectApi = (data: { homeId: number; selectTimeTyp: number; selectTimeList: number[] }, abortController?: AbortController) => {
  return http.post<any>(Api.rateSelectApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 成员支出排行
 */
export const memberTopFiveApi = (data: statisticsParams, abortController?: AbortController) => {
  return http.post<any>(Api.memberTopFiveApi, data, { noLoading: true, signal: abortController?.signal })
}
