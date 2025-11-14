<script setup lang="ts" name="BtmSingleBtn">
import { useDebounceFn } from "@vueuse/core";
import { Loading } from "vant";

const props = withDefaults(
  defineProps<{
    disable?: boolean;
    handleTxt: string;
    loading?: boolean;
    loadingShowText?: boolean;
  }>(),
  {
    handleTxt: "",
    disable: false,
    loading: false,
    loadingShowText: false,
  }
);
const emits = defineEmits(["onHandle"]);
const doHandle = useDebounceFn(() => {
  if (!props.disable || props.loading) {
    return;
  }
  emits("onHandle");
}, 300);
</script>
<template>
  <div
    class="btm-single-btn ripple-effect-mbtn"
    :class="{ 'disable-cls': !disable || loading }"
    @click="doHandle"
  >
    <Loading size="20" color="#fff" v-if="loading">{{
      loadingShowText ? handleTxt : ""
    }}</Loading>
    <span v-else>{{ handleTxt }}</span>
  </div>
</template>
<style lang="scss">
.btm-single-btn {
  border-radius: 18px;
  border: 0.75px solid $mian-style-color;
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  width: 132px;
  height: 36px;
  line-height: 35px;
  background-color: $mian-style-color;
  color: #fff;
  margin: 0 auto;
  &.disable-cls {
    background-color: $main-btn-dis-color;
    border-color: $main-btn-dis-color;
    background-image: none !important;
  }
  &.zuofei-btn {
    width: 156px;
    background-color: #ff6d76;
    border-color: #ff6d76;
    &.disable-cls {
      background-color: $main-btn-dis-color;
      border-color: $main-btn-dis-color;
      background-image: none !important;
    }
    &.ripple-effect-mbtn {
      &:active {
        background-image: linear-gradient(to right, #d93229, #d93229);
        transform: scale(1);
      }
    }
  }
}
.personal-info-sbtn {
  &.btm-single-btn {
    background-color: transparent;
    color: $mian-style-color;
    &.disable-cls {
      background-color: $main-btn-dis-color;
    }
  }
}
</style>
