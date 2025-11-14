<script setup lang="ts">
import { ref, reactive, onUnmounted, computed } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button } from "vant";
import { useDebounceFn } from "@vueuse/core";
import HeaderEle from "@/layout/HeaderTit.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { sendCodeApi } from "@/api/login";
import { useHkToast } from "@/hooks/useHkToast";

const { t } = useI18n();
let countdownTimer: any = null;
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const areaCodeSelectRef = ref<any>(null);

const formData = reactive({
  account: "",
  verCode: "",
});
const btnDisable = computed(() => {
  return !!formData.account && !!formData.verCode;
});
const codeValue = ref(86);
const codeData = reactive({
  isCountdown: false,
  countdownNum: 60,
});
const toSelectCode = () => {
  areaCodeSelectRef.value.taggleVisible(true);
};
const getVerCodeDeb = useDebounceFn(() => {
  if (!formData.account) {
    hkMessage("请填写手机号码");
    return;
  }
  if (!codeData.isCountdown) {
    codeData.isCountdown = true;
    sendCodeApi({ phone: "+" + codeValue.value + formData.account })
      .then((res) => {
        if (res.code === 0) {
          countdown();
        } else {
          hkMessage(res.msg);
        }
      })
      .catch((err) => {
        hkMessage(err);
      });
  }
}, 500);
const countdown = () => {
  countdownTimer = setTimeout(() => {
    if (codeData.countdownNum >= 1) {
      codeData.countdownNum--;
      countdown();
    } else {
      codeData.isCountdown = false;
      codeData.countdownNum = 60;
      clearTimeout(countdownTimer);
      countdownTimer = null;
    }
  }, 1000);
};
const nextStep = () => {
  pushName("SetPwd", {
    tel: "+" + codeValue.value + formData.account,
    code: formData.verCode,
    type: 2,
  });
};
onUnmounted(() => {
  if (countdownTimer) {
    clearTimeout(countdownTimer);
    countdownTimer = null;
  }
});
</script>
<template>
  <HeaderEle
    class="login-module-header"
    :title="t('base.header.findPwd')"
    comebackColor="#0D0D0D"
  />
  <div class="login-module-header-aux"></div>
  <div class="header-divide-content-box"></div>
  <div class="register-box modify-pwd-box">
    <div class="reg-form-box">
      <div class="reg-form-item hk-flex hk-items-center">
        <div class="reg-area hk-flex hk-items-center" @click="toSelectCode">
          <span class="reg-area-span">+{{ codeValue }}</span>
          <SvgIcon iconClass="down-select-svg" size="9" color="#0D0D0D" />
        </div>
        <div class="reg-field-box">
          <Field
            v-model="formData.account"
            :placeholder="t('base.regTelPldtxt')"
            clearable
            clear-icon="cross"
            maxlength="30"
          />
        </div>
      </div>
      <div class="reg-form-item rf-mt-24 hk-flex hk-items-center">
        <div class="reg-field-box">
          <Field
            v-model="formData.verCode"
            :placeholder="t('base.regVerCodePldtxt')"
            clearable
            clear-icon="cross"
            maxlength="30"
          />
        </div>
        <div class="get-vcode-box" @click="getVerCodeDeb">
          <template v-if="codeData.isCountdown">
            {{ codeData.countdownNum }}
            <span>{{ t("base.vCodeSendTxt") }}</span>
          </template>
          <template v-else>{{ t("base.getVcodeTxt") }}</template>
        </div>
      </div>
    </div>
    <Button
      class="reg-step-btn"
      :disabled="!btnDisable"
      type="primary"
      @click="nextStep"
      >{{ t("base.checkingTxt") }}</Button
    >
  </div>
  <AreaCodeSelect ref="areaCodeSelectRef" />
</template>
<style lang="scss">
@use "@/assets/login.scss";
.login-module-header-aux {
  height: 44px;
  width: 100%;
}
.register-box {
  &.modify-pwd-box {
    .reg-form-box {
      margin-top: 0;
    }
  }
}
.modify-pwd-box {
  &.register-box {
    height: auto;
    padding: 24px 42px;
  }
}
</style>
