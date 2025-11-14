<script setup lang="ts">
import { ref, onMounted, reactive, computed, inject } from 'vue'
import HeaderTit from '@/layout/HeaderTit.vue'
import { useRoute } from 'vue-router'
import BaseInfoItem from '@/components/BaseInfoItem.vue';
import { useI18n } from '@/hooks/useI18n'
import { notifyInfoApi } from '@/api/news'
import { applyDetailsApi } from '@/api/home'
import { useHkToast } from '@/hooks/useHkToast'
import { FormatPriceNum } from '@/utils'

const route = useRoute()
const { hkMessage } = useHkToast()
const { id } = route.query
const pageType = ref<any>(0)
const intoPageType = ref<any>(0)
const { t } = useI18n()
const endPageLoading = inject('endPageLoading')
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
  job: {
    type: 'text',
    value: ''
  },
  time: {
    type: 'dayjs',
    value: 0
  },
  audRes: {
    type: 'text',
    value: ''
  },
  reviewer: {
    type: 'text',
    value: ''
  },
  dealPeople: {
    type: 'text',
    value: ''
  },
  desc: '',
  currency: '',
  status: 0
})
const dealPeopleTxt = computed(()=>{
  if(pageType.value===1){
    return {
      name: '支出人',
      title: "",
      priceTxt: "金额",
      timeTxt: '时间'
    }
  }else if(pageType.value===2||pageType.value===3){
    return {
      name: '打卡人',
      title: "打卡",
      priceTxt: "",
      dealPeople: '委派人',
      timeTxt: '开始时间'
    }
  }else if(pageType.value===4){
    return {
      name: '申请人',
      title: "",
      priceTxt: "金额",
      dealPeople: '',
      timeTxt: '时间'
    }
  }else if(pageType.value===5){
    return {
      name: '划拨人',
      title: "划拨备用金",
      priceTxt: "划拨金额",
      dealPeople: '接收人',
      timeTxt: '时间'
    }
  }else if(pageType.value===6){
    return {
      name: '接收人',
      title: "收到备用金",
      priceTxt: "金额",
      dealPeople: '发放人',
      timeTxt: '时间'
    }
  }else if(pageType.value===7){
    return {
      name: '收回人',
      title: "收回备用金",
      priceTxt: "金额",
      dealPeople: '被收回人',
      timeTxt: '时间'
    }
  }else if(pageType.value===8){
    return {
      name: '被收回人',
      title: "备用金被收回",
      priceTxt: "金额",
      dealPeople: '收回人',
      timeTxt: '时间'
    }
  }else if(pageType.value===9){
    return {
      name: '发放人',
      title: "发放备用金",
      priceTxt: "金额",
      dealPeople: '接收人',
      timeTxt: '时间'
    }
  }else if(pageType.value===10){
    return {
      name: '姓名',
      title: "备用金用磬",
      priceTxt: "剩余金额",
      dealPeople: '',
      timeTxt: '时间'
    }
  }else{
    return {
      name: '姓名',
      title: "",
      priceTxt: "金额",
      dealPeople: '',
      timeTxt: '时间'
    }
  }
})
const getApplyDetails = (cb?: any) => {
  const api = intoPageType.value ? applyDetailsApi : notifyInfoApi
  const params:any = intoPageType.value ? {applicationId: id as any} : { notifyId: id as any }
  api(params).then(res=>{
    if(res.code===0){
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
      applyInfo.job = {
        type: 'text',
        value: res.data.identifyName
      }
      applyInfo.time = {
        type: 'dayjs',
        value: pageType.value===2||pageType.value===3?res.data.startTime:res.data.applicationTime
      }
      applyInfo.audRes = {
        type: 'text',
        value: res.data.status === 1?'待审核':res.data.status === 2?'通过':'拒绝'
      }
      applyInfo.reviewer = {
        type: 'text',
        value: res.data.auditIdentifyName
      }
      applyInfo.dealPeople = {
        type: 'text',
        value: intoPageType.value===1?res.data.auditIdentifyName:res.data.client
      }
      applyInfo.desc = res.data.remark
      applyInfo.currency = res.data.currency
      applyInfo.status = res.data.status
    }else{
      hkMessage(res.msg)
    }
  }).finally(()=>{
    cb && cb()
  })
}

onMounted(()=>{
  intoPageType.value = Number(route.query.pgTp||0)
  getApplyDetails(endPageLoading)
  pageType.value = Number(route.query.tp)
})
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="dealPeopleTxt.title"></HeaderTit>
    </template>
    <div class="imprest-details-box container-setPx">
      <BaseInfoItem :label="dealPeopleTxt.name" :valData="applyInfo.name" />
      <BaseInfoItem v-if="pageType!==2&&pageType!==3" :label="dealPeopleTxt.priceTxt">
        <div style="font-weight: 500;">{{ FormatPriceNum(applyInfo.price.value) }} {{applyInfo.currency}}</div>
      </BaseInfoItem>
      <BaseInfoItem :label="t('base.belongHomeTxt')" :valData="applyInfo.homeName" />
      <BaseInfoItem v-if="pageType!==10" :label="dealPeopleTxt.dealPeople" :valData="applyInfo.dealPeople" />
      <BaseInfoItem :label="dealPeopleTxt.timeTxt" :valData="applyInfo.time" />
      <div v-if="[2, 5, 6, 7, 8, 9].includes(pageType)&&applyInfo.desc" class="imprest-info-item">
        <div class="imprest-info-title">{{ t('base.descTxt') }}</div>
        <div class="imprest-info-desc">{{ applyInfo.desc }}</div>
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">

.imprest-details-box {
  // padding-top: 60px;
  // min-height: 100vh;
  background-color: #fff;

  .imprest-details-btn {
    margin-top: 16px;
  }

  .pd-reject-btn-box {
    margin-top: 68px;
  }
}

.imprest-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0D0D0D;
    text-align: center;
  }
}

.imprest-details-reject-dialog,
.imprest-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}

.imprest-info-item{
  padding: 16px 0;
  .imprest-info-title{
    font-size: 13px;
    font-weight: 500;
    color: #0D0D0D;
  }
  .imprest-info-desc{
    margin-top: 16px;
    border: 1px solid #F5F5F5;
    padding: 12px 12px 34px;
    font-size: 13px;
    line-height: 22px;
    color: #0D0D0D;
    border-radius: 6px;
  }
}
.val-main-color{
  color: $mian-style-color;
}
</style>