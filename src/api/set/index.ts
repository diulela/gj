import http from '@/api'

import type {
  dutiesRes,
  dutiesItem,
  staffLsParam,
  staffLsRes,
  memberLsParam,
  memberParam,
  carParams,
  carLsRes,
  carNoLsRes
} from './model'

enum Api {
  addDutiesApi = '/api/duties/add',
  delDutiesApi = '/api/duties/delete',
  dutiesLsApi = '/api/duties/list',
  updateDutiesApi = '/api/duties/update',
  addCostApi = '/api/expense_type/add',
  delCostApi = '/api/expense_type/delete',
  costLsApi = '/api/expense_type/list',
  updataCostApi = '/api/expense_type/update',
  staffLsApi = '/api/identify/staff/list',
  memberLsApi = '/api/identify/member/list',
  updateMemberApi = '/api/identify/update',
  removeMemberApi = '/api/identify/remove/home',
  simpleMemberLsApi = '/api/identify/message/list',
  peopleLsApi = '/api/identify/message/list/staff',
  removeFamilyApi = '/api/identify/remove/family_member',
  removeBossApi = '/api/identify/cancel/boss',
  updateSortApi = '/api/expense_type/update/index',
  updateJobSortApi = '/api/duties/update/index',
  removeBossCheckApi = '/api/identify/cancel/boss/check',
  carLsApi = '/api/car/list',
  carEnterApi = '/api/car/enter',
  carUpdateApi = '/api/car/update',
  carRemoveApi = '/api/car/remove',
  carInfoApi = '/api/car/info',
  carLicLsApi = '/api/car/list/license',
  expenseTypeLsApi = '/api/expense_type/detail/list',
  expenseTypeAddApi = '/api/expense_type/detail/add',
}

/**
 * @name 添加职位
 */
export const addDuties = (data: { title: string, icon: string }) => {
  return http.post<{ id: number }>(Api.addDutiesApi, data, { noLoading: true })
}

/**
 * @name 删除职位
 */
export const delDuties = (data: { id: number }) => {
  return http.post<any>(Api.delDutiesApi, data, { noLoading: true })
}

/**
 * @name 职位列表
 */
export const dutiesLs = (data: { homeId: number }) => {
  return http.post<dutiesRes>(Api.dutiesLsApi, data, { noLoading: true })
}

/**
 * @name 更改职位
 */
export const updateDuties = (data: dutiesItem) => {
  return http.post<any>(Api.updateDutiesApi, data, { noLoading: true })
}

/**
 * @name 增加费用类型
 */
export const addCost = (data: { title: string }) => {
  return http.post<any>(Api.addCostApi, data, { noLoading: true })
}

/**
 * @name 删除费用类型
 */
export const delCost = (data: { id: number }) => {
  return http.post<any>(Api.delCostApi, data, { noLoading: true })
}

/**
 * @name 费用类型list
 */
export const costLs = (data: { homeId: number }, abortController?: AbortController) => {
  return http.post<dutiesRes>(Api.costLsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 更改费用类型
 */
export const updataCost = (data: dutiesItem) => {
  return http.post<any>(Api.updataCostApi, data, { noLoading: true })
}

/**
 * @name 员工列表
 */
export const staffLs = (data: staffLsParam) => {
  return http.post<staffLsRes>(Api.staffLsApi, data, { noLoading: true })
}

/**
 * @name 员工列表
 */
export const simpleMemberLsApi = (data: { homeId?: number }) => {
  return http.post<staffLsRes>(Api.simpleMemberLsApi, data, { noLoading: true })
}

/**
 * @name 人员列表
 */
export const peopleLsApi = (data: { homeId?: number; identifyType?: number }, abortController?: AbortController) => {
  return http.post<staffLsRes>(Api.peopleLsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 管家/亲属列表
 */
export const memberLs = (data: memberLsParam) => {
  return http.post<staffLsRes>(Api.memberLsApi, data, { noLoading: true })
}

/**
 * @name 修改成员信息
 */
export const updateMember = (data: memberParam) => {
  return http.post<staffLsRes>(Api.updateMemberApi, data, { noLoading: true })
}

/**
 * @name 移除成员
 */
export const removeMember = (data: { identifyId: number; homeId?: number }) => {
  return http.post<any>(Api.removeMemberApi, data, { noLoading: true })
}

/**
 * @name 注销账号
 */
export const removeBossApi = () => {
  return http.post<any>(Api.removeBossApi, {}, { noLoading: true })
}

/**
 * @name 注销账号前的校验
 */
export const removeBossCheckApi = () => {
  return http.post<any>(Api.removeBossCheckApi, {}, { noLoading: true })
}

/**
 * @name 删除亲属
 */
export const removeFamilyApi = (data: { identifyId: number }) => {
  return http.post<any>(Api.removeFamilyApi, data, { noLoading: true })
}

/**
 * @name 更新排序
 */
export const updateSortApi = (data: { tranId: number; index: number }) => {
  return http.post<any>(Api.updateSortApi, data, { noLoading: true })
}

/**
 * @name 更新排序
 */
export const updateJobSortApi = (data: { tranId: number; index: number }) => {
  return http.post<any>(Api.updateJobSortApi, data, { noLoading: true })
}

/**
 * @name 车辆列表
 */
export const carLsApi = (data: staffLsParam) => {
  return http.post<carLsRes>(Api.carLsApi, data, { noLoading: true })
}

/**
 * @name 新增车辆
 */
export const carEnterApi = (data: carParams) => {
  return http.post<any>(Api.carEnterApi, data, { noLoading: true })
}

/**
 * @name 修改车辆
 */
export const carUpdateApi = (data: carParams) => {
  return http.post<any>(Api.carUpdateApi, data, { noLoading: true })
}

/**
 * @name 删除车辆
 */
export const carRemoveApi = (data: { carId: number; homeId: number }) => {
  return http.post<any>(Api.carRemoveApi, data, { noLoading: true })
}

/**
 * @name 车辆详情
 */
export const carInfoApi = (data: { carId: number }, abortController?: AbortController) => {
  return http.post<any>(Api.carInfoApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 二级分类
 */
export const expenseTypeLsApi = (data: { expenseTypeId: number; homeId: number }, abortController?: AbortController) => {
  return http.post<dutiesRes>(Api.expenseTypeLsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 车牌列表
 */
export const carLicLsApi = (data: { homeId?: number }, abortController?: AbortController) => {
  return http.post<carNoLsRes>(Api.carLicLsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 添加二级分类
 */
export const expenseTypeAddApi = (data: { homeId: number; expenseTypeId: number; title: string }) => {
  return http.post<carNoLsRes>(Api.expenseTypeAddApi, data, { noLoading: true })
}