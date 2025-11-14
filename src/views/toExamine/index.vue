<script setup lang="ts">
import { ref, onMounted, computed, reactive } from "vue";
import { Tab, Tabs, Badge } from "vant";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import ToExaminePay from "@/views/toExamine/pay.vue";
import ToExamineAdvance from "@/views/toExamine/advance.vue";
import ToExamineLeave from "@/views/toExamine/askForLeave.vue";
import { useToExamine } from "@/views/toExamine";
import { usePageLoading } from "@/hooks/usePageLoading";

const active = ref<number>(0);
const userStore = useUserStore();
const { pageLoading, endPageLoading } = usePageLoading({});
const examineNum = computed(() => {
  return {
    untreatedAmountNum: userStore.waitDealMsg.untreatedAmountNum,
    untreatedLeaveNum: userStore.waitDealMsg.untreatedAttendanceNum,
    untreatedPayNum: userStore.waitDealMsg.untreatedPayNum,
  };
});
const compMap: any = {
  0: ToExaminePay,
  1: ToExamineLeave,
  2: ToExamineAdvance,
};

const route = useRoute();
const { getExamineCache, removeExamineCache } = useToExamine();

const userInfo = computed(() => {
  return userStore.userInfo;
});

const updateNotifyNum = () => {
  userStore.putNotifyNum();
}

defineOptions({
  name: "ToExaminePay",
});

onMounted(() => {
  console.log('------主页面-----')
  userStore.putNotifyNum();
  endPageLoading();
  const cacheInfo = getExamineCache();
  if (cacheInfo.type) {
    removeExamineCache();
    active.value = +cacheInfo.type;
  } else {
    active.value = route.query.type ? Number(route.query.type) : 0;
  }
});
</script>

<template>
  <MainContainer
    :exitLoading="false"
    :pageLoading="pageLoading"
    containerClass="to-examine-main"
  >
    <template #headerScreen>
      <div class="hk-flex to-examine-header">
        <Tabs v-model:active="active" :ellipsis="false" @change="updateNotifyNum">
          <Tab>
            <template #title>
              <Badge :content="examineNum.untreatedPayNum" :show-zero="false">
                <div>支出</div>
              </Badge>
            </template>
          </Tab>
          <Tab>
            <template #title>
              <Badge :content="examineNum.untreatedLeaveNum" :show-zero="false">
                <div>打卡</div>
              </Badge>
            </template>
          </Tab>
          <Tab>
            <template #title>
              <Badge
                :content="examineNum.untreatedAmountNum"
                :show-zero="false"
              >
                <div>备用金</div>
              </Badge>
            </template>
          </Tab>
        </Tabs>
      </div>
    </template>
    <template #default="{ headerHeight }">
      <div class="to-examine-content" :style="{ '--header-height': headerHeight + 'px' }">
        <!-- <Transition name="fade" mode="out-in"> -->
          <KeepAlive :max="3">
            <component :is="compMap[active]" :userInfo="userInfo" :key="active" />
          </KeepAlive>
        <!-- </Transition> -->
      </div>
    </template>
  </MainContainer>
</template>

<style lang="scss">
@use "@/assets/css/payDetails.scss";
.to-examine-header {
  padding: 0 20px 4px;
  .van-tabs--line {
    .van-tabs__wrap {
      height: 30px;
      overflow: visible;
    }
  }
  .van-tab__text--ellipsis {
    overflow: visible;
  }
  .van-tab {
    padding: 0;
    margin-right: 28px;
  }
  .van-tabs__line {
    width: 24px;
    height: 2px;
    background-color: $mian-style-color;
    bottom: 0;
  }
  .van-tabs__nav--line {
    padding-bottom: 0;
    overflow: visible;
  }
}
.to-examine-content {
  padding: 8px 7px;
  position: fixed;
  top: var(--header-height);
  left: 0;
  width: 100%;
  max-width: 750px;
  bottom: 0;
  overflow-y: auto;
  // height: calc(100vh - var(--header-height));
  .hk-refresh-empty {
    padding-top: 187px;
  }
}
@media (min-width: 750px) {
  .to-examine-content{
    left: 50%;
    margin-left: -375px;
  }
}
</style>
