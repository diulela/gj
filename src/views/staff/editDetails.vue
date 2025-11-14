<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed } from "vue";
import { useRoute } from "vue-router";
import { Field, Switch, Uploader, Button, ActionSheet } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { memberInfo } from "@/api/home";
import { updateMember, removeMember } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import type { ActionSheetAction } from "vant";
import dayjs from "dayjs";
import { useConfigStore } from "@/stores/modules/config";
import { baseImgUrl } from "@/api/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { materialUpload } from "@/api/upload";
import { usePromise } from "@/hooks/usePromise";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";
import { useUserStore } from "@/stores/modules/user";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { useGlobalData } from "@/hooks/useGlobalData";
import { usePageLoading } from "@/hooks/usePageLoading";
import { PopupSelect } from "@/components/Popup";

const { pageLoading, endPageLoading } = usePageLoading();
const { t } = useI18n();
const fileList = ref<any>([]);
// const isapp = ImAdapter.inApp();
const isapp = false;
const route = useRoute();
const userStore = useUserStore();
const { isStaff } = usePromise();
const { getJobType } = useGlobalData();
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
// const areaSelectRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const confirmPopRef = ref<any>(null);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const jopPopoverRef = ref<any>(null);
const saveLoading = ref<boolean>(false);
const configStore = useConfigStore();
const pageType = ref<any>("");
const { comeback, goback } = usePageRoute();
const { hkMessage } = useHkToast();
const { id, homeId } = route.query;
// const actionShow = ref<boolean>(false);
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
  identifyType: 4,
});
const btnDisable = computed(() => {
  const isDuties = formData.identifyType === 3 ? true : !!formData.duties;
  return !!formData.nickname && isDuties && !!formData.birthday;
});
// const changeArea = (data: any) => {
//   formData.country = data.countryName;
//   formData.countryId = data.countryId;
// };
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
        formData.identifyType = res.data.identifyType;

        if (res.data.avatar) {
          fileList.value = [
            {
              url: baseImgUrl + res.data.avatar,
              name: res.data.avatar,
              file: null,
            },
          ];
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      cb?.();
    });
};
const actionsOption = ref<any>([]);
// const onCancel = () => {
//   actionShow.value = false;
// };
// const confirmSelectJob = (action: ActionSheetAction) => {
//   formData.duties = action.name as string;
//   formData.dutiesId = (action as any).value as number;
// };
const changeJobSelect = (val: any) => {
  formData.duties = val?.text as string;
  formData.dutiesId = val?.value as number;
};
// const taggleAction = () => {
//   actionShow.value = true;
// };
// const doHandleArea = () => {
//   areaSelectRef.value.taggleVisible(true);
// };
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
    dutiesId: formData.dutiesId,
    countryId: formData.countryId,
  })
    .then((res) => {
      if (res.code === 0) {
        userStore.setUserIdent();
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
const delMember = () => {
  confirmPopRef.value.taggleDialog(true);
};
const confirmDel = () => {
  removeMember({
    identifyId: +(id as string),
    homeId: +(homeId as string),
  })
    .then((res) => {
      if (res.code === 0) {
        goback(-2);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const taggleJobPopover = () => {
  jopPopoverRef.value.taggleVisible(true);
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
  getMemberInfo(endPageLoading);
  pageType.value = route.query.tp || "other";
  const jobArr: any[] = await getJobType(homeId);
  const list = jobArr.map((item) => ({
    text: item.text,
    value: item.value,
  }));
  actionsOption.value = [{ list }];
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <!-- 
      :title="
          pageType === 'staff'
            ? '编辑资料'
            : pageType === 'other'
              ? t('base.staffInfoTxt', { do: t('base.editTxt') })
              : ''
        " -->
      <HeaderTit title="员工资料"> </HeaderTit>
    </template>
    <div class="updata-staff-box hk-flex hk-flex-col container-setPx">
      <div class="updata-staff-form">
        <BaseInfoItem
          class="pd-img"
          label="照片"
          :isHaveRArrow="true"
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
              defaultImg="user"
              useThumbnail="small"
              org="avatar"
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
        <BaseInfoItem
          v-if="!isStaff && formData.identifyType !== 3"
          :label="t('base.jopTxt')"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="taggleJobPopover"
        >
          <div @click.stop="taggleJobPopover">{{ formData.duties }}</div>
        </BaseInfoItem>
        <BaseInfoItem v-else :label="t('base.jopTxt')">
          <div class="info-no-input">
            {{
              formData.duties || (formData.identifyType === 3 ? "管理员" : "")
            }}
          </div>
        </BaseInfoItem>
        <!-- <BaseInfoItem :label="t('base.belongHomeTxt')">
          <div class="info-no-input">{{ formData.homeName }}</div>
        </BaseInfoItem> -->
        <!-- <BaseInfoItem
          :label="t('base.nationTxt')"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doHandleArea"
        >
          <div @click.stop="doHandleArea">{{ formData.country }}</div>
        </BaseInfoItem> -->
        <!-- <BaseInfoItem :label="t('base.idCard')">
          <Field
            v-model="formData.identifyMsgId"
            :placeholder="t('base.pleaseInputTxt')"
          />
        </BaseInfoItem> -->
        <!-- <BaseInfoItem :label="t('base.telNotxt')">
          <div class="info-no-input">
            {{ formData.contactInformation || "未绑定" }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.birthdayTxt')">
          <div class="info-no-input">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.entryTime')">
          <div class="info-no-input">
            {{ dayjs(formData.joinTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </BaseInfoItem> -->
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
    <!-- <ActionSheet
      class="hk-action-sheet"
      v-model:show="actionShow"
      :actions="actionsOption"
      cancel-text="取消"
      close-on-click-action
      @cancel="onCancel"
      @select="confirmSelectJob"
    /> -->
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
    <!-- <AreaSelect
      ref="areaSelectRef"
      :title="t('base.countryTxt')"
      @onChange="changeArea"
    /> -->
    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(currentYear, currentMonth, currentDay)"
      @onChangeVal="changeTime"
    />
    <!-- <FeeTypePop
      ref="jopPopoverRef"
      title="职务"
      :data="actionsOption"
      @onChange="changeJobSelect"
    /> -->
    <PopupSelect
      ref="jopPopoverRef"
      title="选择职务"
      :screenVal="{ value: formData.dutiesId, text: '' }"
      :categoryOptions="actionsOption"
      @change="changeJobSelect"
      :show-btn="false"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
</style>
