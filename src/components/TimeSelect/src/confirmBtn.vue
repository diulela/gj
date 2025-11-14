<script lang="ts" setup name="TimeConfirmBtn">
const props = withDefaults(
  defineProps<{
    showResetBtn?: boolean;
    resetBtnTxt?: string;
  }>(),
  {
    showResetBtn: false,
    resetBtnTxt: "重置",
  }
);
const emits = defineEmits(["onConfrim", "onReset"]);
const toConfirm = () => {
  emits("onConfrim");
};
const onReset = () => {
  emits("onReset");
};
</script>
<template>
  <div class="time-select-btn">
    <BaseHandleBtn
      v-if="showResetBtn"
      :firBtnTxt="resetBtnTxt"
      secBtnTxt="确定"
      @onFirBtnHandle="onReset"
      @onSecBtnHandle="toConfirm"
    />
    <BtmSingleBtn
      v-else="resetBtnTxt"
      :loading="false"
      :disable="true"
      handleTxt="确定"
      @onHandle="toConfirm"
    />
  </div>
</template>

<style lang="scss">
.time-select-btn {
  padding: 16px 24px 0;
  height: 68px;
  border-top: 0.5px solid #f0f0f0;
}
</style>
