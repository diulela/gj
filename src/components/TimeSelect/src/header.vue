<script setup lang="ts" name="TimeHeader">
const emits = defineEmits(["onClose"]);
const props = withDefaults(
  defineProps<{
    title?: string;
  }>(),
  {
    title: "选择时间",
  }
);

const closeBox = () => {
  emits("onClose");
};
</script>
<template>
  <div
    class="time-header-tit-box hk-flex hk-items-center hk-jbetween hk-w-full"
  >
    <div></div>
    <div class="time-header-txt">{{ title }}</div>
    <div class="time-header-close" @click="closeBox">
      <img src="@/assets/images/close-b.png" alt="" />
    </div>
  </div>
</template>
<style lang="scss">
.time-header-tit-box {
  width: 100%;
  height: 54px;
  position: relative;
  padding: 0 20px;
  height: 100%;

  .time-header-txt {
    line-height: 1;
    font-size: 14px;
    font-weight: 500;
    color: #0d0d0d;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
  }
  .time-header-close {
    img {
      width: 24px;
      display: block;
    }
  }
}
</style>
