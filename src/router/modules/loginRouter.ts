import type { RouteRecordRaw } from 'vue-router'
import stopWarn from '@/views/login/stopWarn.vue'
import { dealRouterModule } from '../config'
import Register from '@/views/login/register.vue'

const loginRouter: RouteRecordRaw[] = [
  {
    path: '/register',
    name: 'Register',
    meta: {
      title: '注册',
      headerTp: 'tab',
      noFooter: true
    },
    component: Register
  },
  {
    path: '/findPwd',
    name: 'FindPwd',
    meta: {
      title: '找回密码',
      headerTp: 'tab',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/modifyPwd.vue'))
  },
  {
    path: '/updatePwd',
    name: 'UpdatePwd',
    meta: {
      title: '设置新密码',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/updatePwd.vue'))
  },
  {
    path: '/modifySuccess',
    name: 'ModifySuccess',
    meta: {
      title: '修改成功',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/modifySuccess.vue'))
  },
  {
    path: '/setPwd',
    name: 'SetPwd',
    meta: {
      title: '设置密码',
      editTitle: '设置新密码',
      routeKey: 'type',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/setPwd.vue'))
  },
  {
    path: '/setInviteLink',
    name: 'SetInviteLink',
    meta: {
      title: '输入邀请码',
      titleObj: {
        '1': '新建组织',
        '2': '加入组织',
      },
      routeKey: 'type',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/setInviteLinkNew.vue'))
  },
  {
    path: '/setInfo',
    name: 'SetInfo',
    meta: {
      title: '填写资料',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/setInfo.vue'))
  },
  {
    path: '/setInviteLinkNew',
    name: 'SetInviteLinkNew',
    meta: {
      title: '输入邀请码',
      titleObj: {
        '1': '新建组织',
        '2': '加入组织',
      },
      routeKey: 'type',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/setInviteLinkNew.vue'))
  },
  {
    path: '/agreeInvite',
    name: 'AgreeInvite',
    meta: {
      title: '邀请加入',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/agreeInvite.vue'))
  },
  {
    path: '/intoChange',
    name: 'IntoChange',
    meta: {
      title: '邀请加入',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "login" */ '@/views/login/intoChange.vue'))
  },
  {
    path: '/stopWarn',
    name: 'StopWarn',
    meta: {
      title: '账号已停用',
      noFooter: true,
      bgColor: 'white'
    },
    component: stopWarn
  },
]

export default loginRouter