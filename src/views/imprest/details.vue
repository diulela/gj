<script setup lang="ts">
import { ref, onMounted, reactive, computed, inject } from 'vue'
import HeaderTit from '@/layout/HeaderTit.vue'
import { useRoute } from 'vue-router'
import BaseInfoItem from '@/components/BaseInfoItem.vue';
import { Field } from 'vant';
import { useI18n } from '@/hooks/useI18n'
import { applyDetailsApi, examineApi } from '@/api/home'
import { useHkToast } from '@/hooks/useHkToast'
import { getImprestState, FormatPriceNum } from '@/utils'

const confirmPopRef = ref<any>(null)
const rejectPopRef = ref<any>(null)
const route = useRoute()
const { hkMessage } = useHkToast()
const endPageLoading = inject('endPageLoading')
const { id } = route.query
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
  desc: '',
  currency: '',
  status: 0
})
// 审核状态
const applyState = computed(()=>{
  return applyInfo.status!==1
})
const { t } = useI18n()

const rejectHandle = () => {
  rejectPopRef.value.taggleDialog(true)
}

const getApplyDetails = (cb?: any) => {
  applyDetailsApi({
    applicationId: id as any
  }).then(res=>{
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
        value: res.data.identifyDuties
      }
      applyInfo.time = {
        type: 'dayjs',
        value: res.data.applicationTime
      }
      applyInfo.audRes = {
        type: 'text',
        value: res.data.status === 1?'待审核':res.data.status === 2?'通过':'拒绝'
      }
      applyInfo.reviewer = {
        type: 'text',
        value: res.data.auditIdentifyName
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

const auditPass = () => {
  confirmPopRef.value.taggleDialog(true)
}
const confirmApply = (state: number) => {
  examineApi({
    applicationId: id as any,
    status: state
  }).then(res=>{
    if(res.code === 0){
      getApplyDetails()
      rejectPopRef.value.taggleDialog(false)
      confirmPopRef.value.taggleDialog(false)
    }else{
      hkMessage(res.msg)
    }
  }).catch(err=>{
    hkMessage(err)
  })
}
onMounted(()=>{
  getApplyDetails(endPageLoading)
})
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="t('base.header.impExamine')">
        <!-- <template #rightContent>
          <img v-if="applyInfo.status===1" class="imprest-header-staimg" :src="getImprestState('wait')" alt="">
        </template> -->
      </HeaderTit>
    </template>
    <div class="imprest-details-box container-setPx">
      <BaseInfoItem label="申请人" :valData="applyInfo.name" />
      <BaseInfoItem :label="`申请金额`">
        <div style="font-weight: 500;">{{ FormatPriceNum(applyInfo.price.value) }} {{applyInfo.currency}}</div>
      </BaseInfoItem>
      <BaseInfoItem :label="t('base.belongHomeTxt')" :valData="applyInfo.homeName" />
      <BaseInfoItem :label="t('base.jopTxt')" :valData="applyInfo.job" />
      <BaseInfoItem :label="t('base.timeTxt')" :valData="applyInfo.time" />
      <!-- <BaseInfoItem v-if="applyState" :label="t('base.audResTxt')" :valData="applyInfo.audRes" :valClass="['hk-fw-500', applyInfo.status===2?'val-main-color':'val-reject-color']" /> -->
      <BaseInfoItem v-if="applyState&&applyInfo.status!==5" :label="t('base.reviewerTxt')" :valData="applyInfo.reviewer" />
      <BaseInfoItem 
        label="状态" 
        :isStatusItem="true" 
        :statusValue="applyInfo.status===1?'wait':applyInfo.status===2?'pass':applyInfo.status===5?'delete':'reject'" 
      />
      <div class="imprest-info-item" v-if="applyInfo.desc">
        <div class="imprest-info-title">{{ t('base.descTxt') }}</div>
        <div class="imprest-info-desc">{{ applyInfo.desc }}</div>
      </div>
      <div class="footer-aux-btmbox" v-if="!applyState&&applyInfo.status!==0"></div>
      <div class="footer-btn-box" v-if="!applyState&&applyInfo.status!==0">
        <BaseHandleBtn :firBtnTxt="t('base.btn.reject')" :secBtnTxt="t('base.btn.agree')" @onFirBtnHandle="rejectHandle" @onSecBtnHandle="auditPass" />
      </div>
    </div>
    <ConfrimPopAgain ref="confirmPopRef" popClass="imprest-details-dialog-box" :customFooter="true" @onConfirm="confirmApply(2)">
      <div class="imprest-details-dialog">
        <div class="pd-dialog-content">确定同意“{{ applyInfo.name.value }}”<br /> 预支<span class="hk-fw-500">{{ applyInfo.price.value }}</span> {{ applyInfo.currency }}？</div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain ref="rejectPopRef" popClass="imprest-details-reject-dialog" :customFooter="true" @onConfirm="confirmApply(3)">
      <div class="imprest-details-dialog">
        <div class="pd-dialog-content">确定拒绝“{{ applyInfo.name.value }}”<br /> 预支<span class="hk-fw-500">{{ applyInfo.price.value }}</span> {{ applyInfo.currency }}？</div>
      </div>
    </ConfrimPopAgain>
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