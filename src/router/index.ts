import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import HomeView from '@/views/home/home.vue'
import { useShareCodeLocal } from '@/utils/manageLocal'
import qlAuthPage from '@/views/login/qlAuth.vue'
import loginPage from '@/views/login/index.vue'
import { useGlobalData } from '@/hooks/useGlobalData'
import { dealRouterModule } from './config'
import { inHomeApi } from '@/api/home'
import { checkCreateIdApi } from "@/api/login";
import { useHkToast } from '@/hooks/useHkToast'



// meta {
//   headerTp: 'index' | 'tab' | 'other' // 头部类型
//   noFooter: boolean // 是否显示底部
//   title: string 头部标题
// }
const scrollBehavior = function scrollBehavior(to: any, from: any, savedPosition: any) {
  if (savedPosition) {
    // savedPosition 会在你使用浏览器前进或后退按钮时候生效
    // savedPosition: 会记录滚动条的坐标，点击"后退/前进" 时的记录值(x:?,y:?)
    return savedPosition;
  } else {
    return { x: 0, y: 0 }; // 期望滚动的位置
  }
};
const routeModuleList: any[] = [];
const modules = import.meta.glob('./modules/**/*.ts', {
  eager: true
});
Object.keys(modules).forEach((key) => {
  const mod = (modules[key] as any).default || {};
  const modList = Array.isArray(mod) ? [...mod] : [mod];
  routeModuleList.push(...modList);
});

const router = createRouter({
  history: import.meta.env.VITE_ROUTE_MODE === 'History' ? createWebHistory(import.meta.env.BASE_URL) : createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/Login'
    },
    {
      path: '/home',
      name: 'Home',
      meta: {
        headerTp: 'tab',
        keepAlive: true
      },
      component: HomeView
    },
    {
      path: '/login',
      name: 'Login',
      meta: {
        title: '',
        headerTp: 'tab',
        noFooter: true
      },
      component: loginPage
    },
    {
      path: '/qlAuth',
      name: 'QlAuth',
      meta: {
        title: '第三方授权登录',
        noFooter: true,
        headerTp: 'tab',
      },
      component: qlAuthPage
    },
    {
      path: '/workOvertime',
      name: 'WorkOvertime',
      meta: {
        title: '时长统计',
        noFooter: true,
        headerTp: 'tab',
      },
      component: () => dealRouterModule(import(/* webpackChunkName: "workOvertime" */ '../views/workOvertime/index.vue'))
    },
    {
      path: '/ceshi',
      name: 'ceshi',
      meta: {
        title: 'ceshi',
        noFooter: true,
        headerTp: 'tab',
      },
      component: () => dealRouterModule(import(/* webpackChunkName: "workOvertime" */ '@/views/test.vue'))
    },
    ...routeModuleList
  ],
  scrollBehavior,
})

/**
 * @description 路由拦截 beforeEach
 */
const noPreRouter: any = ['Login', 'Register', 'SetInfo']
const noTokenRouter: any = ['ImgReview']
router.beforeEach(async (to, from, next) => {
  const { setShareCode, getShareCode, removerShareCode } = useShareCodeLocal()
  const { setHomeId } = useGlobalData()
  const { hkMessage } = useHkToast()
  console.log('-----from-----', from)
  console.log('-----to-----', to)
  if (to.name === "Register") {
    if (to.query.shareCode) {
      setShareCode(to.query.shareCode as any)
    }
  }
  if (noTokenRouter.includes(to.name)) {
    next()
    return
  }
  const userStorage = window.localStorage.getItem('user');
  let token = '';
  if (userStorage) {
    token = JSON.parse(userStorage)?.token;
  }
  if (to.query.intoHomeId) {
    if (token) {
      const res = await inHomeApi({ homeId: to.query.intoHomeId as any })
      if (res.data.isInHome) {
        setHomeId(to.query.intoHomeId)
      }
    }
  }
  window.scrollTo(0, 0);
  if (!token) {
    if (['Login', 'Register'].includes(to.name as any)) {
      return next();
    } else {
      if (Object.is(to.path, '/Login')) {
        next();
        return
      }
      return next('/Login');
    }
  }
  if (to.name === 'QlAuth') {
    if (Object.is(to.path, '/qlAuth')) {
      next();
      return
    }
    return next('/qlAuth');
  }
  const userStore = useUserStore();
  try {
    const userInfo = await userStore.getUserInfo;
    if(userInfo.accountStatus===2){
      if (Object.is(to.path, '/stopWarn')) {
        next();
        return
      }
      return next('/stopWarn');
    }
    let sc: any = getShareCode()
    let scData = null
    if(sc){
      scData = await checkCreateIdApi({ shareCode: sc })
      if(scData.code!==0){
        removerShareCode()
        sc = null
        if(scData.msg){
          hkMessage(scData.msg)
        }
      }
    }
    if ((+userInfo.identifyId) === 0) {
      if (sc) {
        if(scData?.data?.identifyType === 0){
          if (Object.is(to.path, '/agreeInvite')) {
            next();
            return
          }
          return next('/agreeInvite');
        }
        else{
          if (Object.is(to.path, '/addOrganize')) {
            next();
            return
          }
          return next('/addOrganize');
        }
      } else {
        if (Object.is(to.path, '/setInviteLink')) {
          next();
          return
        }
        return next('/setInviteLink');
      }

    }
    else {
      if (userInfo.nickname) {
        if (sc) {
          // if(scData?.data?.identifyType === 0){
          //   if (Object.is(to.path, '/agreeInvite')) {
          //     next();
          //     return
          //   }
          //   return next('/agreeInvite?type=2');
          // }
          // else{
          //   if (Object.is(to.path, '/addOrganize')) {
          //     next();
          //     return
          //   }
          //   return next('/addOrganize');
          // }
          if (Object.is(to.path, '/agreeInvite')) {
            next();
            return
          }
          return next(userStore.userInfo.homeNum === 0?'/agreeInvite':'/agreeInvite?type=2');
        }
        if (userStore.userInfo.homeNum === 0&&!['AddOrganize', 'SetInviteLink'].includes(to.name as string)) {
          // if(userStore.userInfo.isCanCreateHome){
          //   if (Object.is(to.path, '/addOrganize')) {
          //     next();
          //     return
          //   }
          //   return next('/addOrganize');
          // }else{
          //   if (Object.is(to.path, '/setInviteLink')) {
          //     next();
          //     return
          //   }
          //   return next('/setInviteLink');
          // }
          if (Object.is(to.path, '/intoChange')) {
            next();
            return
          }
          return next('/intoChange');
        }
        if (to.name === 'Home') {
          // if (+userInfo.identifyType === 3) {
          //   return next('/hkIndex');
          // } else 
          if (+userInfo.identifyType === 4) {
            return next('/staffHome');
          } else {
            return next(); // 确保只有一个next调用
          }
        } else {
          if (noPreRouter.includes(to.name)) {
            if (Object.is(to.path, '/home')) {
              next();
              return
            }
            return next('/home');
          }
          return next();
        }
      } else {
        if (Object.is(to.path, '/setInfo')) {
          next();
          return
        }
        return next('/setInfo');
      }
    }
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return next(); // 在获取用户信息失败时跳转至首页或其他备用页面
  }
});

export default router
