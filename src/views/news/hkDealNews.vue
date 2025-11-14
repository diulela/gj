<script lang="ts" setup>
  import { ref, computed, reactive, onMounted, inject } from 'vue'
  import { useI18n } from '@/hooks/useI18n';
  import NewsItem from '@/views/news/components/NewsItem.vue';
  import { useHkToast } from '@/hooks/useHkToast'
  import { staffNewsApi } from '@/api/home'
  import { getImprestState } from '@/utils'
  import { usePageRoute } from '@/hooks/usePageRoute';
  import { useLoading } from '@/hooks/useLoading'

  const { t } = useI18n()
  const downRefreshRef = ref<any>(null)
  const { hkMessage } = useHkToast()
  const { pushName } = usePageRoute()
  const { showLoading, closeLoading } = useLoading()
  const dataList = ref<any>([])
  const endPageLoading = inject('endPageLoading')
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0,
    curTime: 0,
    allPayMoney: 0,
    currency: ''
  })
  const optionsData = computed(() => ([
    {
      text: t('base.screen.news.all'),
      value: 0
    }, 
    {
      text: t('base.screen.news.pay'),
      value: 1
    },
    {
      text: t('base.screen.news.end'),
      value: 3
    }
  ]))
  const screenVal = ref({
    text: t('base.screen.news.all'),
    value: 0
  })
  const changeSelect = (val: any) => {
    screenVal.value = val
    pagination.page = 1
    getList()
  }
  const getList = (cb?: any) => {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      selectTime: Math.floor(pagination.curTime/1000),
      selectNotifyType: screenVal.value.value
    }
    staffNewsApi(params).then(res=>{
      if(res.code === 0){
        const arr = (res.data.list as any[]).map(item=>({
          id: item.applicationId,
          title: item.title,
          value: item.typ === 3?item.useCarTime:item.amount,
          type: item.typ === 1 ?'price':item.typ === 3 ?'time':'text',
          currencyType: item.currency,
          pic: item.identifyAvatar,
          applyState: item.status,
          active: false,
          homeName: item.homeName,
          identifyName: item.identifyName,
          applicationTime: item.applicationTime,
          status: item.status,
          endTime: item.endTime,
          startTime: item.startTime,
          typ: item.typ
        }))
        if(params.page === 1){
          dataList.value = arr
        }else{
          dataList.value.push(...arr)
        }
        pagination.total = res.data.total
        pagination.allPayMoney = res.data.allPayMoney
        pagination.currency = res.data.currency
      }else{
        hkMessage(res.msg)
      }
      
    }).finally(() => {
      downRefreshRef.value?.taggleRefreshState('isLoading', false)
      downRefreshRef.value?.taggleRefreshState('loading', false)
      cb&&cb()
    })
  }
  const gotoPage = (data: any) => {
    window.sessionStorage.setItem('hkDealNews', JSON.stringify({
      time: pagination.curTime,
    }))
    pushName('PayStfDetails', {
      id: data.id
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
    const newsStorage = window.sessionStorage.getItem('hkDealNews')
    if(newsStorage){
      pagination.curTime = JSON.parse(newsStorage).time
      window.sessionStorage.removeItem('hkDealNews')
    }
    getList(endPageLoading)
  })
</script>
<template>
  <MainContainer>
    <template #headerScreen>
      <div class="news-main-content">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <!-- <div class="screen-item">
              <HkPopover :options="optionsData" :value="screenVal.value" pannelClass="news-minw-168"
                placement="bottom-start" :offset="[0, 18]" :isSplitBorder="[0]" :isSelectState="true"
                @onChange="changeSelect">
                <template #taggleEle>
                  <div class="hk-flex hk-items-center">
                    <span class="news-select-value">{{ screenVal.text }}</span>
                    <SvgIcon iconClass="down-select-svg" size="9" color="#ffffff" />
                  </div>
                </template>
              </HkPopover>
            </div> -->
            <div class="screen-item">
              <MonthSelect :isAll="pagination.curTime===0?true:false" :value="pagination.curTime" @onTimeChange="selectTime" />
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <div class="news-main-content hk-pt-104">
      <div class="news-main-box">
        <DownRefresh ref="downRefreshRef" :dataList="dataList" :pagination="pagination" @onRefresh="refreshList" @onLoad="loadMoreData">
          <template #default="{ data }">
            <NewsItem :data="data" @click="gotoPage(data)">
              <template #examineState>
                <img class="msg-state-img" :src="getImprestState(data.status===3?'stfReject':'stfWaitUpd')" alt="" srcset="">
              </template>
            </NewsItem>
          </template>
        </DownRefresh>
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">
.news-minw-168 {
  min-width: 168px;
}

.news-main-content {
  .screen-box {
    .screen-item {
      width: 50%;
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .news-select-value {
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
  .msg-state-img {
    height: 36px;
    width: 36px;
    display: block;
  }
}
</style>