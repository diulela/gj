<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed } from "vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader, Button } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
// import { memberInfo } from '@/api/home'
import { getUserInfo } from "@/api/login";
import { updateMember } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import dayjs from "dayjs";
import { baseImgUrl } from "@/api/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { materialUpload } from "@/api/upload";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";

const { t } = useI18n();
const fileList = ref<any>([]);
// const isapp = ImAdapter.inApp();
const isapp = false;
const route = useRoute();
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
const dateSelectRef = ref<any>(null);
const saveLoading = ref<boolean>(false);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const { comeback, goback } = usePageRoute();
const { hkMessage } = useHkToast();
const { id, homeId } = route.query;
const formData = reactive({
  nickname: "",
  avatar: "",
  birthday: "",
  contactInformation: "",
  joinTime: 0,
});
const btnDisable = computed(() => {
  return !!formData.nickname && fileIsRight.value;
});

const getMemberInfo = () => {
  getUserInfo({ identifyId: +(id as string) })
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.birthday = res.data.birthday;
        formData.contactInformation = res.data.contactInformation;
        formData.joinTime = res.data.joinTime as any;
        fileList.value = [
          { url: baseImgUrl + res.data.avatar, baseUrl: res.data.avatar },
        ];
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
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
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("保存成功");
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
  //   }).catch(err=>{
  //     saveLoading.value = false
  //     hkMessage(err)
  //   })
  // }else{
  //   doUpdata(formData.avatar)
  // }
  const pathArr: string[] = uploadImgRef.value?.getValues();
  doUpdata(pathArr[0]);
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
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit title="编辑资料"></HeaderTit>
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
          <div class="info-no-input">
            {{ formData.contactInformation || "未绑定" }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem
          :label="t('base.birthdayTxt')"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doHandleTime"
        >
          <div @click.stop="doHandleTime">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem label="注册时间">
          <div class="info-no-input">
            {{ dayjs(formData.joinTime * 1000).format("YYYY-MM-DD HH:mm") }}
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
          :loading="saveLoading"
          :disable="btnDisable"
          :handleTxt="t('base.btn.save')"
          @onHandle="confirmSave"
        />
      </div>
    </div>

    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(currentYear, currentMonth, currentDay)"
      @onChangeVal="changeTime"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
</style>
