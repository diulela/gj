<script setup lang="ts">
import { ref, onMounted } from "vue";
import { Button } from "vant";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { imLoginApi } from "@/api/login";
import { ImAdapter } from "@/utils/im-adapter";
import { useGlobalData } from "@/hooks/useGlobalData";
import { doLinkHref } from "@/router/config";
import { useShareCodeLocal } from '@/utils/manageLocal'
import { useLogin } from "@/hooks/useLogin";

const loginLoading = ref<boolean>(false);
const userStore = useUserStore();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { getLoginDate } = useGlobalData();
const { setShareCode, getShareCode } = useShareCodeLocal()
const { afterLoginHandle } = useLogin();
const imLogin = async () => {
  loginLoading.value = true;
  let isapp = ImAdapter.inApp();
  if (isapp) {
    const imToken: string = await ImAdapter.dologin("family");
    console.log("---ql--imToken-------", imToken);
    imLoginApi({
      imToken,
      typ: 1,
    })
      .then(async (res) => {
        if (res.code === 0) {
          if (res.data?.token) {
            // userStore.setToken(res.data?.token);
            // await getLoginDate();
            // const shareCode = getShareCode()
            // sessionStorage.clear();
            // if(shareCode){
            //   setShareCode(shareCode)
            // }
            // doLinkHref();
            const shareCode: string = getShareCode() as string;
            afterLoginHandle(res, shareCode);
          }
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        loginLoading.value = false;
      });
  } else {
    loginLoading.value = false;
  }
};
onMounted(() => {
  imLogin();
});
</script>

<template>
  <div class="ql-auth-box">
    <!-- <div class="ql-auth-content hk-flex">
      <img class="ql-logo-png" src="@/assets/images/page-loading.gif" alt="" srcset="" />
      <div class="ql-logo-txt">登录中...</div>
    </div>
    <Button class="ql-auth-btn" type="primary" :disabled="loginLoading" :loading="loginLoading" @click="imLogin">第三方授权</Button> -->
    <PageLoading class="page-loading-into" />
  </div>
</template>

<style lang="scss">
.ql-auth-box {
  padding: 121px 42px 0;
  height: 100vh;
  background-color: #fff;
  background-repeat: no-repeat;
  background-size: 100% auto;
  .ql-auth-btn {
    width: 100%;
    height: 44px;
    margin-top: 116px;
    opacity: 1;
    border-radius: 22px;
    .van-button__text {
      font-size: 14px;
      font-weight: 500;
    }
  }
}
.ql-auth-content {
  flex-direction: column;
  -ms-flex-direction: column;
  justify-items: center;
  align-items: center;
  .ql-logo-png {
    height: 60px;
    width: 60px;
    display: block;
  }
  .ql-logo-txt {
    font-size: 14px;
    color: #8c8c8c;
    margin-top: 20px;
    line-height: 1;
  }
}
</style>
