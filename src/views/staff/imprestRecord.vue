<script lang="ts" setup>
import { ref, computed, reactive, onMounted, inject } from 'vue'
import { useI18n } from '@/hooks/useI18n';
import { useRouter } from 'vue-router'
import NewsItem from '@/views/news/components/NewsItem.vue';
import HeaderTit from '@/layout/HeaderTit.vue';
import { getImprestState } from '@/utils'
import { staticImprestApi } from '@/api/statistic'
import { useUserStore } from '@/stores/modules/user'
import { useHkToast } from '@/hooks/useHkToast'
import { usePageRoute } from '@/hooks/usePageRoute'
import { useLoading } from '@/hooks/useLoading'

const { t } = useI18n()
const router = useRouter()
const { hkMessage } = useHkToast()
const { pushName } = usePageRoute()
const downRefreshRef = ref<any>(null)
const endPageLoading = inject('endPageLoading')
const dataList = ref<any>([])
const userStore = useUserStore()
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime()
})
const { showLoading, closeLoading } = useLoading()
const gotoPage = (data: any) => {
  window.sessionStorage.setItem('stfImprestRecord', JSON.stringify({
    time: pagination.curTime
  }))
  // router.push({
  //   name: 'StaffImpDetails',
  //   query: {
  //     id: data.id
  //   }
  // })
  pushName('NewsDetails', {
    id: data.id,
    tp: data.typ,
    pgTp: 1
  })
}
const getList = (cb?: any) => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    homeId: userStore.userInfo.homeId,
    selectTime: Math.floor(pagination.curTime/1000),
    selectTimeTyp: 2,
    identifyId: userStore.userInfo.identifyId,
    expenseTypeId: 0
  }
  staticImprestApi(params).then(res=>{
    if(res.code === 0){
      const arr = res.data.list.map(item=>({
        id: item.id,
        title: item.title,
        value: item.amount,
        type: 'price',
        currencyType: item.currency,
        pic: item.identifyAvatar,
        applyState: item.status,
        active: false,
        homeName: item.homeName,
        identifyName: item.identifyName,
        applicationTime: item.applicationTime,
        typ: item.typ
      }))
      if(params.page === 1){
        dataList.value = arr
      }else{
        dataList.value.push(...arr)
      }
      pagination.total = res.data.total
    }else{
      hkMessage(res.msg)
    }
  }).finally(() => {
    downRefreshRef.value?.taggleRefreshState('isLoading', false)
    downRefreshRef.value?.taggleRefreshState('loading', false)
    cb&&cb()
  })
}
const loadMoreData = () => {
  pagination.page++
  getList()
}
const refreshList = () => {
  pagination.page = 1
  getList()
}
const selectTime = (time: string) => {
  pagination.curTime = new Date(time).getTime()
  pagination.page = 1
  showLoading()
  getList(closeLoading)
}
onMounted(()=>{
  const sticDetailsSession = window.sessionStorage.getItem('stfImprestRecord')
  if(sticDetailsSession){
    const sticDetailsSessionObj = JSON.parse(sticDetailsSession)
    if(sticDetailsSessionObj.time){
      pagination.curTime = sticDetailsSessionObj.time
    }
  }
  getList(endPageLoading)
})
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit title="备用金记录" />
    </template>
    <template #headerScreen>
      <div class="imp-main-content">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <div class="screen-item">
              <MonthSelect @onTimeChange="selectTime" :value="pagination.curTime" />
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <div class="imp-main-content hk-pt-104">
      <div class="imp-main-box">
        <DownRefresh ref="downRefreshRef" :dataList="dataList" :pagination="pagination" @onRefresh="refreshList" @onLoad="loadMoreData">
          <template #default="{ data }">
            <NewsItem :exitBaseInfo="false" :data="data" :valColorClass="data.typ===7||data.typ===6?['val-color-yellow']:[]" @click="gotoPage(data)"></NewsItem>
          </template>
        </DownRefresh>
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">
.imp-minw-168 {
  min-width: 168px;
}

.imp-main-content {
  .screen-box {
    padding: 0 24px;
    .screen-item {
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .imp-select-value {
        font-size: 13px;
        line-height: 1.1;
        color: #fff;
        margin-right: 4px;
      }

      .month-select-value {
        font-size: 13px;
        font-weight: 400;
      }
    }
  }
  .imp-main-box{
    .msg-state-img {
      height: 36px;
      width: 36px;
      display: block;
    }
  }
}
</style>