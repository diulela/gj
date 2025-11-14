import dayjs from 'dayjs'
import { ref, reactive, computed } from 'vue'
import { applyDetailsApi } from '@/api/home'
import { useI18n } from '@/hooks/useI18n'
import { useRoute } from 'vue-router'
import { useHkToast } from '@/hooks/useHkToast'
import { baseImgUrl } from '@/api/config'
import { expenseTypeLsApi, carLicLsApi } from '@/api/set'
import { getScheduleByTagApi } from '@/api/schedule'
import { usePageRoute } from '@/hooks/usePageRoute';
import { useUserStore } from '@/stores/modules/user'
import { UserIdentity } from '@/enum/configEnum'

const usePayDetails = () => {
  const { t } = useI18n()
  const route = useRoute()
  const { pageErrComeBack, getRoute } = usePageRoute()
  const { hkMessage } = useHkToast()
  const userStore = useUserStore()
  const { query: { intoHomeId } } = getRoute()
  const feeSecTypePopRef = ref<any>(null)
  const carNoPopRef = ref<any>(null)
  const fetchScheduleLoading = ref<boolean>(false)
  let { id } = route.query
  const fileList = ref<any[]>([]);
  // 二级分类列表
  const optionsSecData = ref<any[]>([])
  // 车辆列表
  const carNoOptions = ref<any[]>([])
  // 日程列表
  const scheduleOptions = ref<any[]>([])
  const carTimeSelectRef = ref<any>(null)
  const noPermission = ref<boolean>(false);
  const controlStatus = reactive({
    type: 0, // 控制费用类型 0 普通类型 1 车辆维保
    carSecTp: 0 // 车辆维保二级分类控制 1 保险 2 国检 3 保养 4 维修
  })
  const applyInfo = reactive({
    name: {
      type: 'text',
      value: ''
    },
    price: {
      type: 'number',
      value: 0
    },
    homeName: {
      type: 'text',
      value: ''
    },
    feeType: {
      type: 'text',
      value: '',
    },
    secFeeType: {
      type: 'text',
      value: ''
    },
    client: {
      type: 'text',
      value: ''
    },
    time: {
      type: 'dayjs',
      value: 0
    },
    address: {
      type: 'text',
      value: ''
    },
    carTime: {
      type: 'time',
      value: 0
    },
    desc: '',
    currency: '',
    carNo: '',
    status: 0,
    typ: 0,
    photo: [] as string[],
    auditIdentifyName: '',
    reason: '',
    startTime: 0 as any,
    endTime: 0 as any,
    payTime: 0,
    expenseTypeId: 0,
    identifyType: 0,
    homeId: 0,
    identifyId: 0,
    clientId: 0,
    expenseDetailId: 0,
    wbCarTime: 0 as any,
    carKm: null as any,
    expenseTyp: 0,
    carNoId: 0,
    updateResult: '',
    applicationId: null,
    modifyResult: '',
    scheduleId: 0,
    scheduleTitle: '',
  })
  const isStaffMySelf = computed(() => {
    return applyInfo.identifyId === +(userStore.userInfo.identifyId as any) && [UserIdentity.STAFF, UserIdentity.MANAGER].includes(userStore.userInfo.identifyType)
  })
  const successToUpdateInfo = ref<any>(JSON.parse(JSON.stringify(applyInfo)))
  const feeType = computed<any>(() => ({
    1: t('base.payTxt'),
    2: t('base.useCarTxt', { pre: t('base.startTxt') }),
    3: t('base.useCarTxt', { pre: t('base.endTxt') }),
    4: t('base.imprestfbTxt'),
    5: t('base.applyImprestTxt'),
    6: t('base.sdImprestTxt'),
    7: t('base.shImprestTxt'),
    8: t('base.shedImprestTxt'),
  }))
  const createUpDataData = (data: any) => {
    const obj: any = {}
    obj.name = {
      type: 'text',
      value: data.identifyName
    }
    obj.price = {
      type: 'number',
      value: data.amount
    }
    obj.homeName = {
      type: 'text',
      value: data.homeName
    }
    obj.address = {
      type: 'text',
      value: data.address
    }
    obj.carTime = {
      type: 'time',
      value: data.useCarTime
    }
    obj.feeType = {
      type: 'text',
      value: data.expenseType
    }
    obj.secFeeType = {
      type: 'text',
      value: data.expenseDetailTitle
    }
    obj.client = {
      type: 'text',
      value: data.client
    }
    obj.time = {
      type: 'dayjs',
      value: data.applicationTime
    }
    obj.desc = data.remark
    obj.typ = data.typ
    obj.currency = data.currency
    obj.status = data.status
    obj.photo = data.photos.map((item: any) => baseImgUrl + item)
    obj.auditIdentifyName = data.auditIdentifyName
    obj.reason = data.reason,
      obj.startTime = data.startTime
    obj.endTime = data.endTime
    obj.payTime = data.applicationTime
    obj.expenseTypeId = data.expenseTypeId
    obj.identifyType = data.identifyType
    obj.homeId = data.homeId
    obj.identifyId = data.identifyId
    obj.clientId = data.clientId
    obj.value = data.photos.map((item: any) => ({ url: baseImgUrl + item, baseUrl: item }))
    obj.carNo = data.licensePlate
    obj.expenseDetailId = data.expenseDetailId
    obj.wbCarTime = data.expenseDetailId === 1 ? data.insuranceTime : data.expenseDetailId === 2 ? data.motTime : data.lastMaintenanceTime
    obj.carKm = data.lastMaintenanceKilometers || ''
    obj.expenseTyp = data.expenseTyp
    obj.carNoId = data.carId
    obj.updateResult = data.updateResult || ''
    obj.modifyResult = data.modifyResult || ''
    successToUpdateInfo.value = obj
  }
  const getApplyDetails = (obj: {
    doFun?: any,
    successFun?: any
  } = {}) => {
    applyDetailsApi({
      applicationId: id as any,
      homeId: intoHomeId
    }).then(res => {
      if (res.code === 0) {
        applyInfo.name = {
          type: 'text',
          value: res.data.identifyName
        }
        applyInfo.price = {
          type: 'number',
          value: res.data.amount
        }
        applyInfo.homeName = {
          type: 'text',
          value: res.data.homeName
        }
        applyInfo.address = {
          type: 'text',
          value: res.data.address
        }
        applyInfo.carTime = {
          type: 'time',
          value: res.data.useCarTime
        }
        applyInfo.feeType = {
          type: 'text',
          value: res.data.expenseType
        }
        applyInfo.secFeeType = {
          type: 'text',
          value: res.data.expenseDetailTitle
        }
        applyInfo.client = {
          type: 'text',
          value: res.data.client
        }
        applyInfo.time = {
          type: 'dayjs',
          value: res.data.applicationTime
        }
        applyInfo.desc = res.data.remark
        applyInfo.typ = res.data.typ
        applyInfo.currency = res.data.currency
        applyInfo.status = res.data.status
        applyInfo.photo = res.data.photos.map(item => baseImgUrl + item)
        applyInfo.auditIdentifyName = res.data.auditIdentifyName
        applyInfo.reason = res.data.reason,
          applyInfo.startTime = res.data.startTime
        applyInfo.endTime = res.data.endTime
        applyInfo.payTime = res.data.applicationTime
        applyInfo.expenseTypeId = res.data.expenseTypeId
        applyInfo.identifyType = res.data.identifyType
        applyInfo.homeId = res.data.homeId
        applyInfo.identifyId = res.data.identifyId
        applyInfo.clientId = res.data.clientId
        fileList.value = res.data.photos.map(item => ({ url: baseImgUrl + item, baseUrl: item }))
        applyInfo.carNo = res.data.licensePlate
        applyInfo.expenseDetailId = res.data.expenseDetailId
        applyInfo.wbCarTime = res.data.expenseDetailId === 1 ? res.data.insuranceTime : res.data.expenseDetailId === 2 ? res.data.motTime : res.data.lastMaintenanceTime
        applyInfo.carKm = res.data.lastMaintenanceKilometers || ''
        applyInfo.expenseTyp = res.data.expenseTyp
        applyInfo.carNoId = res.data.carId
        applyInfo.updateResult = res.data.updateResult || ''
        applyInfo.applicationId = res.data.applicationId as any
        applyInfo.modifyResult = res.data.modifyResult || ''
        applyInfo.scheduleTitle = res.data.scheduleTitle || ''
        applyInfo.scheduleId = res.data.scheduleId || 0
        controlStatus.type = res.data.expenseTyp
        if (res.data.status === 7 && res.data.successToUpdateInfo) {
          createUpDataData(res.data.successToUpdateInfo)
        }
        if (applyInfo.expenseTyp === 1) {
          controlStatus.carSecTp = res.data.expenseDetailId
          getCarNoLs(applyInfo.homeId)
        }
        if (res.data.scheduleId) {
          getScheduleLs(applyInfo.payTime * 1000)
        }
        obj.successFun && obj.successFun(res.data)
      } else if (res.code === 4) {
        noPermission.value = true
      } else {
        hkMessage(res.msg)
        pageErrComeBack(res.code)
      }
      obj.doFun && obj.doFun()
    }).catch(err => {
      hkMessage(err)
      obj.doFun && obj.doFun()
    })
  }
  const getSecClassily = (homeId: any, pid: any) => {
    if (!pid) {
      return
    }
    expenseTypeLsApi({ homeId, expenseTypeId: pid }).then(res => {
      if (res.code === 0) {
        optionsSecData.value = res.data.list.map(item => ({
          value: item.id,
          text: item.title
        }))
      } else {
        hkMessage(res.msg)
      }
    })
  }
  const getCarNoLs = (homeId: any) => {
    carLicLsApi({ homeId }).then(res => {
      if (res.code === 0) {
        const list = res.data.list.map(item => ({
          value: item.carId,
          text: item.licensePlate
        }))
        carNoOptions.value = list.length ? [{ list }] : []
      } else {
        hkMessage(res.msg)
      }
    })
  }
  const showFeeSecTypeModal = () => {
    feeSecTypePopRef.value.taggleVisible(true)
  }
  const showCarNoModal = () => {
    carNoPopRef.value.taggleVisible(true)
  }
  // 一级分类选择
  const changeSelect = (val: any[]) => {
    applyInfo.feeType.value = val?.[0].text
    applyInfo.expenseTypeId = val?.[0].value
    controlStatus.type = val?.[0].type
    getSecClassily(applyInfo.homeId, val?.[0].value)
    applyInfo.secFeeType.value = ''
    applyInfo.expenseDetailId = 0
    controlStatus.carSecTp = 0
  }
  // 二级分类选择
  const changeSecSelect = (val: any[]) => {
    applyInfo.secFeeType.value = val?.[0].text
    applyInfo.expenseDetailId = val?.[0].value
    if (controlStatus.type === 1) {
      controlStatus.carSecTp = val?.[0].value
    }
  }
  // 选择分类
  const changeCostTp = (val: any) => {
    console.log("-----changeCostTp-----", val);
    if (val.fValue) {
      applyInfo.feeType.value = val.fText;
      applyInfo.expenseTypeId = val.fValue;
      applyInfo.secFeeType.value = val.text;
      applyInfo.expenseDetailId = val.value;
    } else {
      applyInfo.secFeeType.value = '';
      applyInfo.expenseDetailId = 0;
      applyInfo.feeType.value = val.text;
      applyInfo.expenseTypeId = val.value;
    }
    controlStatus.carSecTp = 0;
    // 日程关联相关操作
    // applyInfo.scheduleId = 0;
    // applyInfo.scheduleTitle = "";

    controlStatus.type = val.fTyp;
    if (val.fTyp === 1) {
      getCarNoLs(userStore.userInfo.homeId)
    } else if (val.typ === 2) {
      controlStatus.type = val.typ;
      getScheduleLs(applyInfo.payTime * 1000)
    }
    if (controlStatus.type === 1) {
      controlStatus.carSecTp = val.value;
      applyInfo.carTime.value = 0;
      applyInfo.carKm = "";
    }
  };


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

  const changeCarSelect = (val: any) => {
    applyInfo.carNo = val?.text
    applyInfo.carNoId = val?.value
  }
  const changeCarTimeVal = (date: string[]) => {
    applyInfo.wbCarTime = Math.floor((new Date(`${date[0]}-${date[1]}-${date[2]}`)).getTime() / 1000)
  }
  const showCarTimeSelect = () => {
    carTimeSelectRef.value.taggleVisible()
  }
  const updataCurrId = (updataId: any) => {
    id = updataId
  }
  const carKmformatter = (value: string) => `${parseInt((value.replace(/[^0-9.,]/g, ''))) || ''}`;
  return {
    applyInfo,
    fileList,
    baseImgUrl,
    feeType,
    feeSecTypePopRef,
    carNoPopRef,
    optionsSecData,
    carNoOptions,
    scheduleOptions,
    fetchScheduleLoading,
    carTimeSelectRef,
    controlStatus,
    successToUpdateInfo,
    isStaffMySelf,
    noPermission,
    carKmformatter,
    getApplyDetails,
    getSecClassily,
    getCarNoLs,
    showFeeSecTypeModal,
    changeSelect,
    changeSecSelect,
    changeCarSelect,
    showCarNoModal,
    changeCarTimeVal,
    showCarTimeSelect,
    updataCurrId,
    changeCostTp,
    getScheduleLs,
  }
}

export {
  usePayDetails
}