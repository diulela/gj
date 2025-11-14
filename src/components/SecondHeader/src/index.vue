<script setup lang="ts" name="secondHeader">
import { ref, onMounted } from "vue";
import { useUserStore } from "@/stores/modules/user";
import { useGlobalData } from "@/hooks/useGlobalData";

const props = withDefaults(
  defineProps<{
    noScreen?: boolean;
    existBtm?: boolean;
    exitStatistic?: boolean;
    headerBtmW?: boolean;
  }>(),
  {
    noScreen: false,
    exitStatistic: false,
    existBtm: true,
    headerBtmW: false,
  }
);
const userStore = useUserStore();
const { getHomeNum } = useGlobalData();
const showNoHome = ref<boolean>(false);
// onActivated(async ()=>{
//   await getHomeNum()
//   const homeList:any[] = await userStore.homeSimple
//   showNoHome.value = homeList.length === 0
// })
onMounted(async () => {
  // const homeList = await userStore.getSimpleHomeLs
  await getHomeNum();
  const homeList: any[] = await userStore.homeSimple;
  showNoHome.value = homeList.length === 0;
});
</script>
<template>
  <div
    class="second-header-box"
    :class="
      noScreen
        ? 'header-h-noScreen'
        : exitStatistic
          ? 'header-h-49'
          : 'header-h-53'
    "
  >
    <div class="second-header-content hk-flex">
      <div
        class="second-header-div"
        :class="{
          'second-header-nop': noScreen,
          'second-header-pt20': exitStatistic,
        }"
      >
        <slot />
      </div>
      <div
        class="second-header-btm"
        :class="{ 'bg-white': showNoHome || headerBtmW }"
        v-if="existBtm"
      ></div>
    </div>
  </div>
</template>
<style lang="scss">
.second-header-box {
  // background-color: $mian-style-color;
  // position: fixed;
  // right: 0;
  // left: 0;
  // top: 59px;
  // z-index: 98;
  &.header-h-53 {
    height: 57px;
  }
  &.header-h-49 {
    height: 49px;
  }
  &.header-h-24 {
    height: 24px;
  }
  .header-h-noScreen {
    height: 8px;
  }

  .second-header-content {
    height: 100%;
    width: 100%;
    position: relative;
    padding-bottom: 9px;
    .second-header-div {
      width: 100%;
      padding-top: 10px;
      &.second-header-nop {
        padding-top: 0;
      }
      &.second-header-pt20 {
        padding-top: 20px;
      }
    }
    .second-header-btm {
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      z-index: 1;
      height: 9px;
      background-color: #f5f5f5;
      border-radius: 8px 8px 0 0;
      &.bg-white {
        background-color: #fff;
      }
    }
  }
}
</style>
