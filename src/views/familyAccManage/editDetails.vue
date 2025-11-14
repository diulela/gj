<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed, inject } from "vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader, Button } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { memberInfo } from "@/api/home";
import { updateMember, removeMember } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { ActionSheet } from "vant";
import type { ActionSheetAction } from "vant";
import dayjs from "dayjs";
import { useConfigStore } from "@/stores/modules/config";
import { useUserStore } from "@/stores/modules/user";
import { baseImgUrl } from "@/api/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { materialUpload } from "@/api/upload";
import FeeTypePop from "@/components/FeeTypePop.vue";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";
import { useGlobalData } from "@/hooks/useGlobalData";

const { t } = useI18n();
const fileList = ref<any>([]);
const route = useRoute();
const currentDate = new Date();
// const isapp = ImAdapter.inApp();
const isapp = false;
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
const areaSelectRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const confirmPopRef = ref<any>(null);
const configStore = useConfigStore();
const userStore = useUserStore();
const saveLoading = ref<boolean>(false);
const optionsData = ref<any[]>([]);
const familyMemberHomeList = ref<any[]>([]);
const { comeback, goback } = usePageRoute();
const { hkMessage } = useHkToast();
const { getJobType } = useGlobalData();
const { id, homeId } = route.query;
const feeTypePopRef = ref<any>(null);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const actionShow = ref<boolean>(false);
const formData = reactive({
  nickname: "",
  avatar: "",
  homeName: "",
  birthday: "",
  contactInformation: "",
  identifyMsgId: "",
  duties: "",
  country: "",
  joinTime: 0,
  countryId: 0,
  dutiesId: 0,
});
const btnDisable = computed(() => {
  return !!formData.nickname && !!formData.birthday && fileIsRight.value;
});
const changeArea = (data: any) => {
  formData.country = data.countryName;
  formData.countryId = data.countryId;
};
const getMemberInfo = (cb?: any) => {
  memberInfo({ identifyId: +(id as string) })
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.homeName = res.data.homeName;
        formData.birthday = res.data.birthday;
        formData.contactInformation = res.data.contactInformation;
        formData.identifyMsgId = res.data.identifyMsgId;
        formData.country = res.data.country;
        formData.duties = res.data.duties;
        formData.joinTime = res.data.joinTime;
        formData.countryId = res.data.countryId;
        formData.dutiesId = res.data.dutiesId;
        fileList.value = [
          { url: baseImgUrl + res.data.avatar, baseUrl: res.data.avatar },
        ];
        familyMemberHomeList.value = res.data.familyMemberHomeList.map(
          (item) => item.homeId
        );
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      cb && cb();
    });
};
const actionsOption = ref<any>([]);
const onCancel = () => {
  actionShow.value = false;
};
const confirmSelectJob = (action: ActionSheetAction) => {
  formData.duties = action.name as string;
  formData.dutiesId = (action as any).value as number;
};
const taggleAction = () => {
  actionShow.value = true;
};
const doHandleArea = () => {
  areaSelectRef.value.taggleVisible(true);
};
const doHandleTime = () => {
  dateSelectRef.value.taggleVisible();
};
const changeTime = (data: any) => {
  formData.birthday = `${data[0]}-${data[1]}-${data[2]}`;
};
const doUpdata = (avatar: string) => {
  updateMember({
    identifyId: +(id as string),
    nickname: formData.nickname,
    avatar,
    birthday: formData.birthday,
    contactInformation: formData.contactInformation,
    identifyMsgId: formData.identifyMsgId,
    // dutiesId: formData.dutiesId,
    countryId: formData.countryId,
    homeIds: familyMemberHomeList.value[0],
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("保存成功");
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const confirmSave = () => {
  saveLoading.value = true;
  // if(fileList.value[0].file){
  //   const fileData = new FormData();
  //   fileData.append("file", fileList.value[0].file);
  //   materialUpload(fileData).then(res=>{
  //     if(res.code === 0){
  //       doUpdata(res.data.path)
  //     }else{
  //       hkMessage(res.msg)
  //     }
  //   }).catch((err)=>{
  //     hkMessage(err)
  //     saveLoading.value = false
  //   })
  // }else{
  //   doUpdata(formData.avatar)
  // }
  const pathArr: string[] = uploadImgRef.value?.getValues();
  doUpdata(pathArr[0]);
};
const delMember = () => {
  confirmPopRef.value.taggleDialog(true);
};
const updataHomeList = (val: any[]) => {
  familyMemberHomeList.value = val.map((item) => item.value);
};
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const confirmDel = () => {
  removeMember({
    identifyId: +(id as string),
    homeId: +(homeId as string),
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("离职成功");
        goback(-2);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const changFileList = (data: any) => {
  fileList.value = data;
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};
const doHandleUpload = (e: any) => {
  uploadImgRef.value?.reuploadFile();
};
onMounted(async () => {
  getMemberInfo();
  // const jobArr: any[] = await getJobType(homeId)
  // actionsOption.value = jobArr.map(item=>({
  //   name: item.text,
  //   value: item.value
  // }))
  // const homeList:any[] = await userStore.getSimpleHomeLs
  await userStore.setHomeSimpleLs();
  const homeList: any[] = await userStore.homeSimple;
  optionsData.value.push(...homeList);
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit
        :title="t('base.familyDetails', { do: t('base.editTxt') })"
      ></HeaderTit>
    </template>
    <div class="updata-staff-box hk-flex hk-flex-col container-setPx">
      <div class="updata-staff-form">
        <BaseInfoItem
          class="pd-img"
          label="照片"
          :isHaveRArrow="true"
          :isRequire="true"
          overlay
          @onOverlayClick="doHandleUpload"
        >
          <div class="personal-deatils-upimg" v-if="!isapp">
            <UploadImg
              :isDelete="false"
              ref="uploadImgRef"
              :fileValues="fileList"
              :maxCount="1"
              @onChangeIsLength="changeIsLength"
            />
          </div>
          <AppUploadImg
            class="personal-deatils-upimg"
            ref="uploadImgRef"
            v-if="isapp"
            :value="fileList"
            @onChangeImg="changeIsLength"
          />
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.nameTxt')" :isRequire="true">
          <Field
            v-model="formData.nickname"
            :placeholder="t('base.pleaseInputTxt')"
            maxlength="30"
          />
        </BaseInfoItem>

        <BaseInfoItem :label="t('base.telNotxt')">
          <div class="info-no-input">{{ formData.contactInformation }}</div>
        </BaseInfoItem>
        <BaseInfoItem
          :label="t('base.birthdayTxt')"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doHandleTime"
        >
          <div @click.stop="doHandleTime">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.registerTimeTxt')">
          <div class="info-no-input">
            {{ dayjs(formData.joinTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem
          :label="t('base.manageFamilyTxt')"
          :isHaveRArrow="true"
          @onHandle="showFeeTypeModal"
        >
          <div class="staff-details-clickview" @click.stop="showFeeTypeModal">
            {{ t("base.selectFamilyTxt") }}
          </div>
        </BaseInfoItem>
        <!-- <div class="form-upload-img-box">
          <div class="form-upload-img-tit">{{ t('base.pictrueTxt') }}<span>*</span></div>
          <div class="form-upload-img" v-if="!isapp">
            <UploadImg ref="uploadImgRef" :fileValues="fileList" :maxCount="1" @onChangeIsLength="changeIsLength" />
          </div>
          <AppUploadImg ref="uploadImgRef" v-if="isapp" :value="fileList" @onChangeImg="changeIsLength" />
        </div> -->
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :disable="btnDisable"
          :loading="saveLoading"
          :handleTxt="t('base.btn.save')"
          @onHandle="confirmSave"
        />
      </div>
    </div>
    <ActionSheet
      class="hk-action-sheet"
      v-model:show="actionShow"
      :actions="actionsOption"
      cancel-text="取消"
      close-on-click-action
      @cancel="onCancel"
      @select="confirmSelectJob"
    />
    <FeeTypePop
      ref="feeTypePopRef"
      :title="t('base.manageFamilyTxt')"
      :isSingle="false"
      :showBtmBtn="true"
      :value="familyMemberHomeList"
      :data="optionsData"
      @onChange="updataHomeList"
    />
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="staff-edit-dialog-box"
      :customFooter="true"
      @onConfirm="confirmDel"
    >
      <div class="staff-edit-dialog">
        <div class="pd-dialog-content">
          {{ t("base.confirmDelStaff") }}
          <p>提示：请勿忘记线下收回备用金</p>
        </div>
      </div>
    </ConfrimPopAgain>
    <AreaSelect
      ref="areaSelectRef"
      :title="t('base.countryTxt')"
      @onChange="changeArea"
    />
    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(currentYear, currentMonth, currentDay)"
      @onChangeVal="changeTime"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
.staff-details-clickview {
  font-size: 13px;
  color: $mian-style-color;
}
</style>
