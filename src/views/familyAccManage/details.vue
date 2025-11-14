<script setup lang="ts">
  import HeaderTit from '@/layout/HeaderTit.vue';
  import { useRoute } from 'vue-router'
  import { reactive, ref, onMounted, inject } from 'vue'
  import { Button } from 'vant';
  import { useI18n } from '@/hooks/useI18n'
  import BaseInfoItem from '@/components/BaseInfoItem.vue';
  import { memberInfo } from '@/api/home'
  import { useHkToast } from '@/hooks/useHkToast';
  import { baseImgUrl } from '@/api/config'
  import { useUserStore } from '@/stores/modules/user'
  import dayjs from 'dayjs'
  import { usePageRoute } from '@/hooks/usePageRoute'
  import { removeFamilyApi } from '@/api/set'
  import FeeTypePop from '@/components/FeeTypePop.vue'

  const { t } = useI18n()
  const route = useRoute()
  const { id, homeId } = route.query
  const { hkMessage } = useHkToast()
  const endPageLoading = inject('endPageLoading')
  const userStore = useUserStore()
  const { pushName, comeback } = usePageRoute()
  const optionsData = ref<any[]>([])
  const familyMemberHomeList = ref<any[]>([])
  const confirmPopRef = ref<any>(null)
  const feeTypePopRef = ref<any>(null)
  const previewImgRef = ref<any>(null)
  const formData = reactive({
    nickname: '',
    avatar: '',
    homeName: '',
    birthday: '',
    contactInformation: '',
    identifyMsgId: '',
    duties: '',
    country: '',
    joinTime: 0,
    countryId: 0
  })
  const getMemberInfo = (cb?: any) => {
    memberInfo({ identifyId: +(id as string) }).then(async res=>{
      // const homeList:any[] = await userStore.getSimpleHomeLs
      await userStore.setHomeSimpleLs()
      const homeList:any[] = await userStore.homeSimple
      if(res.code === 0){
        formData.avatar = res.data.avatar
        formData.nickname = res.data.nickname
        formData.homeName = res.data.homeName
        formData.birthday = res.data.birthday
        formData.contactInformation = res.data.contactInformation
        formData.identifyMsgId = res.data.identifyMsgId
        formData.country = res.data.country
        formData.duties = res.data.duties
        formData.joinTime = res.data.joinTime
        formData.countryId = res.data.countryId
        familyMemberHomeList.value = res.data.familyMemberHomeList.map(item=>item.homeId)
        optionsData.value = homeList.filter(item=>familyMemberHomeList.value.includes(item.value))
      }else{
        hkMessage(res.msg)
      }
    }).finally(()=>{
      cb && cb()
    })
  }
  const delMember = () => {
    confirmPopRef.value.taggleDialog(true)
  }
  const showFeeTypeModal = () => {
    feeTypePopRef.value.taggleVisible(true)
  }
  const confirmDel = () => {
    removeFamilyApi({
      identifyId: +(id as string)
    }).then(res=>{
      if(res.code === 0){
        comeback()
      }else{
        hkMessage(res.msg)
      }
    })
  }
  const toEditInfo = () => {
    pushName('FamiEdit', { id, homeId })
  }
  const toImprest = () => {

  }
  const showPreviewImage = () => {
    previewImgRef.value.taggleModal()
  }
  onMounted(async ()=>{
    getMemberInfo(endPageLoading)
    // const homeList:any[] = await userStore.getSimpleHomeLs
    // optionsData.value.push(...homeList)
  })
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="t('base.familyDetails')">
        <!-- <template #rightContent>
          <Button size="mini" class="staff-quit-btn" @click="delMember">{{ t('base.btn.delAccount') }}</Button>
        </template> -->
      </HeaderTit>
    </template>
    <div class="add-home-box hk-flex hk-flex-col container-setPx">
      <div class="add-home-form">
        <BaseInfoItem class="pd-img" label="照片">
          <!-- <img class="bi-info-img"
            :src="baseImgUrl + formData.avatar" 
            @click="showPreviewImage" /> -->
            <InfoItemImg class="bi-info-img" :imgUrl="formData.avatar" @click="showPreviewImage" />
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.nameTxt')">
          <div class="staff-details-info">{{ formData.nickname }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.telNotxt')">
          <div class="staff-details-info">{{ formData.contactInformation }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.birthdayTxt')">
          <div class="staff-details-info">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.registerTimeTxt')">
          <div class="staff-details-info">{{ dayjs(formData.joinTime * 1000).format('YYYY-MM-DD HH:mm') }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.manageFamilyTxt')">
          <div class="staff-details-clickview" @click="showFeeTypeModal">{{ t('base.clickViewTxt') }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.btn.delAccount')" :isHaveRArrow="true" @onHandle="delMember"></BaseInfoItem>
        <!-- <div class="staff-info-item">
          <div class="staff-info-title">{{ t('base.pictrueTxt') }}</div>
          <img class="staff-info-img"
            :src="baseImgUrl + formData.avatar" 
            @click="showPreviewImage" />
        </div> -->
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <!-- <BaseHandleBtn 
          :firBtnTxt="t('base.btn.editInfo')" 
          :secBtnTxt="t('base.btn.delAccount')" 
          @onFirBtnHandle="toEditInfo" 
          @onSecBtnHandle="delMember" 
        /> -->
        <BtmSingleBtn :disable="true" :handleTxt="t('base.btn.editInfo')" @onHandle="toEditInfo" />
      </div>
    </div>
    <ConfrimPopAgain ref="confirmPopRef" popClass="staff-details-dialog-box" :customFooter="true" @onConfirm="confirmDel">
      <div class="staff-details-dialog">
        <div class="pd-dialog-content">{{ `确定删除${formData.nickname}` }}</div>
      </div>
    </ConfrimPopAgain>
    <FeeTypePop 
      ref="feeTypePopRef" 
      :title="t('base.manageFamilyTxt')" 
      :isSingle="false" 
      :isSelect="false"
      :value="familyMemberHomeList"
      :data="optionsData" 
    />
    <PreviewImage ref="previewImgRef" :imageList="[baseImgUrl + formData.avatar]" />
  </MainContainer>
</template>
<style lang="scss">
  @use '@/assets/css/memberDetails.scss';
  .staff-details-clickview{
    font-size: 13px;
    color: $mian-style-color;
  }
</style>