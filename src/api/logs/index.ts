import http from '@/api'
import type { LogListParams, logListRes } from './model'

enum Api {
  list = '/api/logs/list',
  clear = '/api/logs/delete'
}


/**
 * @name 日志列表
 */
export const getListApi = (data: LogListParams) => {
  return http.post<logListRes>(Api.list, data, { noLoading: true })
}

/**
 * @name 清空日志
 */
export const clearLogApi = () => {
  return http.post<any>(Api.clear, {}, { noLoading: true })
}


