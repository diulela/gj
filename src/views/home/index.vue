<script setup lang="ts">
  import { ref, reactive, onMounted, computed, inject, onActivated } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import HomeItem from './components/HomeItem.vue';
  import HeaderBox from '@/layout/header.vue'
  import HeaderTit from '@/layout/HeaderTit.vue'
  import { useHkToast } from '@/hooks/useHkToast'; 
  import { homeLsStatistics } from '@/api/home'
  import { usePageLoading } from '@/hooks/usePageLoading'
  import { useLoading } from '@/hooks/useLoading'

  defineOptions({
    name: "Home",
  });
  const router = useRouter()
  const dataList = ref<any>([])
  const { hkMessage } = useHkToast()
  const { showLoading, closeLoading } = useLoading()
  const downRefreshRef = ref<any>(null)
  const pagination = reactive({
    page: 1,
    pageSize: 4,
    total: 0,
    curTime: new Date().getTime()
  })
  const loadingFinish = computed(()=>{
    return pagination.page * pagination.pageSize >= pagination.total
  })
  const gotoDetails = (data: any) => {
    router.push({
      name: 'homeDetails',
      query: {
        homeId: data.id
      }
    })
  }
  const { pageLoading, endPageLoading } = usePageLoading({
    activeAction: initPage
  })
  const getList = (cb?: any) => {
    let pageNum = pagination.page
    homeLsStatistics({
      page: pagination.page,
      pageSize: pagination.pageSize,
      selectTime: Math.floor(pagination.curTime/1000)
    }).then(res => {
      if (res.code === 0) {
        const arr = res.data.list.map(item => ({
          title: item.nickname,
          currency: item.currency,
          pic: item.avatar,
          id: item.homeId,
          statistic: [{
            label: 'homeItem.payMoney',
            value: item.payMoney,
            type: 'price',
            haveInfoArrow: false,
            routeName: 'StatisticDetails',
            otherQuery: {
              homeId: item.homeId,
              qtime: pagination.curTime,
              pageTp: 1,
              fee: 0,
            },
            setSession: {
              time: pagination.curTime
            }
          },{
            label: 'homeItem.carTime',
            value: item.useCarTime,
            type: 'time',
            haveInfoArrow: false,
            routeName: 'StatisticDetails',
            otherQuery: {
              homeId: item.homeId,
              qtime: pagination.curTime,
              pageTp: 3,
              fee: 0,
            },
            setSession: {
              time: pagination.curTime
            }
          },{
            label: 'homeItem.carManage',
            value: item.carNum,
            type: 'text',
            haveInfoArrow: false,
            routeName: 'CarManage',
            otherQuery: {
              homeId: item.homeId,
              // qtime: pagination.curTime,
              // pageTp: 2,
              // fee: 0,
            },
            setSession: {
              time: pagination.curTime
            }
          },{
            label: 'homeItem.staffNum',
            value: item.employeesNum,
            type: 'people',
            haveInfoArrow: false,
            routeName: 'StaffManage',
            otherQuery: {
              homeId: item.homeId
            }
          }]
        }))
        if(pageNum === 1){
          if(arr.length === 1){
            gotoDetails({id: arr[0].id})
            window.sessionStorage.setItem('homeDetailsData', JSON.stringify({
              homeStatisticsInfo: (res.data as any).homeStatisticsInfo,
              payStatisticsInfo: (res.data as any).payStatisticsInfo,
              staffStatisticsList: (res.data as any).staffStatisticsList
            }))
          }
          dataList.value = arr
        }else{
          dataList.value.push(...arr)
        }
        pagination.total = res.data.total
      } else {
        hkMessage(res.msg)
      }
    }).finally(() => {
      downRefreshRef.value?.taggleRefreshState('isLoading', false)
      downRefreshRef.value?.taggleRefreshState('loading', false)
      cb && cb()
    })
  }
  const selectTime = (time: string) => {
    pagination.curTime = new Date(time).getTime()
    pagination.page = 1
    showLoading()
    getList(closeLoading)
  }
  const loadMoreData = () => {
    pagination.page++
    getList()
  }
  const refreshList = (cb?:any) => {
    pagination.page = 1
    getList(cb)
  }
  function initPage() {
    const pageSession = window.sessionStorage.getItem('toStatic')
    if(pageSession){
      pagination.curTime = JSON.parse(pageSession).time
      window.sessionStorage.removeItem('toStatic')
    }
    refreshList(endPageLoading)
  }
  onMounted(()=>{
    const pageSession = window.sessionStorage.getItem('toStatic')
    if(pageSession){
      pagination.curTime = JSON.parse(pageSession).time
      window.sessionStorage.removeItem('toStatic')
    }
    getList(endPageLoading)
  })

</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading" :isBg="true">
    <template #header>
      <div>
        <HeaderTit title="管家系统" :haveLiftEle="false"></HeaderTit>
        <HeaderBox @onSelectTime="selectTime" :timeValue="pagination.curTime">
          <template #title><span></span></template>
        </HeaderBox>
      </div>
    </template>
    <template #headerScreen>
      <SecondHeader :noScreen="true" />
    </template>
    <template #default>
      <div class="hk-pt-noScreen home-mian-content">
        <DownRefresh 
          ref="downRefreshRef" 
          :dataList="dataList" 
          :pagination="pagination"
          emptyTxt="欢迎使用，请先添加您的家~"
          emptyBtnTxt="添加组织" 
          @onLoad="loadMoreData" 
          @onRefresh="refreshList"
        >
          <template #default="{ data }">
            <HomeItem :data="data" @click="gotoDetails(data)">
              <!-- <span class="home-card-more">更多</span> -->
            </HomeItem>
          </template>
        </DownRefresh>
      </div>
      <HkNoHome />
    </template>
  </MainContainer>
</template>
<style lang="scss">
.home-mian-content {

  .home-card-more {
    font-size: 12px;
    color: #8C8C8C;
  }
}
</style>