<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button, Uploader, Icon } from "vant";
import HeaderEle from "@/layout/HeaderTit.vue";
import { useDebounceFn } from "@vueuse/core";
import { materialUpload } from "@/api/upload";
import { useHkToast } from "@/hooks/useHkToast";
import { updateIdentify } from "@/api/login";
import { useUserStore } from "@/stores/modules/user";
import { useLogin } from "@/hooks/useLogin";
import { usePageRoute } from "@/hooks/usePageRoute";
import { ImAdapter } from "@/utils/im-adapter";
import { useShareCodeLocal } from "@/utils/manageLocal";

const { t } = useI18n();
const isapp = ImAdapter.inApp();
const fileList = ref<any[]>([]);
const dateSelectRef = ref<any>(null);
const areaSelectRef = ref<any>(null);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
const saveLoading = ref<boolean>(false);
const idCardFocus = ref<boolean>(false);
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { initLoginDo } = useLogin();
const { setShareCode, getShareCode } = useShareCodeLocal();
const userStore = useUserStore();
const formData = reactive({
  name: "",
  birthday: "",
  area: "中国",
  areaId: 1,
  idCard: "",
});
const btnDisable = computed(() => !!formData.birthday && !!formData.name);
const changeArea = (data: any) => {
  formData.area = data.countryName;
  formData.areaId = data.countryId;
};
const changeTime = (data: any) => {
  formData.birthday = `${data[0]}-${data[1]}-${data[2]}`;
};
const showSelectDate = () => {
  dateSelectRef.value.taggleVisible();
};
const taggleAreaSelVisible = () => {
  areaSelectRef.value.taggleVisible(true);
};
const doUpdateIdentify = (path: string) => {
  updateIdentify({
    identifyId: userStore.userInfo.identifyId as any,
    nickname: formData.name,
    avatar: path,
    birthday: formData.birthday,
    identifyMsgId: formData.idCard,
    countryId: formData.areaId as any,
  })
    .then(async (data) => {
      if (data.code === 0) {
        const shareCode = getShareCode();
        await userStore.setUserIdent();
        sessionStorage.clear();
        if (shareCode) {
          setShareCode(shareCode);
        }
        initLoginDo();
      } else {
        hkMessage(data.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const changFileList = (data: any) => {
  fileList.value = data;
};
const changeIdCardFocus = (val: boolean) => {
  console.log("---val--");
  idCardFocus.value = val;
};
const submitInfo = useDebounceFn(() => {
  if (saveLoading.value) {
    return;
  }
  saveLoading.value = true;
  if (fileList.value.length > 0) {
    const fileData = new FormData();
    fileData.append("file", fileList.value[0].file);
    materialUpload(fileData)
      .then((res) => {
        if (res.code === 0) {
          doUpdateIdentify(res.data.path);
        } else {
          hkMessage(res.msg);
        }
      })
      .catch((err) => {
        saveLoading.value = false;
        hkMessage(err);
      });
  } else {
    doUpdateIdentify("");
  }
}, 400);
</script>
<template>
  <!-- <HeaderEle class="set-info-header" :title="t('base.header.setInfo')" :haveLiftEle="false" comebackColor="#0D0D0D" /> -->
  <div class="set-info-header">{{ t("base.header.setInfo") }}</div>
  <div class="set-info-box">
    <div class="si-upload-box hk-flex">
      <template v-if="!isapp">
        <Uploader reupload max-count="1" v-model="fileList">
          <template #preview-delete>
            <div class="si-preview-delete">
              <Icon name="cross" color="#fff" />
            </div>
          </template>
          <div class="si-upload-def">
            <div class="si-upload-add hk-flex hk-items-center">
              <div class="si-upload-txt">{{ t("base.uploadImgTips") }}</div>
            </div>
          </div>
        </Uploader>
      </template>
      <AppUploadHead v-if="isapp" @onChangeImg="changFileList" />
    </div>
    <div class="si-form-box">
      <div class="form-item-pop">
        <div class="fitem-label">
          {{ t("base.nameTxt") }}
          <!-- <span class="setinfo-item-require">*</span> -->
        </div>
        <div class="fitem-input">
          <Field
            v-model="formData.name"
            :placeholder="t('base.namePldTxt')"
            clearable
            clear-icon="cross"
            maxlength="30"
          />
        </div>
      </div>
      <div class="form-item-auxbox"></div>
      <div class="form-item-pop">
        <div class="fitem-label">
          {{ t("base.birthdayTxt") }}
          <!-- <span class="setinfo-item-require">*</span> -->
        </div>
        <div class="fitem-input">
          <div
            class="si-birthday-form hk-flex hk-jbetween hk-items-center"
            @click="showSelectDate"
          >
            <span
              class="si-birthday-label"
              :style="{ color: formData.birthday ? '#0D0D0D' : '#BFBFBF' }"
              >{{ formData.birthday || t("base.birthdayPldTxt") }}</span
            >
            <!-- <Icon name="arrow" size="16px" color="#BFBFBF" @click="showSelectDate" /> -->
            <!-- <SvgIcon iconClass="right-arrow-icon" size="16" color="#BFBFBF" /> -->
            <img
              class="si-birthday-right-arrow"
              src="@/assets/images/right-arrow-icon.png"
            />
          </div>
        </div>
      </div>
    </div>
    <!-- :disabled="!btnDisable" -->
    <Button
      class="si-btm-btn"
      type="primary"
      :disabled="!btnDisable"
      :loading="saveLoading"
      @click="submitInfo"
      >{{ t("base.goAppTxt") }}</Button
    >
  </div>
  <div class="btm-auth-box" v-if="isapp && idCardFocus"></div>
  <DateSelect
    ref="dateSelectRef"
    :maxLimit="new Date(currentYear, currentMonth, currentDay)"
    @onChangeVal="changeTime"
  />
  <AreaSelect
    ref="areaSelectRef"
    :title="t('base.countryTxt')"
    @onChange="changeArea"
  />
</template>
<style lang="scss">
@use "@/assets/formItem.scss";
.set-info-header {
  height: 60px;
  width: 100%;
  line-height: 59px;
  text-align: center;
  color: #0d0d0d;
  font-size: 14px;
  font-weight: 500;
  background-color: #fff;
  &.home-header-tit-box {
    background-color: transparent;
    .home-header-tit-content {
      .home-header-tit-title {
        .home-header-txt {
          color: #0d0d0d;
        }
      }
    }
  }
}
.set-info-box {
  min-height: 100vh;
  background-color: #fff;
  padding-left: 42px;
  padding-right: 42px;
  padding-bottom: 32px;
  .si-upload-box {
    padding-top: 24px;
    justify-content: center;
    .si-upload-def {
      height: 100px;
      width: 100px;
      border-radius: 100%;
      background-color: rgb(208, 208, 208);
      overflow: hidden;
      .si-upload-add {
        height: 100%;
        width: 100%;
        background-image: url(@/assets/mr-head.png);
        background-size: 100%;
        .si-upload-txt {
          width: 100%;
          text-align: center;
          font-size: 13px;
          color: #fff;
        }
      }
    }
    .van-uploader__preview {
      height: 100px;
      width: 100px;
      margin: 0;
      .van-uploader__preview-image {
        width: 100%;
        height: 100%;
        border-radius: 100%;
      }
    }
    .van-uploader__preview-delete {
      top: 8px;
      right: 10px;
    }
    .si-preview-delete {
      border-radius: 100%;
      height: 16px;
      width: 16px;
      text-align: center;
      line-height: 16px;
      background-color: rgba(0, 0, 0, 0.7);
    }
  }
  .si-form-box {
    margin-top: 36px;
  }
  .si-btm-btn {
    width: 100%;
    height: 38px;
    margin-top: 32px;
    opacity: 1;
    .van-button__text {
      font-size: 13px;
      font-weight: 500;
    }
  }
}
.setinfo-item-require {
  color: #e03121;
  font-size: 14px;
  margin-left: 2px;
}
.si-birthday-right-arrow {
  width: 16px;
}
.btm-auth-box {
  height: 240px;
  width: 100%;
  background-color: #fff;
}
</style>
