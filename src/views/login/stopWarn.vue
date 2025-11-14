<script setup lang="ts">
import { getUserInfo, logoutApi } from "@/api/login";
import { onMounted, inject } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { useConfigStore } from "@/stores/modules/config";
import { ImAdapter } from "@/utils/im-adapter";

const userStore = useUserStore();
const configStore = useConfigStore();
const clearViewsCache: any = inject("doViewsCache");
const router = useRouter();
const isapp = ImAdapter.inApp();
const loginOut = async () => {
  await logoutApi();
  clearViewsCache?.();
  await userStore.$reset();
  await configStore.$reset();
  sessionStorage.clear();
  localStorage.clear();
  userStore.updateUserInfo("homeSimple", []);
  router.replace("/login");
};
onMounted(() => {
  getUserInfo();
});
</script>
<template>
  <div class="stop-warn">
    <div class="stop-warn-back hk-flex hk-items-center" v-if="!isapp">
      <!-- <img
        class="left-arrow-back-img"
        src="@/assets/images/left-arrow-icon-b.png"
        alt=""
        srcset=""
        @click="loginOut"
      /> -->
      <SvgIcon
        class="left-arrow-back-icon"
        iconClass="left-arrow-icon"
        size="20"
        @click="loginOut"
      />
    </div>
    <div class="stop-warn-box">
      <img src="@/assets/images/stop-warn-img.png" alt="" />
      <div>账号已停用</div>
    </div>
  </div>
</template>

<style lang="scss">
.stop-warn {
  width: 100%;
  height: 100vh;
  display: flex;
  display: -webkit-flex;
  align-items: center;
  justify-content: center;
  .stop-warn-box {
    text-align: center;
    transform: translateY(-50px);
    div {
      color: #969696;
      font-size: 13px;
      line-height: 1;
    }
    img {
      width: 60px;
      margin-bottom: 8px;
    }
  }
  .stop-warn-back {
    width: 100%;
    height: 44px;
    position: fixed;
    padding: 0 14px;
    top: 0;
    left: 0;
  }
}
</style>
