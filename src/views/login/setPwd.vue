<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button, showToast } from "vant";
import HeaderEle from "@/layout/HeaderTit.vue";
import { register, passwordUpdateApi, updatePasswordApi } from "@/api/login";
import { useUserStore } from "@/stores/modules/user";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { usePageRoute } from "@/hooks/usePageRoute";
import EyeCloseIcon from "@/assets/images/eye-close.png";
import { ImAdapter } from "@/utils/im-adapter";
import EyeOpenIcon from "@/assets/images/eye-open.png";

const route = useRoute();
const userStore = useUserStore();
const { pushName, comeback } = usePageRoute();
const { getShareCode } = useShareCodeLocal();
// type 1 设置密码；else 设置新密码
const { tel, code } = route.query;
const pageType = ref<any>(Number(route.query?.type));
const { t } = useI18n();
const isapp = ImAdapter.inApp();
const title = computed(() => {
  return pageType.value === 1 ? t("base.setPwdTxt") : t("base.setNewPwdTxt");
});
const formData = reactive({
  password: "",
  oncePwd: "",
});
// 显示输入框错误的pop信息
const errorData = reactive({
  passwordError: false,
  oncePwdError: false,
});
const btnDisable = computed(() => {
  return (
    formData.password &&
    formData.oncePwd === formData.password &&
    !errorData.passwordError &&
    !errorData.oncePwdError
  );
});
// 控制pwd可见的参数
const pwdInputVisible = reactive({
  isPwdShow: false,
  isOncePwdShow: false,
});
const errorTips = computed(() => ({
  pwdErr: [t("base.setPwdErrFir"), t("base.setPwdErrSec")],
  onceOwdErr: [t("base.setPwdErrTir")],
}));
const validatePassword = () => {
  // 检查密码长度是否在8到16位之间
  const lengthRegex = /.{8,16}/;
  // 检查密码是否至少包含数字、字母、符号中的任意两种
  const letterCheck = /[a-zA-Z]/.test(formData.password);
  const digitCheck = /[0-9]/.test(formData.password);
  const symbolCheck = /[\W_]/.test(formData.password);
  const characterTypeCount =
    (letterCheck ? 1 : 0) + (digitCheck ? 1 : 0) + (symbolCheck ? 1 : 0);
  if (!(lengthRegex.test(formData.password) && characterTypeCount >= 2)) {
    errorData.passwordError = true;
  } else {
    errorData.passwordError = false;
  }
};
const validateOncePassword = () => {
  if (formData.oncePwd !== "" && formData.oncePwd === formData.password) {
    errorData.oncePwdError = false;
  } else {
    errorData.oncePwdError = true;
  }
};
const tagglePwdVisible = (key: "isPwdShow" | "isOncePwdShow") => {
  pwdInputVisible[key] = !pwdInputVisible[key];
};
const registHandle = () => {
  if (pageType.value === 1) {
    updatePasswordApi({
      newPassword: formData.password,
      isSaveToken: true,
    })
      .then(async (res) => {
        if (res.code === 0) {
          userStore.setInforPwd();
          // if((+userStore.userInfo.identifyId)===0){
          //   pushName('SetInfo')
          // }else{
          //   pushName('SetInviteLink')
          // }
          comeback();
          showToast({
            message: "设置密码成功",
          });
        } else {
          showToast({
            message: res.msg,
          });
        }
      })
      .catch((err) => {
        showToast({
          message: err,
        });
      });
  } else {
    passwordUpdateApi({
      phone: tel as string,
      code: code as string,
      password: formData.password,
    })
      .then((res) => {
        if (res.code === 0) {
          pushName("ModifySuccess");
        } else {
          showToast({
            message: res.msg,
          });
        }
      })
      .catch((err) => {
        showToast({
          message: err,
        });
      });
  }
};
</script>
<template>
  <div
    class="applet-header-box"
    :class="{ 'set-pwd-headerbg': pageType === 1 }"
    v-if="isapp"
  ></div>
  <HeaderEle
    :class="pageType === 1 ? 'set-pwd-headerbg' : 'set-pwd-header'"
    :title="title"
    :comebackColor="'#0D0D0D'"
  />
  <div class="set-pwd-box hk-pt-52">
    <div class="header-divide-content-box"></div>
    <div class="set-pwd-form">
      <FormItemPop
        :label="t('base.inputPwdTxt')"
        :popVisible="errorData.passwordError"
        :errorData="errorTips.pwdErr"
      >
        <Field
          v-model="formData.password"
          :type="pwdInputVisible.isPwdShow ? 'text' : 'password'"
          :placeholder="t('base.setPwdPld')"
          clearable
          clear-icon="cross"
          @blur="validatePassword"
          maxlength="30"
        >
          <template #right-icon>
            <!-- <SvgIcon 
              :iconClass="pwdInputVisible.isPwdShow?'eye-open':'eye-close'" 
              size="16" 
              color="#0D0D0D" 
              @click="tagglePwdVisible('isPwdShow')" 
            /> -->
            <img
              class="pwd-taggle-icon"
              :src="pwdInputVisible.isPwdShow ? EyeOpenIcon : EyeCloseIcon"
              @click="tagglePwdVisible('isPwdShow')"
              alt=""
            />
          </template>
        </Field>
      </FormItemPop>
      <div class="form-item-auxbox"></div>
      <FormItemPop
        :label="t('base.confirmPwdTxt')"
        :popVisible="errorData.oncePwdError"
        :errorData="errorTips.onceOwdErr"
      >
        <Field
          v-model="formData.oncePwd"
          :type="pwdInputVisible.isOncePwdShow ? 'text' : 'password'"
          :placeholder="t('base.setPwdOncePld')"
          clearable
          clear-icon="cross"
          @blur="validateOncePassword"
          maxlength="30"
        >
          <template #right-icon>
            <!-- <SvgIcon 
              :iconClass="pwdInputVisible.isOncePwdShow?'eye-open':'eye-close'" 
              size="16" 
              color="#0D0D0D" 
              @click="tagglePwdVisible('isOncePwdShow')" 
            /> -->
            <img
              class="pwd-taggle-icon"
              :src="pwdInputVisible.isOncePwdShow ? EyeOpenIcon : EyeCloseIcon"
              @click="tagglePwdVisible('isOncePwdShow')"
              alt=""
            />
          </template>
        </Field>
      </FormItemPop>
      <Button
        class="set-step-btn"
        :disabled="!btnDisable"
        type="primary"
        @click="registHandle"
        >{{ t("base.nextStep") }}</Button
      >
    </div>
  </div>
</template>
<style lang="scss">
.set-pwd-header {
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
.set-pwd-box {
  // min-height: 100vh;
  background-color: #fff;
  .set-pwd-form {
    padding: 24px 42px;
  }
  .set-step-btn {
    width: 100%;
    height: 36px;
    margin-top: 61px;
  }
}
</style>
