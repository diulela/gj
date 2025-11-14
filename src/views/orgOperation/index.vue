<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { Tab, Tabs } from "vant";
import OrgOperPay from "@/views/orgOperation/pay.vue";
import OrgOperClockIn from "@/views/orgOperation/clockIn.vue";
import OrgOperAdvance from "@/views/orgOperation/advance.vue";
import OrgOperAskForLeave from "@/views/orgOperation/askForLeave.vue";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";
import { useOrgOperation } from "@/views/orgOperation";

const { isHk, isAdmin } = usePromise();
const active = ref<number>(0);
const userStore = useUserStore();
const onlyType = computed(() => {
  return !!route.query.onlyType;
});
const compMap: any = {
  0: OrgOperPay,
  1: OrgOperClockIn,
  2: OrgOperAskForLeave,
  3: OrgOperAdvance,
};

const { getOrgOperationCache, removeOrgOperationCache } = useOrgOperation();

const route = useRoute();
const userInfo = computed(() => {
  return userStore.userInfo;
});

const title = computed(() => {
  if (!isAdmin.value && !onlyType.value) {
    return null;
  }
  let type = +(route.query.type || route.query.onlyType || 0);
  switch (+type) {
    case 0:
      return "支出";
    case 1:
      return "打卡";
    case 2:
      return "请假";
    case 3:
      return "申请备用金";
  }
});

onMounted(() => {
  const cacheInfo = getOrgOperationCache();
  if (cacheInfo.type) {
    removeOrgOperationCache();
    active.value = +cacheInfo.type;
  } else if (route.query.onlyType) {
    active.value = +route.query.onlyType;
  } else {
    active.value = route.query.type ? Number(route.query.type) : 0;
  }
});
</script>

<template>
  <MainContainer
    :exitLoading="false"
    :pageLoading="false"
    :containerClass="{ 'org-oper-main': !isAdmin && !onlyType }"
    :title="title"
  >
    <template #headerScreen v-if="!isAdmin && !onlyType">
      <div class="hk-flex org-oper-header">
        <Tabs v-model:active="active" :ellipsis="false">
          <Tab :name="0" title="支出" />
          <Tab v-if="!isHk" :name="1" title="打卡" />
          <Tab :name="3" title="备用金" />
        </Tabs>
      </div>
    </template>
    <div class="org-oper-content">
      <Transition :name="!isAdmin && !onlyType ? 'opacity' : ''" mode="out-in">
        <component :is="compMap[active]" :userInfo="userInfo" />
      </Transition>
    </div>
  </MainContainer>
</template>

<style lang="scss">
.org-oper-main {
  .main-layout-header {
    box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.06);
  }
}
.org-oper-header {
  padding: 0 24px 4px;
  .van-tabs--line {
    .van-tabs__wrap {
      height: 30px;
    }
  }
  .van-tab {
    padding: 0;
    margin-right: 28px;
  }
  .van-tabs__line {
    width: 24px;
    height: 2px;
    background-color: $mian-style-color;
  }
}
.org-oper-content {
  background-color: #fff;
}
</style>
