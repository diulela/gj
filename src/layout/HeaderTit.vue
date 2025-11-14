<script setup lang="ts" name="headerTit">
import { useRouter, useRoute } from "vue-router";
// import backimgW from "@/assets/images/left-arrow-icon-w-new.png";
// import backimgB from "@/assets/images/left-arrow-icon-b.png";

const emits = defineEmits(["onComeBack"]);
const props = withDefaults(
  defineProps<{
    title?: string;
    comebackColor?: string;
    haveLiftEle?: boolean;
    existBtm?: boolean;
    customBack?: boolean;
    centerTitle?: boolean;
  }>(),
  {
    title: "",
    comebackColor: "#000000",
    haveLiftEle: true,
    existBtm: false,
    customBack: false,
    centerTitle: false,
  }
);
const router = useRouter();
// const route = useRoute();
// const requiredClicks = 6;
// let clickCounter = 0;
// const showVConsole = () => {
//   clickCounter++;

//   const timer = setTimeout(() => {
//     if (clickCounter < requiredClicks) {
//       clickCounter = 0;
//     }
//   }, 5000); // 例如，5秒内必须完成点击
//   if (clickCounter === requiredClicks) {
//     console.log("Button has been clicked 3 times!");
//     initVconsole();
//     clickCounter = 0;
//     clearTimeout(timer); // 清除计时器
//   }
// };
const initVconsole = () => {
  // new (window as any).VConsole();
};
const comeBack = () => {
  if (props.customBack) {
    emits("onComeBack");
    return;
  }
  if (window.history.length <= 1) {
    router.push({
      name: "Home",
    });
  } else {
    router.go(-1);
  }
  emits("onComeBack");
};
</script>
<template>
  <div class="home-header-tit-box">
    <div
      class="home-header-tit-content hk-flex hk-items-center hk-jbetween hk-w-full"
    >
      <template v-if="haveLiftEle">
        <div class="hk-flex hk-items-center" @click="comeBack">
          <!-- <img
            class="left-arrow-back-img"
            :src="comebackColor === '#ffffff' ? backimgW : backimgB"
            alt=""
            srcset=""
          /> -->
          <SvgIcon
            class="left-arrow-back-icon"
            iconClass="left-arrow-icon"
            size="20"
            :color="comebackColor"
          />
          <slot>
            <div v-if="!centerTitle" class="home-header-txt">{{ title }}</div>
          </slot>
        </div>
      </template>
      <template v-else>
        <div><slot name="comeback" /></div>
      </template>
      <div class="hk-flex hk-items-center">
        <slot name="centerContent">
          <div v-if="centerTitle" class="home-header-txt">{{ title }}</div>
        </slot>
      </div>
      <div class="hk-flex hk-items-center">
        <slot name="rightContent"></slot>
      </div>
      <div class="poi-header-btm" v-if="existBtm"></div>
    </div>
  </div>
</template>
<style lang="scss">
.home-header-tit-box {
  width: 100%;
  height: 44px;

  .home-header-tit-content {
    position: relative;
    padding: 0 14px;
    height: 100%;

    .home-header-txt {
      line-height: 1;
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
    }
    .poi-header-btm {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 1;
      height: 8px;
      background-color: #f5f5f5;
      border-radius: 8px 8px 0 0;
    }
    .staff-quit-btn {
      background-color: transparent;
      color: #fff;
      border: 0.5px solid #fff;
      font-size: 10px;
    }
  }
}
</style>
