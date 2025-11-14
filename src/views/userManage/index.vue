<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { ref, onMounted, computed } from "vue";
import { Tab, Tabs, Badge, Icon } from "vant";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import Employee from "@/views/userManage/employee.vue";
import InvitePopup from "@/views/userManage/components/invitePopup.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePageLoading } from "@/hooks/usePageLoading";

const userStore = useUserStore();
const { pushName } = usePageRoute();
const { pageLoading, endPageLoading } = usePageLoading();
const invitePopup = ref<InstanceType<typeof InvitePopup>>();

const route = useRoute();
const active = ref<number>(route.query.type ? Number(route.query.type) : 0);
const userInfo = computed(() => {
  return userStore.userInfo;
});
onMounted(() => {
  active.value = route.query.type ? Number(route.query.type) : 0;
  userStore.putNotifyNum();
  let userCache: any = window.sessionStorage.getItem("userCache");
  if (userCache) {
    userCache = JSON.parse(userCache);
    if (userCache.active) {
      active.value = +userCache.active;
    }
    window.sessionStorage.removeItem("userCache");
  }
});

const jumpItem = () => {
  window.sessionStorage.setItem(
    "userCache",
    JSON.stringify({
      active: active.value,
    })
  );
};
</script>

<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="user-manage-main"
  >
    <template #header>
      <HeaderTit
        title="人员管理"
        :customBack="true"
        @on-come-back="pushName('Home')"
      />
    </template>
    <div class="user-manage-content">
      <Transition name="fade" mode="out-in">
        <Employee
          :userInfo="userInfo"
          @jumpItem="jumpItem"
          @end-loading="endPageLoading"
        />
      </Transition>
    </div>
    <div class="user-manage-footer">
      <div
        class="user-manage-footer-btn"
        @click="invitePopup?.taggleVisible(true)"
      >
        <img src="@/assets/images/add-handle-b.png" alt="" />
        邀请新成员
      </div>
    </div>
    <InvitePopup ref="invitePopup" />
  </MainContainer>
</template>

<style lang="scss">
.user-manage-main {
  .header-aux-box {
    flex-shrink: 0;
  }
  .main-layout-content {
    display: flex;
    flex-direction: column;
    height: 100vh;
  }
  .user-manage-content {
    padding: 8px 7px;
    // flex: 1;
    // overflow-y: auto;
    padding-bottom: 82px;
  }
  .user-manage-footer {
    position: fixed;
    bottom: 0;
    left: 50%;
    right: 0;
    height: 82px;
    background-color: #fff;
    padding-bottom: 34px;
    transform: translateX(-50%);
    max-width: $main-max-w;
    width: 100%;
  }
  .user-manage-footer-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #0d0d0d;
    > img {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    text-align: center;
    font-size: 13px;
    line-height: 48px;
    font-weight: 500;
  }
}
.user-manage-header {
  padding: 0 24px 4px;
  .van-tabs--line {
    .van-tabs__wrap {
      height: 30px;
      overflow: visible;
    }
  }
  .van-tab__text--ellipsis {
    flex-shrink: 0;
    display: flex;
    font-size: 14px;
    overflow: visible;
  }
  .van-tab {
    padding: 0;
    margin-right: 0px;
  }
  .van-tabs__line {
    width: 24px;
    height: 2px;
    background-color: $mian-style-color;
    bottom: 0;
  }
  .van-tabs__nav--line {
    padding-bottom: 0;
    gap: 28px;
  }
}
</style>
