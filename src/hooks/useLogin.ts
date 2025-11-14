

import { useUserStore } from '@/stores/modules/user'
import { useGlobalData } from '@/hooks/useGlobalData'
import { useShareCodeLocal } from '@/utils/manageLocal'
import { usePageRoute } from '@/hooks/usePageRoute'
import { checkCreateIdApi } from '@/api/login'
import { ImAdapter } from "@/utils/im-adapter";

const useLogin = () => {
  const userStore = useUserStore()
  const { getLoginDate, setHomeId, getHomeId } = useGlobalData()
  const { setShareCode } = useShareCodeLocal()
  const { pushName, route } = usePageRoute()
  const isApp = ImAdapter.inApp()
  const initLoginDo = async () => {
    if (userStore.userInfo.homeNum === 0 && userStore.userInfo.isCanCreateHome) {
      pushName("IntoChange")
    } else {
      const homeId = getHomeId()
      if (homeId) {
        if (isApp && route.redirectedFrom && route.redirectedFrom.name) {
          pushName(route.redirectedFrom.name as string, route.redirectedFrom.query)
        } else {
          pushName('Home')
        }
      } else {
        await userStore.setHomeSimpleLs();
        // 兼容旧号登录的问题
        await getLoginDate()
        if (isApp && route.redirectedFrom && route.redirectedFrom.name) {
          pushName(route.redirectedFrom.name as string, route.redirectedFrom.query)
        } else {
          pushName('Home')
        }
      }
    }
  }

  //用户登录完毕后
  const afterLoginHandle = async (res: any, shareCode: string) => {
    userStore.setToken(res.data?.token)
    if (res.data.lastHomeId) {
      setHomeId(res.data.lastHomeId)
    }
    await getLoginDate()
    sessionStorage.clear()
    // if (shareCode) {
    //   checkCreateIdApi({ shareCode }).then(res => {
    //     if (res.code === 0) {
    //       setShareCode(shareCode)
    //     }
    //     initLoginDo()
    //   })
    // } else {
    //   initLoginDo()
    // }
    if(shareCode){
      setShareCode(shareCode)
    }
    initLoginDo()
  }

  return {
    afterLoginHandle,
    initLoginDo
  }
}

export {
  useLogin
}