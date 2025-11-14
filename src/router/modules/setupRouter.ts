import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const setupRouter: RouteRecordRaw[] = [
  {
    path: '/bindingTel',
    name: 'BindingTel',
    meta: {
      title: '绑定手机',
      headerTp: 'tab',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/setup/bindTel.vue'))
  },
  {
    path: '/personalInfo',
    name: 'PersonalInfo',
    meta: {
      title: '个人资料',
      headerTp: 'tab',
      noFooter: true,
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/setup/personalInfo.vue'))
  },
  {
    path: '/personalInfoEdit',
    name: 'PersonalInfoEdit',
    meta: {
      title: '编辑资料',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/setup/personalInfoEdit.vue'))
  },
  {
    path: '/shareApp',
    name: 'ShareApp',
    meta: {
      title: '邀请好友使用系统',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/setup/shareApp.vue'))
  },
  {
    path: '/familyAcc',
    name: 'FamilyAcc',
    meta: {
      title: '子账户管理',
      headerTp: 'tab',
      noFooter: true,
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "familyAccManage" */ '@/views/familyAccManage/index.vue'))
  },
  {
    path: '/familyAdd',
    name: 'FamilyAdd',
    meta: {
      title: '添加子账户',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "familyAccManage" */ '@/views/familyAccManage/add.vue'))
  },
  {
    path: '/famiDetails',
    name: 'FamiDetails',
    meta: {
      title: '子账户资料',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "familyAccManage" */ '@/views/familyAccManage/details.vue'))
  },
  {
    path: '/famiEdit',
    name: 'FamiEdit',
    meta: {
      title: '编辑子账户资料',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "familyAccManage" */ '@/views/familyAccManage/editDetails.vue'))
  },
  {
    path: '/jobManage',
    name: 'PosManage',
    meta: {
      title: '职务管理',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "jobManage" */ '@/views/jobManage/index.vue'))
  },
  {
    path: '/jobAdd',
    name: 'JobAdd',
    meta: {
      title: '添加职务',
      editTitle: '编辑职务',
      routeKey: 'id',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "jobManage" */ '@/views/jobManage/add.vue'))
  },
  {
    path: '/costManage',
    name: 'CostManage',
    meta: {
      title: '消费分类',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "costManage" */ '@/views/costManage/indexNew.vue'))
  },
  {
    path: '/costAdd',
    name: 'CostAdd',
    meta: {
      title: '添加消费分类',
      editTitle: '编辑消费分类',
      routeKey: 'id',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "costManage" */ '@/views/costManage/add.vue'))
  },
  {
    path: '/costSecAdd',
    name: 'CostSecAdd',
    meta: {
      title: '新建二级分类',
      editTitle: '编辑二级分类',
      routeKey: 'id',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "costManage" */ '@/views/costManage/addSec.vue'))
  },
  {
    path: '/accountCenter',
    name: 'AccountCenter',
    meta: {
      title: '账号安全',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/setup/accountCenter.vue'))
  },
  {
    path: '/carManage',
    name: 'CarManage',
    meta: {
      title: '车辆管理',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/carManage/index.vue'))
  },
  {
    path: '/handleCar',
    name: 'HandleCar',
    meta: {
      title: '添加车辆',
      editTitle: '编辑车辆',
      routeKey: 'id',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/carManage/handleCar.vue'))
  },
  {
    path: '/carDetails',
    name: 'CarDetails',
    meta: {
      title: '车辆详情',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/carManage/details.vue'))
  },
]

export default setupRouter