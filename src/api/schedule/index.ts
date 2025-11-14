import http from '@/api'

import type { addScheduleParams, getListParams, ListRes, infoResModel, scheduleByMonthResModel, BasicPageParams, scheduleTagListResModel, FilterListReq, FilterListRes, schedulePayListResModel } from './model.ts'

enum Api {
    addScheduleApi = '/api/schedule/create',
    deleteScheduleApi = '/api/schedule/delete',
    updateScheduleApi = '/api/schedule/update',
    getScheduleInfoApi = '/api/schedule/info',
    getScheduleByDayApi = '/api/schedule/list/day',
    getScheduleByMonthApi = '/api/schedule/month',
    readScheduleApi = '/api/schedule/read',
    readScheduleByTimeApi = '/api/schedule/read/time',
    doScheduleStatus = '/api/schedule/update/status',
    getScheduleRepeatListApi = '/api/schedule/list/repeat',
    createScheduleTagApi = '/api/schedule/label/create',
    deleteScheduleTagApi = '/api/schedule/label/delete',
    getScheduleTagListApi = '/api/schedule/label/list',
    updateScheduleTagApi = '/api/schedule/label/update',
    updateScheduleTagSortApi = '/api/schedule/label/update/index',
    getScheduleFilterListApi = '/api/schedule/filter/list',
    getSchedulePayListApi = '/api/application/schedule/list',
    exportScheduleDataApi = '/api/schedule/export',
    getScheduleByTagApi = '/api/schedule/list/day/once/label',
}

/**
 * @name 获取某日日程列表
 */
export const getScheduleByDayApi = (data: getListParams, abortController?: AbortController) => {
    return http.post<ListRes & { finishNum: number }>(Api.getScheduleByDayApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 按时间获取有标签的日程列表
 */
export const getScheduleByTagApi = (data: { startTime: number, endTime: number }) => {
    return http.post<ListRes>(Api.getScheduleByTagApi, data, { noLoading: true })
}

/**
 * @name 创建日程
 */
export const addScheduleApi = (data: addScheduleParams) => {
    return http.post<any>(Api.addScheduleApi, data, { noLoading: true })
}

/**
 * @name 删除日程
 */
export const deleteScheduleApi = (data: { id: number }) => {
    return http.post<any>(Api.deleteScheduleApi, data, { noLoading: true })
}

/**
 * @name 更新日程
 */
export const updateScheduleApi = (data: Partial<addScheduleParams> & { id: number, date?: string, loc?: string }) => {
    return http.post<any>(Api.updateScheduleApi, data, { noLoading: true })
}

/**
 * @name 获取日程详情
 */
export const getScheduleDetailApi = (data: { id: number, homeId?: any, date?: number, loc?: string, isShowPay?: boolean }) => {
    return http.post<infoResModel>(Api.getScheduleInfoApi, data, { noLoading: true })
}

/**
 * @name 获取当月所有日程
 */
export const getScheduleByMonthApi = (data: { selectTime?: number, startTime?: number, endTime?: number, loc?: string }) => {
    return http.post<scheduleByMonthResModel>(Api.getScheduleByMonthApi, data, { noLoading: true })
}


/**
 * @name 设置日程已读
 */
export const setScheduleReadApi = (data: { id: number }) => {
    return http.post<any>(Api.readScheduleApi, data, { noLoading: true })
}

/**
 * @name 设置时间范围内的日程已读
 * @param data 
 * @returns 
 */
export const setScheduleReadByTimeApi = (data: { startTime: number, endTime: number }) => {
    return http.post<any>(Api.readScheduleByTimeApi, data, { noLoading: true })
}

/**
 * @name 操作日程状态
 * @param data 
 * @returns 
 */
export const doScheduleStatusApi = (data: { id: number, status: number, date?: number, loc?: string }) => {
    return http.post<any>(Api.doScheduleStatus, data, { noLoading: true })
}

/**
 * @name 重复日程列表
 * @param data 
 * @returns 
 */
export const getScheduleRepeatListApi = (data: BasicPageParams & { loc?: string }) => {
    return http.post<ListRes>(Api.getScheduleRepeatListApi, data, { noLoading: true })
}


/**
 * @name 创建日程标签
 * @param data 
 * @returns 
 */
export const createScheduleTagApi = (data: { title: string }) => {
    return http.post<{ id: number }>(Api.createScheduleTagApi, data, { noLoading: true })
}

/**
 * @name 删除日程标签
 * @param data 
 * @returns 
 */
export const deleteScheduleTagApi = (data: { id: number }) => {
    return http.post<any>(Api.deleteScheduleTagApi, data, { noLoading: true })
}

/**
 * @name 获取日程标签列表
 * @returns 
 */
export const getScheduleTagLs = (data: { homeId?: any } = {}) => {
    return http.post<scheduleTagListResModel>(Api.getScheduleTagListApi, data, { noLoading: true })
}

/**
 * @name 更新日程标签
 * @param data 
 * @returns 
 */
export const updateScheduleTagApi = (data: { id: number, title: string }) => {
    return http.post<any>(Api.updateScheduleTagApi, data, { noLoading: true })
}

/**
 * @name 修改日程标签位置
 * @param data 
 * @returns 
 */
export const updateScheduleTagSortApi = (data: { tranId: number, index: number }) => {
    return http.post<any>(Api.updateScheduleTagSortApi, data, { noLoading: true })
}

/**
 * @name 日程筛选列表
 * @param data 
 * @returns 
 */
export const scheduleFilterListApi = (data: FilterListReq) => {
    return http.post<FilterListRes>(Api.getScheduleFilterListApi, data, { noLoading: true })
}

/**
 * @name 日程支付列表
 * @param data 
 * @returns 
 */
export const getSchedulePayListApi = (data: { scheduleId: number }) => {
    return http.post<schedulePayListResModel>(Api.getSchedulePayListApi, data, { noLoading: true })
}

/**
 * @name 导出日程数据报表
 * @param data 
 * @returns 
 */
export const exportScheduleData = (data: { labelId?: number, startTime: number, endTime: number, loc: string, labelIds?: number[] }) => {
    return http.post<{ url: string }>(Api.exportScheduleDataApi, data, { noLoading: true })
}
