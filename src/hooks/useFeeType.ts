import dayjs from 'dayjs'
import { ref, onMounted, computed } from 'vue'
import { useGlobalData } from '@/hooks/useGlobalData'
import { expenseTypeLsApi, carLicLsApi } from '@/api/set'
import { getScheduleByTagApi } from '@/api/schedule'
import { useHkToast } from '@/hooks/useHkToast';
import { useUserStore } from '@/stores/modules/user'

const useFeeType = (abortController?: AbortController) => {
  const feeTypePopRef = ref<any>(null)
  const orgPopRef = ref<any>(null)
  const consignerPopRef = ref<any>(null)
  const carNoRef = ref<any>(null)
  const groupMemberRef = ref<any>(null)
  const groupAllMemberRef = ref<any>(null)
  const fetchScheduleLoading = ref<boolean>(false)
  // 一级分类列表
  const optionsData = ref<any[]>([])
  // 主体
  const orgData = ref<any[]>([])
  // 指派人
  const consignerData = ref<any[]>([])
  // 车辆列表
  const carNoOptions = ref<any[]>([])
  // 集团所有成员
  const groupMember = ref<any[]>([])
  // 集团所有成员(包含管理员/业主/子账号)
  const groupAllMember = ref<any[]>([])
  // 日程列表
  const scheduleOptions = ref<any[]>([])
  const userStore = useUserStore()
  const homeId = computed(() => {
    return userStore.userInfo?.homeId || 0
  })
  const { hkMessage } = useHkToast()
  const {
    getPopCostType,
    getMemberList,
    getAllMemberList,
  } = useGlobalData()
  const showFeeTypeModal = () => {
    feeTypePopRef.value.taggleVisible(true)
  }
  const showOrgModal = () => {
    orgPopRef.value.taggleVisible(true)
  }
  const showConsignerModal = (id: any) => {
    if (id) {
      consignerPopRef.value.taggleVisible(true)
    } else {
      hkMessage('请先选择主体')
    }
  }
  const showCarNoModal = () => {
    carNoRef.value.taggleVisible(true)
  }
  const showGroupMemberModal = () => {
    groupMemberRef.value.taggleVisible(true)
  }

  const showGroupAllMemberModal = () => {
    groupAllMemberRef.value.taggleVisible(true)
  }
  const getGroupManager = async (id: number, tp: number) => {
    // consignerData.value = await getGroupManagerApi(id, tp)
  }

  const shareholderList = computed(() => {
    return consignerData.value.filter((item) => item.value === 1)
  })

  const getCarNoLs = (abortController?: AbortController) => {
    carLicLsApi({ homeId: homeId.value }, abortController).then(res => {
      if (res.code === 0) {
        const list = res.data.list.map(item => ({
          ...item,
          value: item.carId,
          text: item.licensePlate,
          icon: item.photo
        }))
        carNoOptions.value = list.length ? [{ list }] : []
      } else {
        hkMessage(res.msg)
      }
    })
  }

  /**
   * @name 获取某日日程列表
   * @param day 日期 或 时间毫秒
   */
  const getScheduleLs = (day: string | number) => {
    fetchScheduleLoading.value = true
    getScheduleByTagApi({
      startTime: dayjs(day).startOf('day').unix(),
      endTime: dayjs(day).endOf('day').unix(),
    }).then(res => {
      if (res.code === 0) {
        const list = res.data.list.map(item => ({
          ...item,
          startTime: item.startTime * 1000,
          endTime: item.endTime * 1000,
          value: item.id,
          text: item.title,
        }))
        scheduleOptions.value = list
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      fetchScheduleLoading.value = false
    })
  }

  /**
   * @name 获取所有成员列表(包含管理员)
   */
  const getGroupMember = async (abortController?: AbortController) => {
    let list = await getMemberList(abortController)
    groupMember.value = list.length ? [{ list }] : []
  }

  /**
   * @name 获取所有成员列表(包含管理员/业主/子账号)
   */
  const getGroupAllMember = async () => {
    let list = await getAllMemberList()
    groupAllMember.value = list.length ? [{ list }] : []
  }

  const refreshPopCostType = async (abortController?: AbortController) => {
    optionsData.value = await getPopCostType(homeId.value, abortController)

  }

  onMounted(async () => {
    refreshPopCostType(abortController)
    // orgData.value = await getGroupAndChildAll()
  })
  return {
    homeId,
    feeTypePopRef,
    orgPopRef,
    consignerPopRef,
    carNoRef,
    groupMemberRef,
    groupAllMemberRef,
    optionsData,
    orgData,
    consignerData,
    carNoOptions,
    scheduleOptions,
    fetchScheduleLoading,
    groupMember,
    groupAllMember,
    shareholderList,
    showFeeTypeModal,
    showOrgModal,
    getGroupManager,
    showConsignerModal,
    getCarNoLs,
    getGroupMember,
    showCarNoModal,
    showGroupMemberModal,
    getGroupAllMember,
    showGroupAllMemberModal,
    refreshPopCostType,
    getScheduleLs
  }
}

export {
  useFeeType
}