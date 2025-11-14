<script setup lang="ts" name="BaseHandleBtn">
import { useThrottleFn } from "@vueuse/core";
import { Badge } from "vant";
import { Loading } from "vant";

const props = withDefaults(
  defineProps<{
    contentNumber?: number;
    firBtnTxt: string;
    firBtnPlain?: boolean;
    secBtnTxt: string;
    loading?: boolean;
  }>(),
  {
    contentNumber: 0,
    loading: false,
    firBtnPlain: false,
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
}, 600);
</script>
<template>
  <div class="base-handle-btn-box hk-flex hk-jbetween">
    <div
      class="home-details-btn ripple-effect"
      :class="{
        'home-details-btn-l-plain': firBtnPlain,
        'home-details-btn-l': !firBtnPlain,
      }"
      @click="doBtnHandle(1)"
    >
      {{ firBtnTxt }}
    </div>
    <div
      class="home-details-btn home-details-btn-r ripple-effect-mbtn"
      :class="{ 'disable-cls': loading }"
      @click="doBtnHandle(2)"
    >
      <Badge
        class="home-details-badge"
        :content="contentNumber"
        :show-zero="false"
      />
      <Loading size="20" color="#fff" v-if="loading">{{ secBtnTxt }}</Loading>
      <span v-else>{{ secBtnTxt }}</span>
    </div>
  </div>
</template>
<style lang="scss">
.base-handle-btn-box {
  .home-details-btn {
    border-radius: 18px;
    border: 0.75px solid $mian-style-color;
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    flex: 1;
    height: 36px;
    line-height: 35px;

    &.home-details-btn-l {
      background-color: #fff2e5;
      color: $mian-style-color;
      margin-right: 11px;
      border-color: #fff2e5;
    }
    &.home-details-btn-l-plain {
      background-color: #fff;
      color: $mian-style-color;
      margin-right: 11px;
      border: 0.75px solid $mian-style-color;
      &:active {
        color: #e29e4d;
        background-color: #fff;
        background-image: none;
        border: 0.5px solid #e29e4d;
      }
    }

    &.home-details-btn-r {
      background-color: $mian-style-color;
      color: #fff;
      position: relative;
      &.disable-cls {
        background-color: #e6e6e6;
        border-color: #e6e6e6;
        background-image: none !important;
      }

      .home-details-badge {
        position: absolute;
        line-height: 1.4;
        top: 0;
        right: 0;
        z-index: 2;
        border: none;
        font-size: 10px;
        transform: translate(50%, -50%) scale(0.8);
      }
    }
  }
}
</style>
