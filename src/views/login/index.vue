<script setup lang="ts">
import { ref, reactive, onUnmounted, onMounted, computed } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { Field, Button } from "vant";
import { useDebounceFn, useThrottleFn } from "@vueuse/core";
import { useRouter } from "vue-router";
import { login, sendCodeApi, imLoginApi } from "@/api/login";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import EyeCloseIcon from "@/assets/images/eye-close.png";
import EyeOpenIcon from "@/assets/images/eye-open.png";
import { ImAdapter } from "@/utils/im-adapter";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { useLogin } from "@/hooks/useLogin";

const { t } = useI18n();
const router = useRouter();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { afterLoginHandle } = useLogin();
const userStore = useUserStore();
let countdownTimer: any = null;
const queryParams = new URLSearchParams(window.location.search);
const shareCode: any = queryParams.get("shareCode");
const { getShareCode, removerShareCode, setShareCode } = useShareCodeLocal();
const areaCodeSelectRef = ref<any>(null);
const loginLoading = ref<boolean>(false);
const formData = reactive({
  account: "",
  pwd: "",
  verCode: "",
});
const openuid = window.localStorage.getItem('openuid')
const isAppAuth = reactive({
  isAppPage: openuid?2:ImAdapter.inApp()?2:1,
})

const codeValue = ref(86);
const pageType = ref<number>(0); // 0 初始 1 密码登录 2 短信登录
const btnDisable = computed(() => {
  return pageType.value === 1
    ? !!formData.account && !!formData.pwd
    : !!formData.account && !!formData.verCode;
});
const pwdInputVisible = ref<boolean>(false);
const codeData = reactive({
  isCountdown: false,
  countdownNum: 60,
});
const toSelectCode = () => {
  areaCodeSelectRef.value.taggleVisible(true);
};
const tagglePwdVisible = () => {
  pwdInputVisible.value = !pwdInputVisible.value;
};
const taggleLoginTp = (tp: number) => {
  pageType.value = tp;
};
const changeAreaCode = (data: any) => {
  codeValue.value = data.dialCode;
};
const toLogin: any = useThrottleFn(() => {
  if (loginLoading.value) {
    return;
  }
  loginLoading.value = true;
  // let isapp = ImAdapter.inApp();
  // if (isapp) {
  //   ImAdapter.dologin("family").then(res=>{
  //     doLogin(res);
  //   })
  // }else{
  //   doLogin()
  // }
  doLogin();
}, 800);
const doLogin = (imToken?: any) => {
  const params: any = {
    phone: "+" + codeValue.value + formData.account,
  };
  if (pageType.value === 1) {
    params.password = formData.pwd;
  } else {
    params.code = formData.verCode;
  }
  if (imToken) {
    params.imToken = imToken;
  }
  login(params)
    .then(async (res) => {
      if (res.code === 0) {
        // if(userStore.userInfo?.isSetPassword){
        //   pushName('Home')
        // }else{
        //   pushName('SetPwd', { tel: '+' + codeValue.value + formData.account, code: formData.verCode, type: 1 })
        // }
        afterLoginHandle(res, shareCode || getShareCode());
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      loginLoading.value = false;
    });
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
const gotoPage = (name: string) => {
  router.push({
    name,
  });
};
const toFindPwd = () => {
  gotoPage("FindPwd");
};
const imLogin = async () => {
  if (openuid) {
    imLoginApi({
      imToken: openuid,
      shareCode: shareCode || getShareCode(),
      typ: 1
    }).then(async res=>{
      if(res.code === 0){
        if(res.data?.token){
          afterLoginHandle(res, shareCode);
        }
      }else{
        hkMessage(res.msg)
      }
    })
    return 
  }
  let isapp = ImAdapter.inApp();
  if (isapp) {
    const imToken: string = await ImAdapter.dologin("family");
    console.log("------imToken------", imToken);
    if (imToken) {
      isAppAuth.isAppPage = 2;
    } else {
      isAppAuth.isAppPage = 1;
      return;
    }
    imLoginApi({
      imToken,
      typ: 1,
      shareCode: shareCode || getShareCode(),
    }).then(async (res) => {
      if (res.code === 0) {
        if (res.data?.token) {
          afterLoginHandle(res, shareCode);
        }
      } else {
        hkMessage(res.msg);
      }
    });
  }
};
onUnmounted(() => {
  if (countdownTimer) {
    clearTimeout(countdownTimer);
    countdownTimer = null;
  }
});
onMounted(() => {
  pageType.value = 1;
  imLogin();
});
</script>
<template>
  <div class="register-box">
    <template v-if="isAppAuth.isAppPage === 1">
      <div
        class="sms-login-comeback"
        v-if="pageType === 2"
        @click="taggleLoginTp(1)"
      >
        <SvgIcon
          class="left-arrow-back-icon"
          iconClass="left-arrow-icon"
          size="20"
          color="#0D0D0D"
        />
        <!-- <img
          class="left-arrow-back-img"
          src="@/assets/images/left-arrow-icon-b.png"
          alt=""
          srcset=""
        /> -->
      </div>
      <div class="reg-big-tit">
        {{ pageType === 1 ? t("base.loginTxt") : t("base.smsLoginTxt") }}
      </div>
      <div class="reg-sec-tit">{{ t("base.loginDescTxt") }}</div>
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
        <div
          class="reg-form-item rf-mt-24 hk-flex hk-items-center"
          v-if="pageType === 2"
        >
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
        <div
          class="reg-form-item rf-mt-24 hk-flex hk-items-center"
          v-if="pageType === 1"
        >
          <div class="reg-field-box">
            <Field
              v-model="formData.pwd"
              :type="pwdInputVisible ? 'text' : 'password'"
              :placeholder="t('base.setPwdPld')"
              clearable
              clear-icon="cross"
              maxlength="30"
            >
              <template #right-icon>
                <!-- <SvgIcon 
                  :iconClass="pwdInputVisible?'eye-open':'eye-close'" 
                  size="16" 
                  color="#0D0D0D" 
                  @click="tagglePwdVisible" 
                /> -->
                <img
                  class="pwd-taggle-icon"
                  :src="pwdInputVisible ? EyeOpenIcon : EyeCloseIcon"
                  @click="tagglePwdVisible"
                  alt=""
                />
              </template>
            </Field>
          </div>
        </div>
      </div>
      <div class="login-fgpwd-box hk-flex" v-if="pageType === 1">
        <div @click="toFindPwd">{{ t("base.forgetPwdTxt") }}</div>
      </div>
      <Button
        class="reg-step-btn"
        :class="{ 'sms-reg-step-btn': pageType === 2 }"
        type="primary"
        :disabled="!btnDisable"
        :loading="loginLoading"
        @click="toLogin"
        >{{ pageType === 1 ? t("base.nextStep") : "登录" }}</Button
      >
      <div
        class="login-other-box hk-flex hk-items-center"
        v-if="pageType === 1"
      >
        <div @click="gotoPage('Register')">{{ t("base.accRegTxt") }}</div>
        <div></div>
        <div @click="taggleLoginTp(2)">{{ t("base.smsLoginTxt") }}</div>
      </div>
      <!-- <div class="reg-step-btn" @click="toTest">测试</div> -->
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
</template>
<style lang="scss">
@use "@/assets/login.scss";
.reg-sec-tit,
.reg-big-tit {
  position: relative;
  z-index: 2;
}
.login-fgpwd-box {
  color: #969696;
  font-size: 13px;
  margin-top: 12px;
  line-height: 1;
  justify-content: flex-end;
}
.sms-login-comeback {
  position: absolute;
  top: 14px;
  left: 21px;
}
</style>
