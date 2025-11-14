<script lang="ts" setup>
  import { ref, computed, reactive, onMounted, inject } from 'vue'
  import { useI18n } from '@/hooks/useI18n';
  import NewsItem from '@/views/news/components/NewsItem.vue';
  import { useHkToast } from '@/hooks/useHkToast'
  import { staffNewsApi } from '@/api/home'
  import { readAllApi } from '@/api/news'
  import { getImprestState } from '@/utils'
  import { usePageRoute } from '@/hooks/usePageRoute';
  import HeaderTit from '@/layout/HeaderTit.vue';
  import { usePageLoading } from '@/hooks/usePageLoading'
  import { useLoading } from '@/hooks/useLoading'

  const { t } = useI18n()
  const downRefreshRef = ref<any>(null)
  const { hkMessage } = useHkToast()
  const { pushName } = usePageRoute()
  const dataList = ref<any>([])
  const readAllRef = ref<any>(null)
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
    // {
    //   text: t('base.screen.news.start'),
    //   value: 2
    // }, 
    {
      text: t('base.screen.news.end'),
      value: 3
    }, 
    // {
    //   text: t('base.screen.news.imprest'),
    //   value: 4
    // }, 
    // {
    //   text: t('base.screen.news.modify'),
    //   value: 5
    // }
  ]))
  const screenVal = ref({
    text: t('base.screen.news.all'),
    value: 0
  })
  const { pageLoading, endPageLoading } = usePageLoading({})
  const { showLoading, closeLoading } = useLoading()
  const changeSelect = (val: any) => {
    screenVal.value = val
    pagination.page = 1
    showLoading()
    getList(closeLoading)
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
      cb && cb()
    })
  }
  const gotoPage = (data: any) => {
    window.sessionStorage.setItem('news', JSON.stringify({
      time: pagination.curTime,
      news: screenVal.value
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
  const readAllTaggle = () => {
    readAllRef.value.taggleDialog(true)
  }
  const confirmReadAll = () => {
    readAllApi().then(res=>{
      if(res.code === 0){
        getList()
        hkMessage('已成功标记所有消息')
        readAllRef.value.taggleDialog(false)
      }else{
        hkMessage(res.msg)
      }
    })
  }
  onMounted(()=>{
    const newsStorage = window.sessionStorage.getItem('news')
    if(newsStorage){
      pagination.curTime = JSON.parse(newsStorage).time
      screenVal.value = JSON.parse(newsStorage).news
      window.sessionStorage.removeItem('news')
    }
    getList(endPageLoading)
  })
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="消息">
        <!-- <template #rightContent>
          <div class="news-header-read-btn hk-flex hk-items-center" @click="readAllTaggle">
            <span>标记已读</span>
          </div>
        </template> -->
      </HeaderTit>
    </template>
    <template #headerScreen>
      <div class="news-main-content sf-news-main">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <div class="screen-item">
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
            </div>
            <div class="screen-item">
              <MonthSelect :isAll="pagination.curTime===0?true:false" :value="pagination.curTime" @onTimeChange="selectTime" />
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #default>
      <div class="news-main-content sf-news-main hk-pt-104">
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
      <ConfrimPopAgain 
        ref="readAllRef" 
        popClass="short-tips-pop" 
        :customFooter="true"
        @onConfirm="confirmReadAll"
      >
        <div class="short-tips-dialog">
          <div class="pd-dialog-content">标记所有消息为已读？</div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
.news-minw-168 {
  min-width: 168px;
}

.news-main-content {
  &.sf-news-main{
    .screen-box{
      .screen-item{
        width: 50%;
      }
    }
  }
  .screen-box {
    .screen-item {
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
.news-header-read-btn{
  font-size: 12px;
  color: #fff;
}
</style>