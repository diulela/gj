import { computed, ref } from 'vue'
import { useUserStore } from '@/stores/modules/user'
import { UserIdentity } from '@/enum/configEnum'

const usePromise = () => {
  const userStore = useUserStore()
  const auth = computed(() => {
    return userStore.userInfo.identifyType
  })
  const isStaff = computed(() => {
    return auth.value === UserIdentity.STAFF
  })
  const isHk = computed(() => auth.value === UserIdentity.MANAGER)
  const isAdmin = computed(() => auth.value === UserIdentity.SUPER_ADMIN || auth.value === UserIdentity.ADMIN)
  const isSupperStockholder = computed(() => auth.value === UserIdentity.ADMIN)
  // const schedulePermission = computed(() => {
  //   return !!userStore.userInfo.schedulePermission || [UserIdentity.SUPER_ADMIN, UserIdentity.ADMIN, UserIdentity.MANAGER].includes(auth.value)
  // })
  const carPermission = computed(() => {
    return !!userStore.userInfo.carPermission || [UserIdentity.SUPER_ADMIN, UserIdentity.ADMIN, UserIdentity.MANAGER].includes(auth.value)
  })
  const getAddHandle = computed(() => {
    if (auth.value === 1) {
      return [{
        text: '添加成员',
        value: 'StaffAdd'
      }, {
        text: '添加管理员',
        value: 'HkAdd'
      }, {
        text: '添加组织',
        value: 'AddHome'
      }, {
        text: '分享系统',
        value: 'ShareApp'
      }]
    } else if (auth.value === 2) {
      return [{
        text: '添加成员',
        value: 'StaffAdd'
      }, {
        text: '添加管理员',
        value: 'HkAdd'
      }]
    } else {
      return [{
        text: '添加成员',
        value: 'StaffAdd'
      }]
    }
  })
  return {
    getAddHandle,
    auth,
    isStaff,
    isHk,
    isSupperStockholder,
    isAdmin,
    // schedulePermission,
    carPermission,
    userStore
  }
}


export {
  usePromise,
}