<script setup lang="ts" name="ConfrimPopAgain">
import { ref } from "vue";
import { Dialog } from "vant";

const props = withDefaults(
  defineProps<{
    title?: string;
    popClass?: string;
    customFooter?: boolean;
    cancelTxt?: string;
    confirmTxt?: string;
    loading?: boolean;
    width?: string;
  }>(),
  {
    title: "",
    popClass: "",
    customFooter: false,
    cancelTxt: "取消",
    confirmTxt: "确定",
    loading: false,
    width: "",
  }
);
const emits = defineEmits(["onCancel", "onConfirm"]);
const show = ref(false);
const taggleDialog = (val: boolean) => {
  show.value = val;
};
const doConfirm = () => {
  emits("onConfirm");
};
const doCancel = () => {
  emits("onCancel");
  taggleDialog(false);
};
defineExpose({
  taggleDialog,
});
</script>
<template>
  <Dialog
    :className="`confirm-pop-again-box ${popClass}`"
    v-model:show="show"
    :title="title"
    :width="width"
    :confirm-button-text="confirmTxt"
    :cancel-button-text="cancelTxt"
    confirm-button-color="#0D0D0D"
    cancel-button-color="#8C8C8C"
    :show-cancel-button="true"
    teleport="#app"
    @confirm="doConfirm"
    @cancel="doCancel"
  >
    <slot />
    <template #footer v-if="customFooter">
      <slot name="customFooter">
        <div class="custom-dialog-footer">
          <BaseHandleBtn
            :loading="loading"
            :firBtnTxt="cancelTxt"
            :secBtnTxt="confirmTxt"
            firBtnPlain
            @onFirBtnHandle="doCancel"
            @onSecBtnHandle="doConfirm"
          />
        </div>
      </slot>
    </template>
  </Dialog>
</template>
<style lang="scss">
.confirm-pop-again-box {
  &.van-dialog {
    border-radius: 12px;
  }

  .custom-dialog-footer {
    padding: 0 24px 24px;
    // .base-handle-btn-box .home-details-btn.home-details-btn-l {
    //   background-color: #fff;
    //   color: $mian-style-color;
    //   border: 1px solid $mian-style-color;
    //   &:active {
    //     background-color: #fff;
    //     color: $mian-style-color;
    //     background-image: none;
    //   }
    // }
  }
}
</style>
