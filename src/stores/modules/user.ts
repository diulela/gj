import { defineStore } from 'pinia'
import piniaPersistConfig from '@/config/piniaPersist'
import { getUserInfo } from '@/api/login'
import { accountFindHomeApi, homeLsSimpleApi, surplusResource } from '@/api/home'
import { untreatedNum } from '@/api/news'
import { useRouter } from 'vue-router'
import { useGlobalData } from "@/hooks/useGlobalData";
import { useShareCodeLocal } from "@/utils/manageLocal";

export const useUserStore = defineStore({
  id: 'user',
  state: () => ({
    token: '',
    userInfo: {} as {
      // 头像
      avatar: string;
      /** 在职状态  1: 在职， 2:离职，3:待入职 */
      // status: 1 | 2 | 3;
      /** 身份类型  1、老板/业主 2、子账号  3、管理员（管家）  4 成员（员工） */
      identifyType: 1 | 2 | 3 | 4;
      identifyId?: number
      /** 用户昵称 */
      nickname?: string;
      /** 是否有日程权限 */
      schedulePermission?: boolean;
      /** 当前家的背景图 */
      homeBackground?: string;
      /** 是否有车辆编辑权限 */
      carPermission?: boolean
      /** 当前家的id */
      homeId: number
      [key: string]: any
    },
    showNickNameTip: false,
    config: [],
    homeSimpleStatus: false,
    /** 集团列表  */
    homeSimple: [] as any,
    surplusRes: {} as any,
    notifyNum: 0,
    untreatedAmountNum: 0,
    untreatedNum: 0,
    untreatedSelfNum: 0,
    untreatedLeaveNum: 0,
    untreatedPayNum: 0,
    untreatedScheduleNum: 0,
    proJoinHome: [] as any[],
    appVersion: import.meta.env.VITE_VERSION,
    waitDealMsg: {} as any
  }),
  getters: {
    async getUserInfo(): Promise<any> {
      if (!Object.keys(this.userInfo).length) {
        await (this as any).setUserIdent()
      }
      return this.userInfo
    },
    async getGreateFirHomeTime(): Promise<any> {
      if (!this.userInfo.hasOwnProperty('firstCreateHomeTime')) {
        await (this as any).setUserIdent()
      }
      return this.userInfo.firstCreateHomeTime
    },
    async getUseInfoHomeNum(): Promise<any> {
      if (!this.userInfo.hasOwnProperty('homeNum')) {
        await (this as any).setUserIdent()
      }
      return this.userInfo.homeNum
    },
    async getSimpleHomeLs(): Promise<any> {
      // if(!this.homeSimple.length){
      //   await (this as any).setHomeSimpleLs()
      // }
      await (this as any).setHomeSimpleLs()
      return this.homeSimple
    },
    async getSurplusRes(): Promise<any> {
      // if(!Object.keys(this.surplusRes).length){
      //   await (this as any).putSurplusRes()
      // }
      await (this as any).putSurplusRes()
      return this.surplusRes
    },
    async getNotifyNum(): Promise<any> {
      await (this as any).putNotifyNum()
      return {
        notifyNum: this.notifyNum,
        untreatedAmountNum: this.untreatedAmountNum,
        untreatedSelfNum: this.untreatedSelfNum,
        untreatedLeaveNum: this.untreatedLeaveNum,
        untreatedPayNum: this.untreatedPayNum,
      }
    },
  },
  actions: {
    // 设置 token
    setToken(token: string) {
      this.token = token
    },
    // 设置用户信息
    setUserInfo(userInfo: any) {
      this.userInfo = userInfo
    },
    // 设置系统配置
    setConfig(config: any[]) {
      // this.config = config
    },
    setAppVersion(val: any) {
      this.appVersion = val
    },
    setProJoinHome(val: any[]) {
      this.proJoinHome = val
    },
    setHomeBackground(val: string) {
      if (!val) return
      this.userInfo.homeBackground = val
    },
    // 获取系统配置
    async setUserIdent(abortController?: AbortController) {
      try {
        const { getShareCode } = useShareCodeLocal()
        const shareCode = getShareCode()
        const param: Record<string, any> = {}
        if (shareCode) {
          param.shareCode = shareCode
        }
        console.log('----获取用户信息参数-----', abortController)
        const res = await getUserInfo(param, abortController)
        if (res.code === 0) {
          this.setUserInfo(res.data)
          return true
        }
      } catch (error) {
        console.log('----获取用户信息失败-----', error)
      }
    },
    async setHomeSimpleLs(abortController?: AbortController) {
      try {
        const { getHomeId, setHomeId } = useGlobalData()
        const res = await accountFindHomeApi({}, abortController)
        if (res.code === 0) {
          const arr: any[] = res.data.list.map((item: any) => ({
            ...item,
            text: item.nickname,
            value: item.homeId,
            avatar: item.avatar
          }))
          this.homeSimple = arr || []
          this.homeSimpleStatus = true
          if (arr.length) {
            const homeId = getHomeId()
            if (!homeId) {
              setHomeId(arr[0].value)

              this.setUserInfo({
                ...this.userInfo,
                homeId: arr[0].value,
                homeName: arr[0].text,
                homeBackground: arr[0].background
              })
            } else {
              const home = arr.find(item => item.value === +homeId)
              if (!home) {
                setHomeId(arr[0].value)

                this.setUserInfo({
                  ...this.userInfo,
                  homeId: arr[0].value,
                  homeName: arr[0].text,
                  homeBackground: arr[0].background
                })
              } else {
                this.setUserInfo({
                  ...this.userInfo,
                  homeId: home.value,
                  homeName: home.text,
                  homeBackground: home.background
                })
              }
            }
          }
        }
      } catch (error) {
        console.log('----homeLsSimpleApi-----', error)
      }
    },
    async putSurplusRes() {
      try {
        const res = await surplusResource({ homeId: this.userInfo.homeId })
        if (res.code === 0) {
          this.surplusRes = res.data
        }
      } catch (error) {
        console.log('----surplusResource-----', error)
      }
    },
    async putNotifyNum(abortController?: AbortController) {
      try {
        await new Promise((resolve, reject) => {
          setTimeout(() => {
            resolve(true)
          }, 100)
        })
        const res = await untreatedNum({}, abortController)
        if (res.code === 0) {
          this.notifyNum = res.data.unReadNum
          this.untreatedAmountNum = res.data.untreatedAmountNum
          this.untreatedSelfNum = res.data.untreatedSelfNum
          this.untreatedLeaveNum = res.data.untreatedLeaveNum
          this.untreatedPayNum = res.data.untreatedPayNum
          this.untreatedNum = res.data.untreatedNum
          this.untreatedScheduleNum = res.data.untreatedScheduleNum
          this.waitDealMsg = res.data
        }
      } catch (error) {
        console.log('----getNotifyNum-----', error)
      }
    },
    updataReadNum(num: number) {
      this.notifyNum += num
    },
    clearReadNum() {
      this.notifyNum = 0;
    },
    updataAmountNum(num: number) {
      this.untreatedAmountNum += num
    },
    loginOut() {
      const router = useRouter()
      console.log('------router----', useRouter, router)
      // this.$reset()
      router.replace('/login')
    },
    setInforPwd() {
      this.userInfo.isSetPassword = true
    },
    updateUserInfo(key: string, value: any) {
      this.userInfo[key] = value
    }
  },
  persist: piniaPersistConfig('user', ['token', 'userInfo']),
})
