import router from '@/router'
import { defineAsyncComponent } from 'vue'
import { useVersion } from '@/hooks/useVersion'
import { logSaveApi } from '@/api/global'
import { useUserStore } from '@/stores/modules/user'
import { LOGIN_URL } from '@/api/helper/checkStatus'
import RouterLoadingMiddle from '@/components/RouterLoadingMiddle.vue'

export const QL_LOGIN_URL: string = '/qlAuth'


export const pclgRedirect: () => void = () => {
  console.log(window.location)
  const { pathname, search } = window.location
  router.replace({
    path: LOGIN_URL,
    query: { redirect: pathname + search }
  })
}

export const setLinkParams: () => void = () => {
  console.log('----setLinkParams-----')
  const { pathname, search } = window.location
  window.localStorage.setItem('linkInfoHref', pathname + search)
  router.replace(QL_LOGIN_URL)
}

export const doLinkHref: () => void = () => {
  const linkInfoHref: any = window.localStorage.getItem('linkInfoHref')
  window.localStorage.removeItem('linkInfoHref')
  if (linkInfoHref) {
    if (linkInfoHref === QL_LOGIN_URL) {
      router.replace('/home')
    } else {
      router.replace(linkInfoHref)
    }
  } else {
    router.replace('/home')
  }
  console.log('-----linkInfoHref-----', linkInfoHref)
}

export const dealRouterModule = (promiseRouterModule: Promise<any>) => {
  return new Promise((resolve, reject) => {
    // promiseRouterModule
    //   .then(raw => {
    //     // 把真正的页面组件再包一层 loading
    //     const AsyncComp = defineAsyncComponent({
    //       loader: () => Promise.resolve(raw.default || raw),
    //       loadingComponent: () => import('@/components/RouterLoadingMiddle.vue'),
    //       delay: 200,
    //     })
    //     resolve(AsyncComp)   // 给路由一个“组件选项”
    //   })
    //   .catch(err => {
    //     const userStore = useUserStore()
    //     logSaveApi({
    //       id: userStore.userInfo?.identifyId,
    //       nickname: userStore.userInfo?.nickname,
    //       message: String(err)
    //     })
    //     reject(err)
    //   })
    const AsyncComp = defineAsyncComponent({
      loader: () => promiseRouterModule,
      loadingComponent: RouterLoadingMiddle,
      delay: 0,
    })
    resolve(AsyncComp)   // 给路由一个“组件选项”
  })
}