<script setup lang="ts">
  import { ref, onMounted, reactive, inject } from 'vue'
  import HeaderTit from '@/layout/HeaderTit.vue';
  import { useI18n } from '@/hooks/useI18n'
  import { useRoute } from 'vue-router'
  import PeopleItem from '@/components/PeopleItem.vue';
  import { usePageRoute } from '@/hooks/usePageRoute'
  import { useUserStore } from '@/stores/modules/user'
  import { staffLs } from '@/api/set'
  import { usePromise } from '@/hooks/usePromise'
  import { usePageLoading } from '@/hooks/usePageLoading'
  import AddHandle from '@/components/addHandle.vue'
  import { useLoading } from '@/hooks/useLoading'

  defineOptions({
    name: "StaffManage",
  });
  const { t } = useI18n()
  const { pushName } = usePageRoute()
  const route = useRoute()
  const downRefreshRef = ref<any>(null)
  const { pageLoading, endPageLoading } = usePageLoading({
    activeAction: async ()=>{
      await initPage()
      refreshList()
    }
  })
  const { showLoading, closeLoading } = useLoading()
  const userStore = useUserStore()
  const { auth } = usePromise()
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0,
  })
  const dataList = ref<any>([])
  const optionsData = ref<any[]>([{
    text: t('base.screen.home.all'),
    value: 0
  }])
  const screenVal = ref({
    text: t('base.screen.home.all'),
    value: 0
  })
  const changeSelect = (val: any) => {
    screenVal.value = val
    showLoading()
    refreshList()
  }
  const getList = (cb?: any) => {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      homeId: screenVal.value.value
    }
    staffLs(params).then(res=>{
      if(res.code===0){
        const arr = res.data.list.map(item=>({
          title: item.nickname,
          pic: item.avatar,
          job: item.duties,
          time: item.joinTime,
          homeName: item.homeName,
          id: item.identifyId,
          homeId: item.homeId,
          currency: item.currency,
          price: item.amount
        }))
        if(params.page === 1){
          dataList.value = arr
        }else{
          dataList.value.push(...arr)
        }
        pagination.total = res.data.total
      }
    }).finally(() => {
      downRefreshRef.value?.taggleRefreshState('isLoading', false)
      downRefreshRef.value?.taggleRefreshState('loading', false)
      cb&&cb()
      closeLoading()
    })
  }
  const loadMoreData = () => {
    pagination.page++
    getList()
  }
  function refreshList() {
    pagination.page = 1
    getList()
  }
  const goPageSetSession = (name: string, query?: any) => {
    pushName(name, query || {})
    window.sessionStorage.setItem('staffManage', JSON.stringify(screenVal.value))
  }
  async function initPage() {
    await userStore.setHomeSimpleLs()
    const { homeId } = route.query
    const homeList:any[] = await userStore.homeSimple
    if(auth===3){
      optionsData.value = homeList
      screenVal.value = homeList[0]
    }else{
      optionsData.value = [...[{
        text: t('base.screen.home.all'),
        value: 0
      }], ...homeList]
    }
    const pageSession = window.sessionStorage.getItem('staffManage')
    if(pageSession){
      screenVal.value = JSON.parse(pageSession)
      window.sessionStorage.removeItem('staffManage')
    }else{
      if(auth===3){
        return 
      }
      if(homeId){
        const currHome = optionsData.value.filter(item => item.value === +homeId)
        screenVal.value = currHome[0]
      }else{
        screenVal.value = {
          text: t('base.screen.home.all'),
          value: 0
        }
      }
    }
  }
  onMounted(async ()=>{
    // const homeList = await userStore.getSimpleHomeLs
    await initPage()
    getList(endPageLoading)
  })
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="t('base.header.staffManage')">
        <!-- <template #rightContent>
          <div class="staff-manage-header-btn hk-flex hk-items-center" @click="goPageSetSession('StaffAdd', { homeId: screenVal.value })">
            <span class="smh-mr-5">{{ t('base.addStaffTxt') }}</span>
            <SvgIcon iconClass="add-staff-icon" size="18" color="#ffffff" />
          </div>
        </template> -->
      </HeaderTit>
    </template>
    <template #headerScreen>
      <div class="staff-manage-box">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <div class="screen-item">
              <HkPopover :options="optionsData" :value="screenVal.value" pannelClass="saf-manage-minw-168"
                placement="bottom-start" :offset="[0, 18]" :isSplitBorder="optionsData.length>1?[0]:[]" :isSelectState="true"
                @onChange="changeSelect">
                <template #taggleEle>
                  <div class="hk-flex hk-items-center">
                    <!-- <span class="sm-select-value">{{ screenVal.text }}</span> -->
                    <SubstringTxt :txtCls="['sm-select-value']" :txtVal="screenVal.text" :subNum="10" />
                    <SvgIcon iconClass="down-select-svg" size="9" color="#ffffff" />
                  </div>
                </template>
              </HkPopover>
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #default>
      <div class="staff-m-main-box hk-pt-104">
        <DownRefresh ref="downRefreshRef" :dataList="dataList" :pagination="pagination" @onRefresh="refreshList" @onLoad="loadMoreData">
          <template #default="{ data }">
            <PeopleItem :existJob="true" :existHome="true" :existImp="true" :data="data" @click="goPageSetSession('StaffDetails', { id: data.id, homeId: data.homeId })" />
          </template>
        </DownRefresh>
      </div>
      <AddHandle @click="goPageSetSession('StaffAdd', { homeId: screenVal.value })" />
    </template>
  </MainContainer>
</template>
<style lang="scss">
  @use '@/assets/peopleManageItem.scss';
</style>