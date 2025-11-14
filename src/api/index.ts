import axios from 'axios'
import type {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios'
import { checkStatus, LOGIN_URL, message } from './helper/checkStatus'
import { baseUrl } from './config'
// import { showFullScreenLoading, tryHideFullScreenLoading } from '@/config/serviceLoading'
import { ResultEnum } from '@/enum/httpEnum'
import { useUserStore } from '@/stores/modules/user'
import { useConfigStore } from '@/stores/modules/config';
import { ImAdapter } from '@/utils/im-adapter'
import { imLoginApi } from '@/api/login'
import { useHkToast } from '@/hooks/useHkToast'
import router from '@/router'
import { setLinkParams, doLinkHref } from '@/router/config'
import { useThrottleFn } from '@vueuse/core'
import { useGlobalData } from '@/hooks/useGlobalData'
import { useClearStore } from '@/hooks/useClearStore'


const noTokenApi = [
  '/api/account/register',
  '/api/account/register/im',
  '/api/account/login',
  '/api/account/password/update',
  '/api/account/login/im',
  '/api/account/send/code',
  '/api/account/check/code',
  '/api/account/phone/check',
  '/api/country/list',
  '/api/currency/list',
  '/api/log/save'
]

export interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _id?: any
  noLoading?: boolean
  noErrMes?: boolean
  isQl?: boolean
}
export interface CustomAxiosResponse extends AxiosResponse {
  config: CustomAxiosRequestConfig
  _id?: any
  code?: number
  msg?: string
}
export interface ResultData<T = any> {
  _id: string
  data: T
  code: number
  msg: string
}
const axiosConfig = {
  // 默认地址请求地址
  baseURL: baseUrl,
  // 超时时间
  timeout: ResultEnum.TIMEOUT as number,
  // 跨域时候允许携带凭证
  withCredentials: false,
}
let witeInitArr: any[] = []
let isDoRefresh = false
let isapp = ImAdapter.inApp();
class RequestHttp {
  service: AxiosInstance
  public constructor(config: AxiosRequestConfig) {
    this.service = axios.create(config)
    /**
     * @description 请求拦截器
     * 客户端发送请求 -> [请求拦截器] -> 服务器
     * token校验(JWT) : 接受服务器返回的 token,存储到 vuex/pinia/本地储存当中
     */
    this.service.interceptors.request.use(
      (config: CustomAxiosRequestConfig) => {
        config.noLoading = true
        const userStore = useUserStore()
        config.headers.set('Accept-Language', `zh-TW`)
        if (!config.noLoading)
          config.noLoading = false

        // 当前请求不需要显示 loading，在 api 服务中通过指定的第三个参数: { noLoading: true } 来控制
        // config.noLoading || showFullScreenLoading()
        // 设置 token
        if (
          config.headers
          && typeof config.headers.set === 'function'
          && userStore.token
          && !config.isQl
        )
          config.headers.set('Authorization', `Bearer ${userStore.token}`)
        if (!userStore.token && !noTokenApi.includes(config.url as any) && isapp) {
          return Promise.reject({ code: 401, message: 'void token' })
        }
        return config
      },
      (error: AxiosError) => {
        message.error(error.message, 2)
        return Promise.reject(error)
      },
    )
    const blockerHandle = () => {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(true)
        }, 500)
      })
    }
    /**
     * @description 响应拦截器
     *  服务器换返回信息 -> [拦截统一处理] -> 客户端JS获取到信息
     */
    this.service.interceptors.response.use(
      async (response: any) => {
        const { data } = response
        data._id = response.config._id
        const userStore = useUserStore()
        const configStore = useConfigStore()
        const { clearStoreAll } = useClearStore()
        // tryHideFullScreenLoading()
        if (data.error) {
          // 全局错误信息拦截 返回 error 直接提示错误信息
          !response.config.noErrMes && message.error(data.error.message, 2)
          // 登录失效
          if (data.code === 401 || data.error.code === 304009) {
            if (!isapp) {
              userStore.setToken('')
              router.replace(LOGIN_URL)
              userStore.$reset()
              configStore.$reset()
              clearStoreAll()
              await blockerHandle()
            } else {
              // setLinkParams()
            }
          }
          return Promise.reject(data.error)
        }
        if (data.code === 401) {
          if (!isapp) {
            userStore.setToken('')
            await blockerHandle()
            router.replace(LOGIN_URL)
            userStore.$reset()
            configStore.$reset()
            clearStoreAll()
          }else{
            // setLinkParams()
          }
          return Promise.reject(data)
        }

        if (data.code === 20006) {
          if (!isapp) {
            userStore.setToken('')
            await blockerHandle()
            router.replace(LOGIN_URL)
            userStore.$reset()
            configStore.$reset()
            localStorage.clear()
          } else {
            setLinkParams()
          }
          return Promise.reject(data)
        }

        if (data.code === 20001) {
          message.error('你的身份不存在', 2)
          return Promise.reject(data.msg)
        }
        // 请求成功
        return data
      },
      async (error: AxiosError) => {
        const { response }: { response?: AxiosResponse } = error
        const userStore = useUserStore()
        const configStore = useConfigStore()
        const { clearStoreAll } = useClearStore()
        if (response?.data.code === 401) {
          if (!isapp) {
            userStore.$reset()
            configStore.$reset()
          }
        }
        if (error?.code as any === 401) {
          if (!isapp) {
            userStore.setToken('')
            await blockerHandle()
            router.replace(LOGIN_URL)
            userStore.$reset()
            configStore.$reset()
            clearStoreAll()
          }
        }
        if ((error?.config as any)?.maxCount > 1) {
          return Promise.reject(error)
        }
        // tryHideFullScreenLoading()
        // 请求超时 && 网络错误单独判断，没有 response
        if (error.message.includes('timeout'))
          message.error('请求超时！请您稍后重试', 2)
        if (error.message.includes('Network Error'))
          message.error('网络错误！请您稍后重试', 2)

        // 根据服务器响应的错误状态码，做不同的处理
        if (response)
          checkStatus(response.status)
        // // 服务器结果都没有返回(可能服务器错误可能客户端断网)，断网处理:可以跳转到断网页面
        // if (!window.navigator.onLine)
        //   router.replace('/500')

        return Promise.reject(error)
      },
    )
  }

  // 401 刷新token机制
  async refreshToken() {
    const userStore = useUserStore()
    const openuid = window.localStorage.getItem('openuid')
    const { hkMessage } = useHkToast()
    const { getLoginDate } = useGlobalData()
    let imToken: any = null
    if(openuid){
      imToken = openuid
    }else{
      imToken = await ImAdapter.dologin("family");
    }
    imLoginApi({
      imToken,
      typ: 1
    }).then(async res=>{
      if(res.code === 0){
        if(res.data?.token){
          userStore.setToken(res.data?.token)
          await getLoginDate()
          doLinkHref()
        }
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      isDoRefresh = false
    })
  }
  /**
   * @description 常用请求方法封装
   */
  get<T>(url: string, params?: object, _object = {}, trycount = 0): Promise<ResultData<T>> {
    return this.service.get(url, { params, ..._object })
  }

  post<T>(url: string, params?: object | string, _object: { await?: number, [key: string]: any } = {}, maxCount = 5, firDoPromise: any = {}): Promise<ResultData<T>> {
    // return this.service.post(url, params, _object)
    const _this = this
    const { getHomeId } = useGlobalData()
    if (!(params as any).requestTime) {
      (params as any).requestTime = new Date().getTime()
    }
    const VERSION = import.meta.env.VITE_VERSION;
    const homeId = getHomeId()
    if (homeId && !(params as any)?.homeId) {
      (params as any).homeId = homeId
    }
    (params as any).version = VERSION
    const _now = Date.now()
    return new Promise((resolve, reject) => {
      // @ts-ignore
      this.service.post(url, params, { ..._object, maxCount }).then(res => {
        const _fn = () => {
          firDoPromise.resolve ? firDoPromise.resolve(res as any) : resolve(res as any)
        }
        try {
          if (_object.await && _now - _object.await > 0) {
            setTimeout(() => {
              _fn()
            }, _object.await)
          } else {
            _fn()
          }
        } catch (error) {
          _fn()
        }
      }).catch(err => {
        const openuid = window.localStorage.getItem('openuid')
        if(err.code === 401 && ( isapp || openuid )){
          if (maxCount <= 0) {
            firDoPromise.reject?.(typeof err === 'string' ? err : (err.msg))
          } else {
            // witeInitArr.push([url, params, {..._object, maxCount: 0}, 0, { resolve, reject }])
            // if(!isDoRefresh){
            //   isDoRefresh = true
            //   _this.refreshToken()
            // }
            useThrottleFn(() => {
              if (!isDoRefresh) {
                setLinkParams()
                // isDoRefresh = true
                // _this.refreshToken()
              }
            }, 300)()
          }
        } else {
          if (err.message?.includes('timeout') || err.code === 401) {
            maxCount = 0
          }
          if (!firDoPromise.resolve) {
            firDoPromise.resolve = resolve
            firDoPromise.reject = reject
          }
          maxCount <= 0 ? firDoPromise.reject?.(typeof err === 'string' ? err : (err.msg)) : _this.post(url, params, { ..._object, maxCount }, maxCount - 1, firDoPromise)
        }

      })
    })
  }

  put<T>(url: string, params?: object, _object = {}): Promise<ResultData<T>> {
    return this.service.put(url, params, _object)
  }

  delete<T>(url: string, params?: any, _object = {}): Promise<ResultData<T>> {
    return this.service.delete(url, { params, ..._object })
  }

  download(url: string, params?: object, _object = {}): Promise<BlobPart> {
    return this.service.post(url, params, { ..._object, responseType: 'blob' })
  }

  uploadFile<T>(url: string, formData?: object, _object = {}): Promise<ResultData<T>> {
    return this.service.post(url, formData, { ..._object, headers: { "Content-Type": "multipart/form-data" } })
  }
}

export default new RequestHttp(axiosConfig)
