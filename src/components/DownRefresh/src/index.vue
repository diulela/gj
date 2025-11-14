<script setup lang="ts" name="DownRefresh">
import { ref, reactive, computed, watchEffect, watch, nextTick } from "vue";
import { List, PullRefresh, Cell } from "vant";
import { Empty } from "@/components/HkEmpty";
import HkPullRefreshLoad from "@/components/HkPullRefreshLoad.vue";

const VanList = List;
const VanPullRefresh = PullRefresh;
const VanCell = Cell;

const props = withDefaults(
  defineProps<{
    headHeight?: number;
    dataList: any;
    pagination: { pageSize: number; page: number; total: number };
    emptyTxt?: string;
    emptyBtnTxt?: string;
    minHeight?: string;
    maxHeight?: string;
    loading?: boolean;
  }>(),
  {
    headHeight: 40,
    pagination: () => ({
      pageSize: 10,
      page: 1,
      total: 0,
    }),
    minHeight: "80vh",
    maxHeight: "",
    loading: false,
  }
);
const emits = defineEmits(["onLoad", "onRefresh"]);
const pullRefreshRef = ref<any>(null);
const isFinished = computed(
  () =>
    props.pagination.page * props.pagination.pageSize >= props.pagination.total
);
const refreshState = reactive<any>({
  isLoading: false,
  loading: false,
  finished: false,
});
const toLoad = () => {
  emits("onLoad");
};
const toRefresh = () => {
  emits("onRefresh");
};
const taggleRefreshState = (key: string, val: any) => {
  refreshState[key] = val;
};
watchEffect(() => {
  if (props.loading) {
    nextTick(() => {
      taggleRefreshState("isLoading", true);
    });
  } else {
    nextTick(() => {
      taggleRefreshState("isLoading", false);
    });
  }
});
const test = ref(false);
defineExpose({
  taggleRefreshState,
});
</script>
<template>
  <div class="hk-van-refresh-container">
    <!-- v-model="refreshState.isLoading" 
      :value="true"-->
    <van-pull-refresh
      class="hk-van-refresh"
      ref="pullRefreshRef"
      v-model="refreshState.isLoading"
      :head-height="headHeight"
      :disabled="loading"
      @refresh="toRefresh"
    >
      <!-- 下拉提示，通过 scale 实现一个缩放效果 -->
      <!-- <template #pulling="props"></template> -->

      <!-- 释放提示 -->
      <!-- <template #loosing></template> -->

      <!-- 加载提示 -->
      <template #loading>
        <HkPullRefreshLoad />
      </template>
      <slot name="loading">
        <div class="hk-pull-refresh-load-box">
          <HkPullRefreshLoad />
        </div>
      </slot>
      <template v-if="dataList">
        <van-list
          class="hk-van-list"
          v-model:loading="refreshState.loading"
          :finished="isFinished"
          @load="toLoad"
        >
          <div v-for="item in dataList" :key="item" class="hk-van-list-item">
            <slot :data="item" />
          </div>
        </van-list>
        <template v-if="!dataList.length && !refreshState.loading">
          <slot name="empty">
            <Empty
              :tips="emptyTxt"
              :btnTxt="emptyBtnTxt"
              class="hk-refresh-empty"
            />
          </slot>
        </template>
      </template>
    </van-pull-refresh>
    <!-- <template v-if="loading">
      <slot name="loading">
        <div class="hk-loading-box">
          <img
            loading="lazy"
            src="@/assets/images/page-loading.gif"
            alt="loading"
          />
        </div>
      </slot>
    </template> -->
  </div>
</template>
<style lang="scss">
.hk-van-refresh {
  min-height: v-bind(minHeight);
  height: v-bind(maxHeight);
  .van-pull-refresh__track .van-pull-refresh__head {
    transition: all 0.45s ease-in !important;
  }
}
.hk-van-refresh-container {
  position: relative;
}
.hk-loading-box {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  img {
    width: 64px;
    height: 64px;
    display: block;
  }
}
.hk-refresh-empty {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  text-align: center;
  padding-top: 100px;
  transition: all 0.45s ease-in;
  // transition: all .45s cubic-bezier(1, -0.38, 0, 1.26);
}
.hk-pull-refresh-load-box {
  height: 0;
  display: flex;
  display: -webkit-flex;
  justify-content: center;
  overflow: hidden;
  // transform: translate3d(0px, -40px, 0px);
  // transition: all .45s cubic-bezier(0.22, 0.61, 0.36, 1);
  transition: all 0.45s ease-in;
  transform: translate3d(0px, -34px, 0px);
  // transition: all .45s cubic-bezier(1, -0, 0, 1);
  transform-origin: 0 0;
  &.active {
    transform: translate3d(0px, 0px, 0px);
    // height: 40px;
    height: 34px;
  }
  .hk-pull-refresh-load {
    // margin-top: 8px;
    margin-top: 4.5px;
  }
}
</style>
