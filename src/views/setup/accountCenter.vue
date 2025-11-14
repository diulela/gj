<script lang="ts" setup>
import { ref, inject, onMounted } from "vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";
import { useHkToast } from "@/hooks/useHkToast";
import { removeBossApi, removeBossCheckApi } from "@/api/set";
import { useConfigStore } from "@/stores/modules/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { ImAdapter } from "@/utils/im-adapter";

const confirmPopRef = ref<any>(null);
const isQlApp = ref<boolean>(false);
const { auth } = usePromise();
const { hkMessage } = useHkToast();
const { pushName, comeback, replacePath } = usePageRoute();
const clearViewsCache: any = inject("doViewsCache");
const userStore = useUserStore();
const configStore = useConfigStore();
const showLogOffAccount = () => {
  removeBossCheckApi()
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value.taggleDialog(true);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const logOffAccount = () => {
  removeBossApi().then(async (res) => {
    if (res.code === 0) {
      hkMessage("账号注销成功");
      clearViewsCache?.();
      await userStore.$reset();
      await configStore.$reset();
      sessionStorage.clear();
      localStorage.clear();
      userStore.updateUserInfo("homeSimple", []);
      confirmPopRef.value.taggleDialog(false);
      replacePath("/login");
    } else {
      hkMessage(res.msg);
    }
  });
};
onMounted(() => {
  isQlApp.value = ImAdapter.inApp();
});
</script>
<template>
  <MainContainer>
    <template #default>
      <div class="add-home-box container-setPx">
        <div class="add-home-form">
          <!-- 
            :label="userStore.userInfo.isSetPassword?'修改密码':'设置密码'"  -->
          <BaseInfoItem
            label="修改密码"
            :isHaveRArrow="true"
            @onHandle="
              userStore.userInfo.isSetPassword
                ? pushName('UpdatePwd')
                : pushName('SetPwd', { type: 1 })
            "
          >
          </BaseInfoItem>
          <!-- <BaseInfoItem
            v-if="auth === 1"
            label="注销账号"
            :isHaveRArrow="true"
            @onHandle="showLogOffAccount"
          ></BaseInfoItem> -->
        </div>
      </div>
      <!-- <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box footer-btn-z99box" v-show="!isQlApp">
        <LogoutBtn />
      </div> -->
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="staff-details-dialog-box"
        :customFooter="true"
        @onConfirm="logOffAccount"
      >
        <div class="staff-details-dialog">
          <div class="pd-dialog-content">
            确定注销账号?
            <!-- <p>提示：请先删除您的所有家庭</p> -->
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberDetails.scss";
.staff-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}
.staff-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
    p {
      margin: 12px 0 0;
      font-size: 12px;
      color: #e03121;
      font-weight: 500;
    }
  }
}
.footer-btn-box {
  &.footer-btn-z99box {
    z-index: 99;
  }
}
</style>
