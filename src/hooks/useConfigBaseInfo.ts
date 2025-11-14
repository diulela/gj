
import { computed, onMounted, ref, reactive, inject, onActivated, onUnmounted, onDeactivated } from 'vue'
import { useUserStore } from '@/stores/modules/user'
import { useConfigStore } from '@/stores/modules/config'
import { useI18n } from '@/hooks/useI18n'
import { useRoute } from 'vue-router'
import { useHkToast } from '@/hooks/useHkToast'
import { simpleMemberLsApi, peopleLsApi, expenseTypeLsApi, carLicLsApi } from '@/api/set'
import { usePromise } from '@/hooks/usePromise'
import { useGlobalData } from '@/hooks/useGlobalData'

const useConfigBaseInfo = (obj: any) => {
  const { t } = useI18n()
  const { isStaff } = usePromise()
  const route = useRoute()
  const { hkMessage } = useHkToast()
  const { getCostType } = useGlobalData()
  // const { homeId, fee, stfId } = route.query
  let homeId = route.query?.homeId
  let fee = route.query?.fee
  let stfId = route.query?.stfId
  let pageType = route.query?.pageTp
  // const endPageLoading:any = inject('endPageLoading')
  const isInitialLoad = ref<boolean>(true)
  const pageLoading = ref<boolean>(true)
  const endPageLoading = () => {
    pageLoading.value = false
  }
  const userStore = useUserStore()
  const configStore = useConfigStore()
  // 按年/月筛选
  const curValue = ref(2)
  const hTabData = computed(()=>([{
    title: t('base.tabs.monthBill'),
    value: 2
  },{
    title: t('base.tabs.yearBill'),
    value: 1
  }]))
  // 出车
  const carTabData = computed(()=>([{
    title: t('base.tabs.monthCar'),
    value: 2
  },{
    title: t('base.tabs.yearCar'),
    value: 1
  }]))
  // 备用金
  const imprestTabData = computed(()=>([{
    title: '月预支',
    value: 2
  },{
    title: '年预支',
    value: 1
  }]))
  // 成员
  const staffOption = ref([{
    text: t('base.screen.allStaff'),
    value: 0
  }])
  // 人员
  const memberOption = ref([{
    text: '人员',
    value: 0
  }])
  // 费用
  const feeOption = ref([{
    text: t('base.screen.allType'),
    value: 0,
    type: 0
  }])
  // 二级费用
  const feeSecOption = ref([{
    text: '二级费用',
    value: 0
  }])
  // 车牌
  const carNoOption = ref([{
    text: '车牌',
    value: 0
  }])
  // 家庭
  const homeSelectData = ref<any[]>([
    // {
    //   text: t('base.screen.home.all'),
    //   value: 0
    // }
  ])
  const screenVal = reactive({
    home: {
      text: t('base.screen.home.all'),
      value: 0
    },
    staff: {
      text: t('base.screen.allStaff'),
      value: 0
    },
    type: {
      text: t('base.screen.allType'),
      value: 0,
      type: 0
    },
    member: {
      text: '人员',
      value: 0
    },
    secType: {
      text: '二级费用',
      value: 0
    },
    carNo: {
      text: '车牌',
      value: 0
    }
  })
  const getMemberList = () => {
    return new Promise((resolve, reject)=>{
      simpleMemberLsApi({
        homeId: screenVal.home.value
      }).then(res=>{
        if(res.code === 0){
          const arr = res.data.list.map(item => ({
            text: item.nickname,
            value: item.identifyId
          }))
          memberOption.value = [memberOption.value[0], ...arr]
          // const stfVal = memberOption.value.filter(item => item.value === +(stfId as any))
          // if(stfVal.length){
          //   screenVal.member = stfVal[0]
          // }
          resolve(true)
        }else{
          reject()
        }
      }).catch(err=>{
        reject()
      })
    })
  }
  const getStaffList = () => {
    return new Promise((resolve, reject)=>{
      const params: any = {
        homeId: screenVal.home.value
      }
      if(pageType==='3'){
        params.identifyType = 4
      }
      peopleLsApi(params).then(res=>{
        if(res.code === 0){
          const arr = res.data.list.map(item => ({
            text: item.nickname,
            value: item.identifyId
          }))
          staffOption.value = [staffOption.value[0], ...arr]
          // const stfVal = staffOption.value.filter(item => item.value === +(stfId as any))
          // if(stfVal.length){
          //   screenVal.staff = stfVal[0]
          // }
          resolve(true)
        }else{
          reject()
        }
      }).catch(err=>{
        reject()
      })
    })
  }
  // 获取一级分类
  const getFeeOption = async (homeId: any) => {
    const feeLs: any[] = await getCostType(homeId)
    feeOption.value = [...[{
      text: t('base.screen.allType'),
      value: 0,
      type: 0
    }], ...feeLs, ...[{
      text: '已删除类型',
      value: -1,
      type: 0
    },{
      text: '作废单',
      value: -2,
      type: 0
    }]]
  }
  // 获取二级分类
  const getSecClassily = (homeId: any, pid: number) => {
    if(!pid){
      feeSecOption.value = [
        {
          text: '二级费用',
          value: 0
        }
      ]
      return 
    }
    return new Promise((resolve, reject)=>{
      expenseTypeLsApi({ homeId, expenseTypeId: pid }).then(res=>{
        if(res.code === 0){
          const secTypeLs = res.data.list.map(item=>({
            value: item.id,
            text: item.title
          }))
          feeSecOption.value = [
            {
              text: '二级费用',
              value: 0
            },
            ...secTypeLs
          ]
          resolve(true)
        }else{
          hkMessage(res.msg)
          resolve(false)
        }
      }).catch(()=>{
        resolve(false)
      })   
    })
    
  }
  // 获取车牌
  const getCarNoLs = (homeId: any) => {
    carLicLsApi({homeId}).then(res=>{
      if(res.code === 0){
        const carNoLs = res.data.list.map(item=>({
          value: item.carId,
          text: item.licensePlate
        }))
        carNoOption.value = [
          {
            text: '车牌',
            value: 0
          },
          ...carNoLs
        ]
      }else{
        hkMessage(res.msg)
      }
    })
  }
  const initPage = async () => {
    await userStore.setHomeSimpleLs()
    const homeList:any[] = userStore.homeSimple
    homeSelectData.value = homeList
    const sticDetailsSession = window.sessionStorage.getItem('statisticDetails')
    let sticDetailsSessionObj = null
    if(sticDetailsSession){
      sticDetailsSessionObj = JSON.parse(sticDetailsSession)
    }
    // if(!sticDetailsSessionObj?.home){
    //   await getFeeOption(homeSelectData.value?.[0]?.value)
    // }
    
    if(sticDetailsSession){
      const sticDetailsSessionObj = JSON.parse(sticDetailsSession)
      if(sticDetailsSessionObj.home){
        screenVal.home = sticDetailsSessionObj.home
      }else{
        const homeVal = homeSelectData.value.filter(item => item.value === +(homeId as any))
        if(homeVal.length){
          screenVal.home = homeVal[0]
        }else{
          screenVal.home = homeSelectData.value[0]
        }
      }
      await getFeeOption(screenVal.home?.value)
      if(sticDetailsSessionObj.fee){
        screenVal.type = sticDetailsSessionObj.fee
      }else{
        const feeVal = feeOption.value.filter(item => item.value === +(fee as any))
        if(feeVal.length){
          screenVal.type = feeVal[0]
        }else{
          screenVal.type = feeOption.value[0]
        }
      }
      getSecClassily(screenVal.home?.value, screenVal.type?.value)
      if(sticDetailsSessionObj.secType){
        screenVal.secType = sticDetailsSessionObj.secType
      }else{
        screenVal.secType = {
          text: '二级费用',
          value: 0
        }
      }
      getCarNoLs(screenVal.home?.value)
      if(sticDetailsSessionObj.carNo){
        screenVal.carNo = sticDetailsSessionObj.carNo
      }else{
        screenVal.carNo = {
          text: '车牌',
          value: 0
        }
      }
    }else{
      const homeVal = homeSelectData.value.filter(item => item.value === +(homeId as any))
      if(homeVal.length){
        screenVal.home = homeVal[0]
      }else{
        screenVal.home = homeSelectData.value[0]
      }
      await getFeeOption(screenVal.home?.value)
      const feeVal = feeOption.value.filter(item => item.value === +(fee as any))
      if(feeVal.length){
        screenVal.type = feeVal[0]
      }else{
        screenVal.type = feeOption.value[0]
      }
      await getSecClassily(screenVal.home?.value, screenVal.type?.value)
      screenVal.secType = {
        text: '二级费用',
        value: 0
      }
      getCarNoLs(screenVal.home?.value)
    }
    
    if(pageType){
      if(!isStaff.value){
        try {
          let doApi = pageType==='1'?getMemberList:getStaffList
          await doApi()
          if(pageType==='1'){
            if(sticDetailsSession){
              const sticDetailsSessionObj = JSON.parse(sticDetailsSession)
              if(sticDetailsSessionObj.staff){
                screenVal.member = sticDetailsSessionObj.staff
              }else{
                const stfVal = memberOption.value.filter(item => item.value === +(stfId as any))
                if(stfVal.length){
                  screenVal.member = stfVal[0]
                }else{
                  screenVal.member = memberOption.value[0]
                }
              }
            }else{
              const stfVal = memberOption.value.filter(item => item.value === +(stfId as any))
              if(stfVal.length){
                screenVal.member = stfVal[0]
              }else{
                screenVal.member = memberOption.value[0]
              }
            }
          }else{
            if(sticDetailsSession){
              const sticDetailsSessionObj = JSON.parse(sticDetailsSession)
              if(sticDetailsSessionObj.staff){
                screenVal.staff = sticDetailsSessionObj.staff
              }else{
                const stfVal = staffOption.value.filter(item => item.value === +(stfId as any))
                if(stfVal.length){
                  screenVal.staff = stfVal[0]
                }else{
                  screenVal.staff = staffOption.value[0]
                }
              }
            }else{
              const stfVal = staffOption.value.filter(item => item.value === +(stfId as any))
              if(stfVal.length){
                screenVal.staff = stfVal[0]
              }else{
                screenVal.staff = staffOption.value[0]
              }
            }
          }
          
        } catch (error) {
          
        }
      }
    }
    window.sessionStorage.removeItem('statisticDetails')
    if(obj.loadList){
      await obj.loadList()
      endPageLoading()
    }
  }
  onActivated(()=>{
    if(!isInitialLoad.value){
      console.log('----onActivated----', curValue.value)
      const sticDetailsSession: any = window.sessionStorage.getItem('statisticDetails')
      const currhomeId = route.query?.homeId
      const currfee = route.query?.fee
      const currstfId = route.query?.stfId
      const currPageTp: any = route.query?.pageTp
      // 对比路由的参数是不是 一样  不一样loading
      if(currhomeId!==homeId||currfee!==fee||currstfId!==stfId){
        pageLoading.value = true
      }
      // 对比选择的数据是不是和入参一样  不一样loading
      if(!sticDetailsSession){
        if(currhomeId!==(screenVal.home?.value + '')||currfee!==(screenVal.type?.value + '')||(currstfId!==(screenVal.staff?.value + '')&&screenVal.staff?.value!==0)){
          pageLoading.value = true
        }
      }
      if(+currPageTp === 3){ 
        const sticDetailsSessionObj = JSON.parse(sticDetailsSession)
        if(sticDetailsSessionObj?.staff){
          if(screenVal.staff.value !== sticDetailsSessionObj.staff.value){
            pageLoading.value = true
          }
        }
      }
      homeId = currhomeId
      fee = currfee
      stfId = currstfId
      pageType = currPageTp
      initPage()
    }
  })
  onMounted(async ()=>{
    // const homeList: any[] = await userStore.getSimpleHomeLs
    console.log('----onMounted----')
    initPage()
  })
  onUnmounted(()=>{
    console.log('----onUnmounted----')
    isInitialLoad.value = false
  })
  onDeactivated(()=>{
    console.log('----onDeactivated----')
    isInitialLoad.value = false
  })
  return {
    hTabData,
    carTabData,
    imprestTabData,
    homeSelectData,
    feeOption,
    screenVal,
    curValue,
    staffOption,
    memberOption,
    pageLoading,
    feeSecOption,
    carNoOption,
    getMemberList,
    getStaffList,
    getFeeOption,
    getSecClassily,
    getCarNoLs
  }
}


export {
  useConfigBaseInfo
}