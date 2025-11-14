<script setup lang="ts">
import { ref, computed, watchEffect } from "vue";
import HeaderBox from "@/layout/header.vue";
import HeaderTitBox from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { bgWhitePage } from "@/global/pageConfig";
import { ImAdapter } from "@/utils/im-adapter";
import { useElementSize } from "@vueuse/core";
import { useConfigStore } from "@/stores/modules/config";
import { usePromise } from "@/hooks/usePromise";

const { isStaff } = usePromise();
const props = withDefaults(
  defineProps<{
    exitLoading?: boolean;
    pageLoading?: boolean;
    isBg?: boolean;
    containerClass?: string | object;
    mainClass?: string;
    showContentBg?: boolean;
    title?: string;
    loadType?: "headLoading" | "default" | "routeLoading";
    tag?: string;
  }>(),
  {
    exitLoading: false,
    pageLoading: false,
    isBg: false,
    containerClass: "",
    mainClass: "",
    showContentBg: false,
    title: "",
    loadType: "default",
    tag: "main",
  }
);
const isapp = ImAdapter.inApp();
const configStore = useConfigStore();
const auxBoxH = computed(() => configStore.systemHeight);
const headerEl = ref(null);
const isNoFooter = computed(() => route.meta.noFooter);
const pageTitle = computed(
  () => props.title || (route.meta.title as string) || ""
);
const pageHeaderTp = computed(() => route.meta.headerTp || "other");
const route = useRoute();
const { width, height } = useElementSize(headerEl);
</script>

<template>
  <!-- <main class="hk-flex main-layout-style"> -->
  <component :is="tag" :class="containerClass">
    <div
      class="main-layout-header"
      ref="headerEl"
      :class="{ 'layout-header-bg': isBg }"
    >
      <div
        class="applet-header-box"
        v-if="isapp"
        :style="{ height: `${auxBoxH}px` }"
      ></div>
      <slot name="header">
        <template v-if="route.name && pageHeaderTp !== 'tab'">
          <HeaderBox v-if="pageHeaderTp === 'index'" />
          <HeaderTitBox v-else :title="pageTitle" />
        </template>
      </slot>
      <slot name="headerScreen" />
      <slot name="headerStatistic" />
    </div>
    <div
      class="main-layout-content"
      :class="{
        'hk-pb-65': !isNoFooter,
        'main-layout-content-bg': showContentBg,
        [mainClass]: !!mainClass,
      }"
    >
      <div class="header-aux-box" :style="{ height: height + 'px' }"></div>
      <div class="aux-box-8px"></div>
      <template v-if="loadType === 'headLoading'">
        <div class="main-layout-ct-load" :class="{ active: exitLoading }">
          <HkPullRefreshLoad />
        </div>
      </template>
      <slot :headerHeight="height" />
    </div>
  </component>
  <PageLoading
    v-if="exitLoading && loadType === 'routeLoading'"
    :topHeight="height"
    :class="pageLoading ? 'page-loading-into' : 'page-loading-out'"
  />
  <PageDataLoading
    v-if="exitLoading && loadType === 'default'"
    :topHeight="height"
    :class="pageLoading ? 'page-loading-into' : 'page-loading-out'"
  />
</template>
<style lang="scss">
.main-layout-style {
  flex-direction: column;
  -ms-flex-direction: column;
  height: 100vh;
}
.main-layout-header {
  width: 100%;
  // background-color: $mian-style-color;
  background-color: #fff;
  position: fixed;
  top: 0;
  left: 50%;
  right: 0;
  z-index: 99;
  transform: translateX(-50%);
  max-width: $main-max-w;
  &.layout-header-bg {
    background-size: 100% auto;
  }
}
.applet-header-box {
  width: 100%;
  height: 44px;
}
.header-aux-box {
  width: 100%;
}
.main-layout-content-bg {
  background: linear-gradient(180deg, #ffffff 0%, #ffffff 114px, #f7f7f7 134px);
}
.main-layout-ct-load {
  height: 0;
  display: flex;
  display: -webkit-flex;
  justify-content: center;
  overflow: hidden;
  transform: translate3d(0px, -34px, 0px);
  // transition: all .45s cubic-bezier(1, -0, 0, 1);
  transition: all 0.45s ease-in;
  transform-origin: 0 0;
  &.active {
    transform: translate3d(0px, 0px, 0px);
    height: 34px;
  }
  .hk-pull-refresh-load {
    margin-top: 8px;
  }
}
</style>
