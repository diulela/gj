<script setup lang="ts">
import { ref, reactive, computed, onUnmounted, onMounted } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button, showToast } from "vant";
import { useDebounceFn } from "@vueuse/core";
import { register, imRegisterApi, imLoginApi } from "@/api/login";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { useHkToast } from "@/hooks/useHkToast";
import { sendCodeApi } from "@/api/login";
import { useUserStore } from "@/stores/modules/user";
import { ImAdapter } from "@/utils/im-adapter";
import { useLogin } from "@/hooks/useLogin";

const { t } = useI18n();
// const { shareCode } = route.query
const confirmDelPopRef = ref<any>(null);
const queryParams = new URLSearchParams(window.location.search);
const shareCode = queryParams.get("shareCode");
const userStore = useUserStore();
const { setShareCode } = useShareCodeLocal();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { afterLoginHandle } = useLogin();
let countdownTimer: any = null;
const regLoading = ref(false);
const isQlApp = ref(false);
const openuid = window.localStorage.getItem('openuid')
const isAppAuth = reactive({
  isAppPage: openuid?2:ImAdapter.inApp()?2:1,
})
const areaCodeSelectRef = ref<any>(null);
const formData = reactive({
  account: "",
  pwd: "",
  verCode: "",
});
const codeValue = ref(86);
const btnDisable = computed(() => !(formData.account && formData.verCode));
const codeData = reactive({
  isCountdown: false,
  countdownNum: 60,
});
const toSelectCode = () => {
  areaCodeSelectRef.value.taggleVisible(true);
};
const changeAreaCode = (data: any) => {
  codeValue.value = data.dialCode;
};
const doRegister = (imToken?: any) => {
  const params: any = {
    phone: "+" + codeValue.value + formData.account,
    code: formData.verCode,
    shareCode: shareCode as string,
  };
  if (imToken) {
    params.imToken = imToken;
  }
  register(params)
    .then(async (res) => {
      if (res.code === 0) {
        // if(shareCode){
        //   removerShareCode()
        // }
        if (res.data.message) {
          showToast({
            message: res.data.message,
          });
        }
        // pushName('SetPwd', { tel: '+' + codeValue.value + formData.account, code: formData.verCode, type: 1 })
        afterLoginHandle(res, shareCode as string);
      } else {
        showToast({
          message: res.msg,
        });
      }
    })
    .finally(() => {
      regLoading.value = false;
    });
};
const nextStep = () => {
  if (regLoading.value) {
    return;
  }
  regLoading.value = true;
  // let isapp = ImAdapter.inApp();
  // if (isapp) {
  //   ImAdapter.dologin("family").then(res=>{
  //     doRegister(res);
  //   })
  // }else{
  //   doRegister()
  // }
  doRegister();
};
const getVerCodeDeb = useDebounceFn(() => {
  if (!formData.account) {
    hkMessage("请填写手机号码");
    return;
  }
  if (!codeData.isCountdown) {
    codeData.isCountdown = true;
    sendCodeApi({
      phone: "+" + codeValue.value + formData.account,
      type: 2,
    }).then((res) => {
      if (res.code === 0) {
        countdown();
      } else {
        hkMessage(res.msg);
      }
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
const showQlLogin = () => {
  confirmDelPopRef.value.taggleDialog(true);
};
const doImLogin = async () => {
  if(openuid){
    regLoading.value = true
    imRegisterApi({
      imToken: openuid,
      shareCode: shareCode as string,
      typ: 1
    }).then(async res=>{
      if(res.code === 0){
        if(res.data?.token){
          afterLoginHandle(res, shareCode as string);
        }
      }else{
        hkMessage(res.msg)
      }
    }).finally(()=>{
      regLoading.value = false
    })
    return
  }

  const imToken: string = await ImAdapter.dologin("family");
  if (imToken) {
    isAppAuth.isAppPage = 2;
  } else {
    isAppAuth.isAppPage = 1;
    return;
  }
  regLoading.value = true;
  imRegisterApi({
    imToken,
    typ: 1,
    shareCode: shareCode as string,
  })
    .then(async (res) => {
      if (res.code === 0) {
        if (res.data?.token) {
          afterLoginHandle(res, shareCode as string);
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      regLoading.value = false;
    });
};
onMounted(() => {
  isQlApp.value = ImAdapter.inApp();
  if (shareCode) {
    setShareCode(shareCode as string);
  }
  if(isQlApp.value||openuid){
    doImLogin()
  }

});
onUnmounted(() => {
  if (countdownTimer) {
    clearTimeout(countdownTimer);
    countdownTimer = null;
  }
});
</script>
<template>
  <div class="register-box">
    <template v-if="isAppAuth.isAppPage === 1">
      <div class="reg-big-tit">{{ t("base.registerTxt") }}</div>
      <div class="reg-sec-tit">{{ t("base.registerDescTxt") }}</div>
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
              maxlength="20"
              type="number"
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
              maxlength="6"
              type="number"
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
        :disabled="btnDisable"
        :loading="regLoading"
        type="primary"
        @click="nextStep"
        >{{ t("base.nextStep") }}</Button
      >
      <div class="login-other-box hk-flex hk-items-center">
        <div
          class="hk-flex hk-items-center"
          @click="pushName('Login')"
          v-if="!isQlApp"
        >
          已有账号，前去登录
          <!-- <SvgIcon style="margin-left: 2px;" iconClass="right-arrow-icon" size="12" color="#999999" /> -->
          <img
            class="go-login-arraw"
            src="@/assets/images/right-arrow-icon.png"
            alt=""
            srcset=""
          />
        </div>
        <!-- <div class="hk-flex hk-items-center" @click="doImLogin" v-if="isQlApp">
          <img
            class="qingliao-logo"
            src="@/assets/images/qingliao-logo.png"
            alt=""
          />
          第三方授权登录
          <img
            class="go-login-arraw"
            src="@/assets/images/right-arrow-icon.png"
            alt=""
            srcset=""
          />
        </div> -->
      </div>
    </template>
    <template v-if="isAppAuth.isAppPage === 2">
      <div class="ql-auth-page">
        <img
          class="auth-logo-png"
          src="@/assets/images/logo-label.png"
          alt=""
          srcset=""
        />
        <div class="auth-logo-label">正在登录中</div>
      </div>
    </template>
  </div>
  <AreaCodeSelect ref="areaCodeSelectRef" @onChange="changeAreaCode" />
  <ConfrimPopAgain
    ref="confirmDelPopRef"
    popClass="short-tips-pop"
    :loading="regLoading"
    :customFooter="true"
    @onConfirm="doImLogin"
  >
    <div class="short-tips-dialog">
      <div class="pd-dialog-content">是否使用第三方授权登录?</div>
    </div>
  </ConfrimPopAgain>
</template>
<style lang="scss">
@use "@/assets/login.scss";
.go-login-arraw {
  width: 12px;
  height: 12px;
}
.qingliao-logo {
  width: 20px;
  height: 20px;
  margin-right: 4px;
}
</style>
