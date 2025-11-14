<script lang="ts" setup>
import { ref } from "vue";
import { Popup, Field } from "vant";

import { useHkToast } from "@/hooks/useHkToast";

const { hkMessage } = useHkToast();

const showCenter = ref(false);
const submitLoading = ref(false);
const value = ref("");

const emit = defineEmits(["submit"]);

const props = withDefaults(
  defineProps<{
    title: string;
    placeholder?: string;
    maxLength?: number;
    emptyMsg?: string;
  }>(),
  {
    title: "弹窗标题",
    placeholder: "请输入",
    maxLength: undefined,
    emptyMsg: "请输入内容",
  }
);

const handleClose = () => {
  value.value = "";
  showCenter.value = false;
};

const handleSubmit = (cb?: () => void) => {
  submitLoading.value = true;
  if (value.value) {
    emit("submit", value.value);
  } else {
    hkMessage(props.emptyMsg);
  }
  if (cb) {
    cb();
  } else {
    submitLoading.value = false;
  }
};

defineExpose({
  toggleVisible: (visible: boolean) => {
    showCenter.value = visible;
  },
});
</script>

<template>
  <Popup
    v-model:show="showCenter"
    style="width: 300px"
    @close="handleClose"
    class="custom-pop-confirm-box"
  >
    <p class="add-input-popup-title">{{ title }}</p>
    <Field
      v-model="value"
      :placeholder="placeholder"
      :maxlength="maxLength ? `${maxLength}` : undefined"
      class="add-input-popup-inp"
    >
      <template v-if="maxLength" #extra>
        <span class="add-input-popup-inp-extra"
          >{{ value?.length || 0 }}/{{ maxLength }}</span
        >
      </template>
    </Field>
    <div class="add-input-popup-footer">
      <BaseHandleBtn
        :loading="submitLoading"
        firBtnTxt="取消"
        secBtnTxt="确定"
        @onFirBtnHandle="handleClose"
        @onSecBtnHandle="handleSubmit"
      />
    </div>
  </Popup>
</template>

<style lang="scss">
.custom-pop-confirm-box {
  .add-input-popup-title {
    font-size: 14px;
    line-height: 1;
    font-weight: 500;
    padding-bottom: 20px;
  }
  .add-input-popup-inp {
    height: 36px;
    border: $mian-style-border;
    border-color: #fcb056;
    border-radius: 6px;
    .add-input-popup-inp-extra {
      font-size: 12px;
      line-height: 1;
      color: #999999;
    }
  }
  .add-input-popup-footer {
    padding-top: 24px;
  }
}
</style>
