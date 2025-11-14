<script setup lang="ts">
import {
  computed,
  onMounted,
  ref,
  provide,
  watchEffect,
  watch,
  Transition,
} from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
// import { useI18n } from "@/hooks/useI18n";
// import HeaderBox from '@/layout/header.vue'
import FooterBox from "@/layout/Footer.vue";
// import HeaderTitBox from '@/layout/HeaderTit.vue'
import { useServeArea } from "@/stores/modules/area";
import { useUserStore } from "@/stores/modules/user";
// import { usePromise } from "@/hooks/usePromise";
import { bgWhitePage } from "@/global/pageConfig";
import { ImAdapter } from "@/utils/im-adapter";
import { useConfigStore } from "@/stores/modules/config";

const isapp = ImAdapter.inApp();
const configStore = useConfigStore();
const userStore = useUserStore();
const VERSION = import.meta.env.VITE_VERSION;
const route = useRoute();
const serveAreaStore = useServeArea();
const pageLoading = ref(false);
const cachedViews = ref<any[]>([]);
// app 里面检测更新 star
// const confirmDelPopRef = ref<any>(null)
// app 里面检测更新 end

const newsShowBadge = computed(() => {
  return userStore.notifyNum > 0;
});
const footerShowBadge = computed(() => {
  return userStore.untreatedAmountNum > 0;
});
provide("newsShowBadge", newsShowBadge);
provide("footerShowBadge", footerShowBadge);

// app 里面检测更新 star
// const appVersion = computed(()=>userStore.appVersion)
// watch(
//   () => appVersion.value,
//   (nval, oldVal)=>{
//     console.log('---appVersion-watch---', nval, oldVal, VERSION)
//     if(+nval !== +oldVal){
//       confirmDelPopRef.value?.taggleDialog(true)
//     }
//   }
// )
// app 里面检测更新 end

// const pageTitle = computed(() => route.meta.title as string || '')
// const pageHeaderTp = computed(() => route.meta.headerTp || 'other')
const isNoFooter = computed(() => route.meta.noFooter);

const delViewsCacheFormName = (name: string) => {
  const idx = cachedViews.value.findIndex((item) => item === name);
  cachedViews.value.splice(idx, 1);
};
const clearViewsCache = () => {
  cachedViews.value = [];
};
// app 里面检测更新 star
// const reloadPage = () => {
//   window.location.reload()
// }
// app 里面检测更新 end
provide("doViewsCache", clearViewsCache);
provide("doDelViewsCacheFormName", delViewsCacheFormName);
watchEffect(() => {
  if (route.meta.keepAlive) {
    const idx = cachedViews.value.findIndex((item) => item === route.name);
    if (idx < 0) {
      cachedViews.value.push(route.name);
      if (cachedViews.value.length > 10) {
        cachedViews.value.shift();
      }
    } else {
      cachedViews.value.splice(idx, 1);
      cachedViews.value.push(route.name);
    }
  }
  setTimeout(() => {
    pageLoading.value = true;
  }, 100);
});
watch(
  () => route.name,
  (nval) => {
    if (bgWhitePage.includes(nval) || route.meta.bgColor === "white") {
      document.documentElement.classList.add("page-bg-white");
      // 给 body 元素添加类
      document.body.classList.add("page-bg-white");
    } else {
      document.documentElement.classList.remove("page-bg-white");
      // 给 body 元素删除类
      document.body.classList.remove("page-bg-white");
    }
  }
);
onMounted(async () => {
  // const family_version = window.localStorage.getItem('family_version')
  // if(family_version!==VERSION){
  //   location.reload()
  //   window.localStorage.setItem('family_version', VERSION)
  // }
  const queryParams = new URLSearchParams(window.location.search);
  const openuid = queryParams.get("openuid");
  if (openuid) {
    window.localStorage.setItem("openuid", openuid);
  }
  serveAreaStore.getArea();
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      // 在这里处理回车事件
      (document.activeElement as any).blur();
    }
  });
});
</script>

<template>
  <!-- <template v-if="route.name&&pageLoading&&pageHeaderTp !== 'tab'">
    <HeaderBox v-if="pageHeaderTp === 'index'" />
    <HeaderTitBox v-else :title="pageTitle" />
  </template> -->
  <div class="hk-main-container">
    <RouterView v-slot="{ Component }">
      <keep-alive :include="cachedViews">
        <component :is="Component" :key="route.name" />
      </keep-alive>
      <!-- <component :is="Component" :key="route.name" v-if="!route.meta.keepAlive" /> -->
    </RouterView>
    <!-- <Transition name="fade" mode="out-in" appear>
      <component :is="Component" :key="route.name" v-if="route.meta.keepAlive" />
    </Transition> -->
  </div>
  <!-- app 里面检测更新 star -->
  <!-- <ConfrimPopAgain 
    ref="confirmDelPopRef" 
    popClass="short-tips-pop" 
    :customFooter="true">
    <div class="short-tips-dialog">
      <div class="pd-dialog-content">发现新版本，即将刷新。{{ VERSION }}</div>
    </div>
    <template #customFooter>
      <div class="version-tips-btn">
        <BtmSingleBtn handleTxt="确定" :disable="true" @onHandle="reloadPage" />
      </div>
    </template>
  </ConfrimPopAgain> -->
  <!-- app 里面检测更新 end -->
  <!-- <PageLoading
    v-if="needLodingPage.includes(route.name)"
    :class="pageServeLoading ? 'page-loading-into' : 'page-loading-out'"
  /> -->
  <FooterBox v-show="pageLoading && !isNoFooter" />
</template>

<style lang="scss">
@use "@/assets/base.scss";
/* 渐变设置 */
.fade-enter-from,
.fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
.fade-enter-to,
.fade-leave-from {
  opacity: 1;
}
.fade-enter-active {
  transition: all 0.1s ease;
}
.fade-leave-active {
  transition: all 0.1s cubic-bezier(1, 0.6, 0.6, 1);
}

.opacity-enter-active,
.opacity-leave-active {
  transition: opacity 0.1s ease;
}

.opacity-enter-from,
.opacity-leave-to {
  opacity: 0;
}

.van-toast--loading {
  border-radius: 8px !important;
  height: 100px !important;
  min-height: 100px !important;
  width: 110px !important;
  padding: 0px !important;
  .van-toast__loading {
    .van-loading__spinner {
      height: 37px;
      width: 37px;
    }
  }
  .van-toast__text {
    font-size: 12px;
    font-weight: 500;
    margin-top: 6px;
  }
}
.version-tips-btn {
  padding-bottom: 20px;
}
</style>
