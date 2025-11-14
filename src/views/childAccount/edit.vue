<script setup lang="ts">
import { reactive, onMounted, ref, computed } from "vue";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { memberInfo } from "@/api/home";
import { updateMember } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import dayjs from "dayjs";
import { baseImgUrl } from "@/api/config";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePageLoading } from "@/hooks/usePageLoading";

const { pageLoading, endPageLoading } = usePageLoading();
const { t } = useI18n();
const fileList = ref<any>([]);
const { route, comeback } = usePageRoute();
const userStore = useUserStore();
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const saveLoading = ref<boolean>(false);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
const { hkMessage } = useHkToast();

const { id } = route.query;

const formData = reactive({
  nickname: "",
  avatar: "",
  createTime: 0,
  birthday: "",
});
const btnDisable = computed(() => {
  return !!formData.nickname;
});
const getMemberInfo = (cb?: any) => {
  memberInfo({
    identifyId: +(id as string),
  })
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.birthday = res.data.birthday;
        formData.createTime = res.data.joinTime || 0;
        if (res.data.avatar) {
          fileList.value = [
            { url: baseImgUrl + res.data.avatar, baseUrl: res.data.avatar },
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
const doUpdata = (avatar: string) => {
  updateMember({
    identifyId: +(id as string),
    nickname: formData.nickname,
    avatar,
  })
    .then((res) => {
      if (res.code === 0) {
        userStore.setUserIdent();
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
const doHandleTime = () => {
  dateSelectRef.value.taggleVisible();
};
const changeTime = (data: any) => {
  formData.birthday = `${data[0]}-${data[1]}-${data[2]}`;
};
const confirmSave = () => {
  saveLoading.value = true;
  const pathArr: string[] = uploadImgRef.value?.getValues();
  doUpdata(pathArr[0]);
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};
const doHandleUpload = (e: any) => {
  uploadImgRef.value?.reuploadFile();
};
onMounted(async () => {
  getMemberInfo(endPageLoading);
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray  user-info-container"
  >
    <div class="hk-flex hk-flex-col container-setPx user-info-content">
      <div class="form-items-bottom-line">
        <BaseInfoItem
          class="pd-img"
          label="头像"
          :isHaveRArrow="true"
          overlay
          @onOverlayClick="doHandleUpload"
        >
          <div class="personal-deatils-upimg">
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
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.nameTxt')" :isRequire="true">
          <Field
            class="input-right-pd-0"
            v-model="formData.nickname"
            :placeholder="t('base.pleaseInputTxt')"
            input-align="right"
            maxlength="30"
          />
        </BaseInfoItem>
        <!-- <BaseInfoItem :label="t('base.birthdayTxt')">
          <div class="base-info-disabled-text">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem label="创建时间">
          <span class="base-info-disabled-text">
            {{
              dayjs(formData.createTime * 1000).format("YYYY-MM-DD HH:mm:ss")
            }}
          </span>
        </BaseInfoItem> -->
      </div>
    </div>
    <div class="footer-btn-box">
      <BtmSingleBtn
        :loading="saveLoading"
        :disable="btnDisable"
        handleTxt="保存"
        @onHandle="confirmSave"
      />
    </div>
    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(currentYear, currentMonth, currentDay)"
      @onChangeVal="changeTime"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/userInfo.scss";
.input-right-pd-0 {
  padding-right: 0;
}
</style>
