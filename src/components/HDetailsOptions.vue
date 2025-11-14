<script setup lang="ts" name="HDetailsOptions">
import { useThrottleFn } from "@vueuse/core";
import { Badge } from "vant";

const props = withDefaults(
  defineProps<{
    contentNumber?: number;
    loading?: boolean;
  }>(),
  {
    contentNumber: 0,
    loading: false,
  }
);
const emits = defineEmits(["onFirBtnHandle", "onSecBtnHandle"]);
const doBtnHandle = useThrottleFn((tp: number) => {
  if (props.loading) {
    return;
  }
  if (tp === 1) {
    emits("onFirBtnHandle");
  } else {
    emits("onSecBtnHandle");
  }
}, 300);
</script>
<template>
  <div class="h-details-optbox hk-flex">
    <div class="h-details-item ripple-effect hk-flex" @click="doBtnHandle(1)">
      <div>
        <!-- <img src="@/assets/images/home-details-pay.png" alt="" srcset=""> -->
      </div>
      <div class="hk-flex hk-items-center h-details-label">
        我要支出
        <SvgIcon
          class="hd-opt-arrow"
          iconClass="right-arrow-icon"
          color="#b7b7b7"
        />
      </div>
    </div>
    <div class="h-details-item ripple-effect hk-flex" @click="doBtnHandle(2)">
      <div class="h-details-itemPoi">
        <Badge
          class="hd-opt-badge"
          :content="contentNumber"
          :show-zero="false"
        />
        <!-- <img src="@/assets/images/home-details-ro.png" alt="" srcset="" /> -->
      </div>
      <div class="hk-flex hk-items-center h-details-label">
        费用审核
        <SvgIcon
          class="hd-opt-arrow"
          iconClass="right-arrow-icon"
          color="#b7b7b7"
        />
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.h-details-optbox {
  border-radius: 10px;
  overflow: hidden;
  height: 88px;
  position: relative;
  &::before {
    display: block;
    content: "";
    position: absolute;
    z-index: 1;
    top: 28px;
    bottom: 28px;
    width: 0.75px;
    background-color: #e6e6e6;
    left: 50%;
    transform: translateX(-50%);
  }
  .h-details-item {
    height: 100%;
    width: 50%;
    position: relative;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    -ms-flex-direction: column;
    background-color: #fff;
    .h-details-itemPoi {
      position: relative;
    }
    .h-details-label {
      padding-left: 14px;
    }
    img {
      height: 28px;
      width: 28px;
      display: block;
      margin-bottom: 8px;
    }
    div {
      font-size: 14px;
      font-weight: 500;
      line-height: 1;
      color: #0d0d0d;
    }
    .hd-opt-arrow {
      height: 16px !important;
      width: 16px !important;
      margin-top: 1.5px;
    }
    .hd-opt-badge {
      position: absolute;
      line-height: 1.4;
      top: 1px;
      right: 1px;
      z-index: 2;
      border: none;
      font-size: 10px;
      transform: translate(50%, -50%);
      background: #ff3b30;
      color: #fff;
    }
  }
}
</style>
