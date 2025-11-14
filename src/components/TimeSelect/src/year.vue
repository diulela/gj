<script setup lang="ts" name="DateSelect">
import { ref, reactive } from "vue";
import { PickerGroup, Popup, DatePicker, TimePicker } from "vant";
import { useI18n } from "@/hooks/useI18n";

const VanPickerGroup = PickerGroup;
const VanDatePicker = DatePicker;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const { t } = useI18n();
const emits = defineEmits(["onChangeVal"]);
const props = withDefaults(
  defineProps<{
    maxLimit?: any;
  }>(),
  {
    maxLimit: null,
  }
);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth =
  currentDate.getMonth() + 1 < 10
    ? `0${currentDate.getMonth() + 1}`
    : currentDate.getMonth() + 1 + "";

const TimeData = reactive<any>({
  tagglePickerVal: false,
  currentDate: [currentYear + "", currentMonth, currentDate.getDate() + ""],
  minDate: new Date(currentYear, 0, 1),
  maxDate: props.maxLimit ? props.maxLimit : new Date(currentYear, 12, 30),
  columnsType: ["year", "month", "day"],
});

const onConfirm = () => {
  onCancel();
  emits("onChangeVal", TimeData.currentDate);
};
const formatterDate = (type: string, option: any) => {
  if (type === "year") {
    option.text += "年";
  }
  if (type === "month") {
    option.text += "月";
  }
  if (type === "day") {
    option.text += "日";
  }
  return option;
};
const onCancel = () => {
  TimeData.tagglePickerVal = false;
};
const taggleVisible = () => {
  TimeData.tagglePickerVal = true;
};
defineExpose({
  taggleVisible,
});
</script>
<template>
  <van-popup
    v-model:show="TimeData.tagglePickerVal"
    position="bottom"
    :style="{ height: '230px' }"
  >
    <van-date-picker
      v-model="TimeData.currentDate"
      title=""
      option-height="32px"
      visible-option-num="5"
      :min-date="TimeData.minDate"
      :max-date="TimeData.maxDate"
      :formatter="formatterDate"
      @confirm="onConfirm"
      @cancel="onCancel"
    />
  </van-popup>
</template>
<style lang="scss">
.time-select-content {
  .van-picker__toolbar {
    height: 30px;
    margin-top: 10px;
  }

  .van-tabs__wrap {
    height: 32px;

    .van-tab__text {
      font-size: 13px;
    }
  }

  .van-picker__columns {
    margin-top: 16px;
  }
}
</style>
