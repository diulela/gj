<script setup lang="ts" name="DateSelect">
import dayjs from "dayjs";
import { reactive, ref } from "vue";
import { PickerGroup, Popup, DatePicker, TimePicker } from "vant";
import { useI18n } from "@/hooks/useI18n";
import TimeHeader from "@/components/TimeSelect/src/header.vue";
import TimeConfirmBtn from "@/components/TimeSelect/src/confirmBtn.vue";
import TimeZone from "@/components/TimeSelect/src/timeZone.vue";

const VanPickerGroup = PickerGroup;
const VanDatePicker = DatePicker;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const timeZoneRef = ref<InstanceType<typeof TimeZone>>();
const { t } = useI18n();
const emits = defineEmits(["onChangeVal"]);
const props = withDefaults(
  defineProps<{
    maxLimit?: any;
    minLimit?: any;
    columnsType?: ("year" | "month" | "day")[];
    teleport?: string;
    showTimeZone?: boolean;
    defaultTimeZone?: string;
  }>(),
  {
    maxLimit: null,
    minLimit: null,
    columnsType: () => ["year", "month", "day"],
    teleport: undefined,
    showTimeZone: false,
    defaultTimeZone: "",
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
  currentDate: [
    props.columnsType.includes("year") ? currentYear + "" : null,
    props.columnsType.includes("month") ? currentMonth : null,
    props.columnsType.includes("day") ? currentDate.getDate() + "" : null,
  ].filter((item) => item),
  minDate: new Date(currentYear - 100, 0, 1),
  maxDate: props.maxLimit ? props.maxLimit : new Date(currentYear, 12, 30),
  columnsType: props.columnsType,
  timeZone: props.defaultTimeZone,
});

const onConfirm = () => {
  onCancel();
  emits("onChangeVal", TimeData.currentDate, TimeData.timeZone);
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
const taggleVisible = (date?: string | number) => {
  TimeData.tagglePickerVal = true;
  if (date) {
    const timeList = dayjs(date).format("YYYY-MM-DD").split("-");
    TimeData.currentDate = [
      props.columnsType.includes("year") ? timeList[0] : null,
      props.columnsType.includes("month") ? timeList[1] : null,
      props.columnsType.includes("day") ? timeList[2] : null,
    ].filter((item) => item);
  }
};
const changeTimeZone = (val: any) => {
  TimeData.timeZone = val.value;
};
defineExpose({
  taggleVisible,
  changeTimeZone: (val: string) => {
    if (val) {
      changeTimeZone({ value: val });
      timeZoneRef.value?.changeValue(val);
    }
  },
});
</script>
<template>
  <van-popup
    v-model:show="TimeData.tagglePickerVal"
    class="time-select-popup"
    position="bottom"
    :teleport="teleport"
  >
    <van-date-picker
      v-model="TimeData.currentDate"
      class="hk-date-picker"
      title=""
      option-height="32px"
      visible-option-num="5"
      :columns-type="TimeData.columnsType"
      :min-date="minLimit ? minLimit : TimeData.minDate"
      :max-date="TimeData.maxDate"
      :formatter="formatterDate"
      @confirm="onConfirm"
      @cancel="onCancel"
    >
      <template #toolbar>
        <TimeHeader @onClose="onCancel" />
      </template>
    </van-date-picker>
    <div v-if="showTimeZone" class="time-select-zone-box">
      <TimeZone
        ref="timeZoneRef"
        @change="changeTimeZone"
        :default-time-zone="TimeData.timeZone"
      />
    </div>
    <TimeConfirmBtn @onConfrim="onConfirm" />
  </van-popup>
</template>
<style lang="scss">
.time-select-zone-box {
  border-top: $mian-style-border;
  background-color: #f5f5f5;
  padding-bottom: 8px;
}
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
.hk-date-picker {
  .van-picker__columns {
    margin-bottom: 16px;
  }
}
</style>
