<script setup lang="ts" name="TimeSelect">
import dayjs from "dayjs";
import { reactive, defineProps, defineExpose, defineEmits } from "vue";
import { PickerGroup, Popup, TimePicker } from "vant";
import TimeHeader from "@/components/TimeSelect/src/header.vue";
import TimeConfirmBtn from "@/components/TimeSelect/src/confirmBtn.vue";

const VanPickerGroup = PickerGroup;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const emits = defineEmits(["onChangeVal"]);
const props = withDefaults(
  defineProps<{
    maxLimit?: any;
    minLimit?: any;
    columnsType?: ("hour" | "minute" | "second")[];
  }>(),
  {
    maxLimit: null,
    columnsType: () => ["hour", "minute", "second"],
  }
);
const currentDate = new Date();
const timeList = dayjs(currentDate).format("HH:mm:ss").split(":");
const TimeData = reactive<any>({
  tagglePickerVal: false,
  currentDate: [
    props.columnsType.includes("hour") ? timeList[0] : null,
    props.columnsType.includes("minute") ? timeList[1] : null,
    props.columnsType.includes("second") ? timeList[2] : null,
  ].filter((item) => item),
  minDate: props.minLimit ? props.minLimit : null,
  maxDate: props.maxLimit ? props.maxLimit : null,
  columnsType: props.columnsType,
});

const onConfirm = () => {
  onCancel();
  emits("onChangeVal", TimeData.currentDate);
};
const formatterDate = (type: string, option: any) => {
  if (type === "hour") {
    option.text += "时";
  }
  if (type === "minute") {
    option.text += "分";
  }
  if (type === "second") {
    option.text += "秒";
  }
  return option;
};
const onCancel = () => {
  TimeData.tagglePickerVal = false;
};
const taggleVisible = (date?: string | number) => {
  TimeData.tagglePickerVal = true;
  if (date) {
    const timeList = dayjs(date).format("HH:mm:ss").split(":");
    TimeData.currentDate = [
      props.columnsType.includes("hour") ? timeList[0] : null,
      props.columnsType.includes("minute") ? timeList[1] : null,
      props.columnsType.includes("second") ? timeList[2] : null,
    ].filter((item) => item);
  }
};
defineExpose({
  taggleVisible,
});
</script>
<template>
  <van-popup v-model:show="TimeData.tagglePickerVal" position="bottom">
    <van-picker-group
      class="time-select-content"
      title=""
      :tabs="['', '']"
      @confirm="onConfirm"
      @cancel="onCancel"
    >
      <template #toolbar>
        <TimeHeader @onClose="onCancel" />
      </template>
      <van-time-picker
        v-model="TimeData.currentDate"
        title=""
        option-height="32px"
        visible-option-num="5"
        :formatter="formatterDate"
        @confirm="onConfirm"
        @cancel="onCancel"
      />
    </van-picker-group>
    <TimeConfirmBtn @onConfrim="onConfirm" />
  </van-popup>
</template>
<style lang="scss">
.time-select-content {
  .van-picker__toolbar {
    height: 30px;
    margin-top: 10px;
  }
  .van-tabs__track {
    padding: 0 14px 16px;
  }

  .van-tabs__wrap {
    height: 32px;
    display: none;

    .van-tab__text {
      font-size: 13px;
    }
  }

  .van-picker__columns {
    margin-top: 16px;
  }
}
</style>
