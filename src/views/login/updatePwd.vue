<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button, showToast } from "vant";
import HeaderEle from "@/layout/HeaderTit.vue";
import { updatePasswordApi } from "@/api/login";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import EyeCloseIcon from "@/assets/images/eye-close.png";
import EyeOpenIcon from "@/assets/images/eye-open.png";

const route = useRoute();
const userStore = useUserStore();
const { pushName, replacePath } = usePageRoute();
const { tel, code } = route.query;
const { t } = useI18n();
const title = computed(() => {
  return t("base.setNewPwdTxt");
});
const formData = reactive({
  oldPwd: "",
  password: "",
  oncePwd: "",
});
// 显示输入框错误的pop信息
const errorData = reactive({
  oldPwdError: false,
  passwordError: false,
  oncePwdError: false,
});
const btnDisable = computed(() => {
  return (
    formData.oldPwd &&
    formData.password &&
    formData.oncePwd === formData.password &&
    !errorData.passwordError &&
    !errorData.oncePwdError &&
    !errorData.oldPwdError
  );
});
// 控制pwd可见的参数
const pwdInputVisible = reactive({
  isPwdShow: false,
  isOncePwdShow: false,
  isOldPwd: false,
});
const errorTips = computed(() => ({
  oldPwdErr: ["请输入旧密码"],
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
const validateOldPassword = () => {
  if (formData.oldPwd !== "") {
    errorData.oldPwdError = false;
  } else {
    errorData.oldPwdError = true;
  }
};
const validateOncePassword = () => {
  if (formData.oncePwd !== "" && formData.oncePwd === formData.password) {
    errorData.oncePwdError = false;
  } else {
    errorData.oncePwdError = true;
  }
};
const tagglePwdVisible = (key: "isPwdShow" | "isOncePwdShow" | "isOldPwd") => {
  pwdInputVisible[key] = !pwdInputVisible[key];
};
const registHandle = () => {
  updatePasswordApi({
    oldPassword: formData.oldPwd,
    newPassword: formData.password,
  })
    .then(async (res) => {
      if (res.code === 0) {
        showToast({
          message: "修改密码成功，请重新登录",
        });
        await userStore.$reset();
        replacePath("/login");
      } else {
        showToast({
          message: res.msg,
          position: "top",
        });
      }
    })
    .catch((err) => {
      showToast({
        message: err,
        position: "top",
      });
    });
};
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderEle :title="title" />
    </template>
    <div class="set-pwd-box hk-pt-52">
      <div class="set-pwd-form">
        <FormItemPop
          label="旧密码"
          :popVisible="errorData.oldPwdError"
          :errorData="errorTips.oldPwdErr"
        >
          <Field
            v-model="formData.oldPwd"
            :type="pwdInputVisible.isOldPwd ? 'text' : 'password'"
            :placeholder="t('base.setPwdPld')"
            clearable
            clear-icon="cross"
            @blur="validateOldPassword"
            maxlength="30"
          >
            <template #right-icon>
              <img
                class="pwd-taggle-icon"
                :src="pwdInputVisible.isOldPwd ? EyeOpenIcon : EyeCloseIcon"
                @click="tagglePwdVisible('isOldPwd')"
                alt=""
              />
            </template>
          </Field>
        </FormItemPop>
        <div class="form-item-auxbox"></div>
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
              <img
                class="pwd-taggle-icon"
                :src="
                  pwdInputVisible.isOncePwdShow ? EyeOpenIcon : EyeCloseIcon
                "
                @click="tagglePwdVisible('isOncePwdShow')"
                alt=""
              />
            </template>
          </Field>
        </FormItemPop>
      </div>
      <Button
        class="set-step-btn"
        :disabled="!btnDisable"
        type="primary"
        @click="registHandle"
        >保存</Button
      >
    </div>
  </MainContainer>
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
  padding-left: 42px;
  padding-right: 42px;
  .set-pwd-form {
    margin-top: 93px;
  }
  .set-step-btn {
    width: 100%;
    height: 42px;
    margin-top: 48px;
  }
}
</style>
