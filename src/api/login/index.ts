import http from '@/api'
import type {
  regParams,
  createIdParams,
  userInfoRes,
  userBaseInfoRes,
  updataIdentParam
} from './model'

enum Api {
  registerApi = '/api/account/register',
  createApi = '/api/identify/create',
  getInfoAPi = '/api/identify/info/me',
  getBaseInfoAPi = '/api/identify/msg/me',
  updateIdentifyApi = '/api/identify/update',
  loginApi = '/api/account/login',
  sendCodeApi = '/api/account/send/code',
  passwordUpdateApi = '/api/account/password/update',
  updatePasswordApi = '/api/account/password/update/v2',
  logoutApi = '/api/account/logout',
  imLoginApi = '/api/account/login/im',
  unbindImApi = '/api/account/unbind/im',
  imRegisterApi = '/api/account/register/im',
  bindPhoneApi = '/api/account/bind/phone',
  getShareInfoApi = '/api/identify/share/msg/get',
  checkCreateIdApi = '/api/identify/check/create',
  createGroupApi = '/api/group/create',
  setGroupCreatePermissionApi = '/api/set/permission/create',
}

/**
 * @name 登录
 */
export const login = (data: regParams) => {
  return http.post<any>(Api.loginApi, data, { noLoading: true })
}

/**
 * @name 登录
 */
export const imLoginApi = (data: {imToken: string, shareCode?: any, typ?: number}) => {
  return http.post<any>(Api.imLoginApi, data, { noLoading: true })
}

/**
 * @name 注册
 */
export const register = (data: regParams) => {
  return http.post<any>(Api.registerApi, data, { noLoading: true })
}

/**
 * @name 创建身份
 */
export const createId = (data: createIdParams) => {
  return http.post<any>(Api.createApi, data, { noLoading: true })
}

/**
 * @name 获取用户基本信息
 */
export const getUserInfo = (data = {}, abortController?: AbortController) => {
  return http.post<userInfoRes>(Api.getInfoAPi, data, { noLoading: true, signal: abortController?.signal })
}


/**
 * @name 获取简单用户基本信息
 */
export const getBaseUserInfo = (data = {}) => {
  return http.post<userBaseInfoRes>(Api.getBaseInfoAPi, data, { noLoading: true })
}

/**
 * @name 更新身份信息
 */
export const updateIdentify = (data: updataIdentParam) => {
  return http.post<any>(Api.updateIdentifyApi, data, { noLoading: true })
}

/**
 * @name 短信验证码获取
 */
export const sendCodeApi = (data: { phone: string; type?: number }) => {
  return http.post<any>(Api.sendCodeApi, data, { noLoading: true })
}


/**
 * @name 修改密码
 */
export const passwordUpdateApi = (data: any) => {
  return http.post<any>(Api.passwordUpdateApi, data, { noLoading: true })
}

/**
 * @name 修改密码
 */
export const updatePasswordApi = (data: any) => {
  return http.post<any>(Api.updatePasswordApi, data, { noLoading: true })
}

/**
 * @name 退出登录
 */
export const logoutApi = () => {
  return http.post<any>(Api.logoutApi, {}, { noLoading: true })
}

/**
 * @name 解绑定
 */
export const unbindImApi = () => {
  return http.post<any>(Api.unbindImApi, {}, { noLoading: true })
}

/**
 * @name 注册
 */
export const imRegisterApi = (data: {
  shareCode: string;
  imToken: string,
  typ?: number
}) => {
  return http.post<any>(Api.imRegisterApi, data, { noLoading: true })
}

/**
 * @name 注册
 */
export const bindPhoneApi = (data: {
  phone: string;
  code: string
}) => {
  return http.post<any>(Api.bindPhoneApi, data, { noLoading: true })
}

/**
 * @name 获取分享码的信息
 */
export const getShareInfoApi = (data: { shareCode: string }) => {
  return http.post<any>(Api.getShareInfoApi, data, { noLoading: true })
}

/**
 * @name 校验 shareCode 如果是老板直接创建
 */
export const checkCreateIdApi = (data: { shareCode: string; source?: string }) => {
  return http.post<any>(Api.checkCreateIdApi, data, { noLoading: true })
}


/**
 * @name 创建股东身份并创建集团
 */
export const createGroupApi = (data: { nickname: string, avatar: string, salaryDay: number, currencyId: number }) => {
  return http.post<any>(Api.createGroupApi, data, { noLoading: true })
}

/**
 * @name 设置有创建集团权限
 */
export const setGroupPermissionApi = (data: { shareCode: string }) => {
  return http.post<any>(Api.setGroupCreatePermissionApi, data, { noLoading: true })
}