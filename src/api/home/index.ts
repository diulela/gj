import http from '@/api'
import type { BasicPageParams } from '../baseModel'
import type {
  homeLsStaParam,
  homeStaRes,
  addHomeParam,
  homeInfoRes,
  getShareParam,
  homeInfoStaRes,
  updataHomeParam,
  memberInfoRes,
  homeAllInfoParams,
  homeAllInfoRes,
  staffStaParams,
  staffStaRes,
  addPayRecordParam,
  applyRes,
  examineLsRes,
  expenseRes,
  homeWorkRes,
  homePayRes,
  applyLeaveLsRes,
  MemberListParams,
  memberListRes,
  dutiesRes,
  payStatisticeRes
} from './model'

enum Api {
  homeListApi = '/api/home/list',
  homeLsStatisticsApi = '/api/home/list/statistics',
  homeLsSimpleApi = '/api/home/list/message',
  // homeLsSimpleApi = '/api/account/find/group',
  addHomeApi = '/api/home/add',
  getShareApi = '/api/share/code/get',
  getSharePositionApi = '/api/share/duties/list',
  homeInfoApi = '/api/home/info',
  homeInfoStaApi = '/api/home/info/statistics',
  surplusResourceApi = '/api/statistics/my/data',
  statisticsMyPay = '/api/statistics/my/pay',
  delHomeApi = '/api/home/delete',
  updateHomeApi = '/api/home/update',
  memberInfoApi = '/api/identify/info',
  homeAllInfoApi = '/api/statistics/pay/expense',
  staffStaLsApi = '/api/identify/staff/list/statistics',
  addPayRecordApi = '/api/application/expenditure',
  applyDetailsApi = '/api/application/info',
  examineApi = '/api/application/examine',
  examineLsApi = '/api/application/list/other',
  staffNewsApi = '/api/notify/list/staff',
  homeMemberNumApi = '/api/home/member/num',
  homeUpdateIdxApi = '/api/home/update/index',
  identifyPicApi = '/api/ai/pay/pic/msg',
  identifyPicV2Api = '/api/ai/pay/pic/msg/v2',
  groupAllApi = '/api/home/find/group/all',
  groupAllApi2 = '/api/home/list/message',
  groupManagerApi = '/api/identify/find/manager',
  attendanceDetailApi = '/api/attendance/detail',
  bankInfoApi = '/api/identify/bank/me',
  getWagesListApi = '/api/salary/list/me',
  getWagesDetailApi = '/api/salary/info/me',
  payExpenseApi = '/api/statistics/pay/expense',
  workListApi = '/api/staff/list/work',
  payListApi = '/api/home/list/pay',
  applyLeaveLsApi = '/api/leave/list/application',
  memberListApi = '/api/member/list',
  getGroupMemberApi = '/api/group/member/num',
  accountFindHomeApi = '/api/account/find/home',
  lastHomeIdApi = '/api/identify/update/last_home_id',
  payStatisticsApi = '/api/pay/statistics/time',
  InHomeApi = '/api/check/in/home',
  noticeInfoApi = '/api/announcement/info',
  noticeUpdateApi = '/api/announcement/update',
  noticeReadApi = '/api/announcement/read',
  emptyNoticeApi = '/api/announcement/empty',
}

/**
 * @name 家庭列表(统计)
 */
export const homeLsStatistics = (data: homeLsStaParam) => {
  return http.post<homeStaRes>(Api.homeLsStatisticsApi, data, { noLoading: true })
}

/**
 * @name 家庭列表
 */
export const homeList = (data: BasicPageParams) => {
  return http.post<homeStaRes>(Api.homeListApi, data, { noLoading: true })
}

/**
 * @name 家庭列表
 */
export const homeLsSimpleApi = () => {
  return http.post<homeStaRes>(Api.homeLsSimpleApi, {}, { noLoading: true })
}


/**
 * @name 添加家庭
 */
export const addHome = (data: addHomeParam) => {
  return http.post<any>(Api.addHomeApi, data, { noLoading: true })
}

/**
 * @name 删除家庭
 */
export const delHome = (data: { homeId: number }) => {
  return http.post<any>(Api.delHomeApi, data, { noLoading: true })
}

/**
 * @name 添加成员
 */
export const getShare = (data: getShareParam) => {
  return http.post<any>(Api.getShareApi, data, { noLoading: true })
}

/**
 * @name 获取可分享职位列表
 */
export const getSharePosition = () => {
  return http.post<dutiesRes>(Api.getSharePositionApi, {}, { noLoading: true })
}
/**
 * @name 家庭信息
 */
export const homeInfo = (data: { homeId: number }) => {
  return http.post<homeInfoRes>(Api.homeInfoApi, data, { noLoading: true })
}

/**
 * @name 家庭信息(统计)
 */
export const homeInfoStaApi = (data: { homeId?: number; selectTime?: number; selectTimeTyp?: number, startTime?: number, endTime?: number } = {}, abortController?: AbortController) => {
  return http.post<homeInfoStaRes>(Api.homeInfoStaApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 家庭信息(个人统计数据)
 */
export const surplusResource = (data: any = {}, abortController?: AbortController) => {
  return http.post<any>(Api.surplusResourceApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 获取今日/本周/本月支出统计数据
 */
export const payStatistics = (list?: { startTime: number, endTime: number }[], abortController?: AbortController) => {
  return http.post<payStatisticeRes>(Api.payStatisticsApi, { list }, { noLoading: true, signal: abortController?.signal })
}

/** @name 我的支出 */
export const statisticsMyPay = (data: { selectTime: number, selectTimeType: number }, abortController?: AbortController) => {
  return http.post<any>(Api.statisticsMyPay, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 更新家庭信息
 */
export const updateHome = (data: updataHomeParam) => {
  return http.post<any>(Api.updateHomeApi, data, { noLoading: true })
}

/**
 * @name 获取成员信息（员工/管家/亲属）
 */
export const memberInfo = (data: { identifyId: number; homeId?: number }) => {
  return http.post<memberInfoRes>(Api.memberInfoApi, data, { noLoading: true })
}

/**
 * @name 获取家纵览数据
 */
export const homeAllInfoApi = (data: homeAllInfoParams) => {
  return http.post<homeAllInfoRes>(Api.homeAllInfoApi, data, { noLoading: true })
}

/**
 * @name 获取员工列表（有统计数据）
 */
export const staffStaLsApi = (data: staffStaParams) => {
  return http.post<staffStaRes>(Api.staffStaLsApi, data, { noLoading: true })
}

/**
 * @name 创建支出记录
 */
export const addPayRecordApi = (data: addPayRecordParam) => {
  return http.post<any>(Api.addPayRecordApi, data, { noLoading: true })
}

/**
 * @name 获取审核详情
 */
export const applyDetailsApi = (data: { applicationId: number; homeId?: any; }) => {
  return http.post<applyRes>(Api.applyDetailsApi, data, { noLoading: true })
}

/**
 * @name 操作审核详情
 */
export const examineApi = (data: { applicationId: number; status: number; reason?: string, nowStatus: number }) => {
  return http.post<any>(Api.examineApi, data, { noLoading: true })
}

/**
 * @name 审核列表出车，支出
 */
export const examineLsApi = (data: homeLsStaParam, _obj: {
  abortController?: AbortController,
  await?: number
} = {}) => {
  const { abortController, ...rest } = _obj;
  return http.post<examineLsRes>(Api.examineLsApi, data, { noLoading: true, signal: abortController?.signal, ...rest })
}

/**
 * @name 消息列表（员工）
 */
export const staffNewsApi = (data: any, abortController?: AbortController) => {
  return http.post<any>(Api.staffNewsApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 获取家庭所有成员数量列表
 */
export const homeMemberNumApi = (data: any) => {
  return http.post<any>(Api.homeMemberNumApi, data, { noLoading: true })
}

/**
 * @name 家庭列表排序
 */
export const homeUpdateIdxApi = (data: { tranId: number; index: number }) => {
  return http.post<any>(Api.homeUpdateIdxApi, data, { noLoading: true })
}

/**
 * @name 获取ai提取的小票图片详情
 */
export const identifyPicApi = (data: { url: string }) => {
  return http.post<any>(Api.identifyPicApi, data, { noLoading: true })
}

/**
 * @name 获取ai提取的小票图片详情
 */
export const identifyPicV2Api = (data: { url: string }) => {
  // 检查 URL 是否包含协议、主机和端口
  const processedData = { ...data }
  
  if (processedData.url && !processedData.url.includes('http') && !processedData.url.includes('://')) {
    // 获取当前网页的协议、主机和端口
    const currentOrigin = window.location.origin // 包含协议、主机和端口
    
    // 如果 URL 以 '/' 开头，直接拼接
    if (processedData.url.startsWith('/')) {
      processedData.url = currentOrigin + processedData.url
    } else {
      // 如果 URL 不以 '/' 开头，添加 '/' 再拼接
      processedData.url = currentOrigin + '/' + processedData.url
    }
  }
  
  return http.post<any>(Api.identifyPicV2Api, processedData, { noLoading: true })
}

/**
 * @name 查询集团以及子公司
 */
export const groupAllApi = () => {
  return http.post<any>(Api.groupAllApi, {}, { noLoading: true })
}
/**
 * @name 获取集团以及子公司（详细版）
 */
export const getGroupAll = (data: { typ?: 0 | 1 } = {}) => {
  return http.post<any>(Api.groupAllApi2, data, { noLoading: true })
}

/**
 * @name 查询组织下的管理层
 */
export const groupManagerApi = (data: { id: number, typ: number }) => {
  return http.post<any>(Api.groupManagerApi, data, { noLoading: true })
}

/**
 * @name 打卡详情
 */
export const attendanceDetailApi = (data: { id: number }) => {
  return http.post<any>(Api.attendanceDetailApi, data, { noLoading: true })
}

/**
 * @name 银行卡详情
 */
export const bankInfoApi = () => {
  return http.post<any>(Api.bankInfoApi, {}, { noLoading: true })
}

/**
 * @name 获取工资列表
 */
export const getWagesListApi = (data: { page: number, pageSize: number }) => {
  return http.post<any>(Api.getWagesListApi, data, { noLoading: true })
}

/**
 * @name 获取工资详情
 */
export const getWagesDetailApi = (data: { id: number }) => {
  return http.post<any>(Api.getWagesDetailApi, data, { noLoading: true })
}

/**
 * @name 接口对应页面:统计-组织统计，首页-组织详情
 */
export const payExpenseApi = (data: homeLsStaParam, abortController?: AbortController) => {
  return http.post<expenseRes>(Api.payExpenseApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 今日在岗员工列表
 */
export const workListApi = (data: homeLsStaParam, abortController?: AbortController) => {
  return http.post<homeWorkRes>(Api.workListApi, data, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 首页的组织列表 带有统计数据
 */
export const payListApi = (data: homeLsStaParam) => {
  return http.post<homePayRes>(Api.payListApi, data, { noLoading: true })
}

/**
 * @name 请假审核列表
 */
export const applyLeaveLsApi = (data: homeLsStaParam) => {
  return http.post<applyLeaveLsRes>(Api.applyLeaveLsApi, data, { noLoading: true })
}

/**
 * @name 获取成员列表
 */
export const memberListApi = (data: MemberListParams) => {
  return http.post<memberListRes>(Api.memberListApi, data, { noLoading: true })
}

/**
 * @name 获取集团成员数量
 */
export const getGroupMemberApi = () => {
  return http.post<any>(Api.getGroupMemberApi, {}, { noLoading: true })
}

/**
 * @name 查询账号相关的集团
 */
export const accountFindHomeApi = (data: {}, abortController?: AbortController) => {
  return http.post<any>(Api.accountFindHomeApi, {}, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 更新上次登陆的组织ID
 */
export const lastHomeIdApi = (data: { homeId: number }) => {
  return http.post<any>(Api.lastHomeIdApi, data, { noLoading: true })
}


/**
 * @name 是否在当前家
 */
export const inHomeApi = (data: { homeId: number }) => {
  return http.post<any>(Api.InHomeApi, data, { noLoading: true })
}

/**
 * @name 组织公告详情
 */
export const noticeInfoApi = (data?: {}, abortController?: AbortController) => {
  return http.post<{
    id: number,
    content: string,
    isRead: boolean,
    updateAt: number,
    isHaveAnnouncement: boolean,
    photos: string[]
  }>(Api.noticeInfoApi, {}, { noLoading: true, signal: abortController?.signal })
}

/**
 * @name 更新组织公告
 */
export const noticeUpdateApi = (data: { content: string, photos: string[] }) => {
  return http.post<any>(Api.noticeUpdateApi, data, { noLoading: true })
}

/**
 * @name 组织公告已读
 */
export const noticeReadApi = () => {
  return http.post<any>(Api.noticeReadApi, {}, { noLoading: true })
}

/**
 * @name 清空组织公告
 */
export const emptyNoticeApi = () => {
  return http.post<any>(Api.emptyNoticeApi, {}, { noLoading: true })
}