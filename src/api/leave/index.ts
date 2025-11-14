import http from '@/api'

import type { leaveLsParams, handleLeaveParams, infoResModel, leaveListRes } from './model'

enum Api {
  addLeaveApi = '/api/leave/create',
  delLeaveApi = '/api/leave/delete',
  leaveListAPi = '/api/leave/list',
  leaveInfoApi = '/api/leave/info',
  examineLeaveApi = '/api/leave/examine'
}

/**
 * @name 提交请假申请
 */
export const addLeaveApi = (data: handleLeaveParams) => {
  return http.post<any>(Api.addLeaveApi, data, { noLoading: true })
}

/**
 * @name 删除请假申请
 */
export const delLeaveApi = (data: { id: number }) => {
  return http.post<any>(Api.delLeaveApi, data, { noLoading: true })
}

/**
 * @name 请假申请列表
 */
export const leaveListAPi = (data: leaveLsParams, _obj: { abortController?: AbortController, await?: number } = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<leaveListRes>(Api.leaveListAPi, data, { noLoading: true, ...rest, signal: abortController?.signal })
}

/**
 * @name 请假申请详情
 */
export const leaveInfoApi = (data: { id: any }) => {
  return http.post<infoResModel>(Api.leaveInfoApi, data, { noLoading: true })
}

/**
 * @name 审核请假申请
 */
export const examineLeaveApi = (data: { id: any, status: number; reason?: string }) => {
  return http.post<any>(Api.examineLeaveApi, data, { noLoading: true })
}