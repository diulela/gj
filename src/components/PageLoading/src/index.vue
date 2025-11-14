<script setup lang="ts" name="PageLoadingBox">
import { onMounted, onActivated } from "vue";

const props = withDefaults(defineProps<{
  topHeight?: number
}>(), {
  topHeight: 0
})

const dealPageLoadingEleErr = () => {
  const pageLoadingEle: any = document.querySelector(".page-loading-box");
  setTimeout(() => {
    if (pageLoadingEle?.classList?.contains("page-loading-out")) {
      setTimeout(() => {
        pageLoadingEle.style.display = "none";
      }, 200);
    }
  }, 400);
};
onActivated(() => {
  dealPageLoadingEleErr();
});
onMounted(() => {
  const pageLoadingEle: any = document.querySelector(".page-loading-box");
  pageLoadingEle?.addEventListener("transitionend", function (event: any) {
    if (event.propertyName === "opacity") {
      // 过渡结束后隐藏元素
      pageLoadingEle.style.display = "none";
    }
  });
  dealPageLoadingEleErr();
});
</script>
<template>
  <div class="page-loading-box" :style="{ height: `calc(100vh - ${topHeight}px)`, top: `${topHeight}px` }">
    <img loading="lazy" src="@/assets/images/page-loading.gif" alt="" :style="{ transform: `translateZ(0) translateY(-${topHeight}px)` }" />
  </div>
</template>
<style lang="scss">
.page-loading-box {
  position: fixed;
  left: 0;
  display: flex;
  display: -webkit-flex;
  top: 0;
  width: 100vw;
  z-index: 100;
  background-color: #fff;
  justify-content: center;
  align-items: center;
  opacity: 1;
  transition: opacity 0.2s cubic-bezier(1, 0.6, 0.6, 1);
  // transform .2s cubic-bezier(1, 0.6, 0.6, 1)
  img {
    width: 64px;
    height: 64px;
    display: block;
    // transform: translateZ(0) translateY(-64px);
    will-change: opacity;
  }
}
.page-loading-into {
  &.page-loading-box {
    display: flex !important;
    display: -webkit-flex !important;
    opacity: 1;
  }
}
.page-loading-out {
  &.page-loading-box {
    opacity: 0;
    // transform: translateX(100%);
  }
}
</style>
