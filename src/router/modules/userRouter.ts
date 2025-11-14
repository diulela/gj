import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'
import UserCenter from '@/views/userCenter/index.vue'

const userRouter: RouteRecordRaw[] = [
    {
        path: '/userCenter',
        name: 'UserCenter',
        meta: {
            title: '设置',
            noFooter: false,
            keepAlive: true
        },
        component: UserCenter
    },
    {
        path: '/userCenter/userInfo',
        name: 'UserInfo',
        meta: {
            title: '个人资料',
            noFooter: true
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "userCenter" */ '@/views/userCenter/userInfo.vue'))
    },
    {
        path: '/userCenter/editUserInfo',
        name: 'EditUserInfo',
        meta: {
            title: '编辑个人资料',
            noFooter: true
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "userCenter" */ '@/views/userCenter/editUserInfo.vue'))
    },
    {
        path: '/userManage',
        name: 'UserManage',
        meta: {
            title: "人员管理",
            noFooter: true,
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "userManage" */ '@/views/userManage/index.vue'))
    },
]

export default userRouter