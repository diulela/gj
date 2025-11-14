<script setup lang="ts" name="TimeSelect">
import { ref, reactive, computed, watchEffect } from "vue";
import dayjs from "dayjs";
import { PickerGroup, Popup, DatePicker, TimePicker } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import TimeHeader from "@/components/TimeSelect/src/header.vue";
import TimeConfirmBtn from "@/components/TimeSelect/src/confirmBtn.vue";
import TimeZone from "@/components/TimeSelect/src/timeZone.vue";

const VanPickerGroup = PickerGroup;
const VanDatePicker = DatePicker;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const props = withDefaults(
  defineProps<{
    maxLimit?: any;
    minLimit?: any;
    maxTimeLimit?: any[];
    showResetBtn?: boolean;
    resetBtnTxt?: string;
    showTimeZone?: boolean;
    defaultTimeZone?: string;
  }>(),
  {
    maxLimit: new Date(),
    maxTimeLimit: () => [new Date().getHours(), new Date().getMinutes()],
    showResetBtn: false,
    resetBtnTxt: "重置",
    showTimeZone: false,
    defaultTimeZone: "",
  }
);
const { t } = useI18n();
const emits = defineEmits(["onChangeVal", "onReset"]);
const currentDate = new Date();
const timeZoneRef = ref<InstanceType<typeof TimeZone>>();
const userStore = useUserStore();
const currentYear = currentDate.getFullYear();
const currentMonth =
  currentDate.getMonth() + 1 < 10
    ? `0${currentDate.getMonth() + 1}`
    : currentDate.getMonth() + 1 + "";
const TimeData = reactive<any>({
  tagglePickerVal: false,
  currentDate: [currentYear + "", currentMonth, currentDate.getDate() + ""],
  minDate: props.minLimit ? props.minLimit : new Date(currentYear - 5, 0, 1),
  // maxDate: props.maxLimit ? props.maxLimit : new Date(currentYear + 10, 12, 30),
  maxDate: props.maxLimit ? props.maxLimit : new Date(),
  currentTime: [
    currentDate.getHours() < 10
      ? `0${currentDate.getHours()}`
      : currentDate.getHours() + "",
    currentDate.getMinutes() < 10
      ? `0${currentDate.getMinutes()}`
      : currentDate.getMinutes() + "",
  ],
  columnsType: ["year", "month", "day"],
  timeZone: props.defaultTimeZone,
});

const onConfirm = () => {
  onCancel();
  emits(
    "onChangeVal",
    TimeData.currentDate,
    TimeData.currentTime,
    TimeData.timeZone
  );
};
const onReset = () => {
  onCancel();
  emits("onReset");
};
const onCancel = () => {
  TimeData.tagglePickerVal = false;
};
const taggleVisible = (date: string) => {
  TimeData.tagglePickerVal = true;
  if (date) {
    const currentDate = dayjs(date).format("YYYY-MM-DD");
    const time = dayjs(date).format("HH:mm");
    const dayArr = currentDate.split("-");
    TimeData.currentDate = [dayArr[0], dayArr[1], dayArr[2]];

    TimeData.currentTime = [time.split(":")[0], time.split(":")[1]];
  }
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
const formatterTime = (type: string, option: any) => {
  if (type === "hour") {
    option.text += "时";
  }
  if (type === "minute") {
    option.text += "分";
  }
  return option;
};
const isBeforeCurrent = ref<boolean>(true);
const isBeforeCurrentHours = ref<boolean>(false);
watchEffect(() => {
  if (props.maxTimeLimit.length) {
    isBeforeCurrent.value = false;
  }
});
const judCurrencyTime = (time: any) => {
  const todayMidnight = props.maxLimit.setHours(0, 0, 0, 0);
  if (props.maxTimeLimit.length > 0) {
    if (
      new Date(
        time.selectedValues[0],
        time.selectedValues[1] - 1,
        time.selectedValues[2]
      ).getTime() >= todayMidnight
    ) {
      isBeforeCurrent.value = false;
    } else {
      isBeforeCurrent.value = true;
    }
  }
};
const dateChange = (data: any) => {
  judCurrencyTime(data);
};
const timeChange = (data: any) => {
  const year = parseInt(TimeData.currentDate[0], 10);
  const month = parseInt(TimeData.currentDate[1], 10) - 1; // 月份是从0开始的，所以需要减1
  const day = parseInt(TimeData.currentDate[2], 10);
  const hours = parseInt(data.selectedValues[0], 10);
  const minutes = parseInt(data.selectedValues[1], 10);
  // if(new Date(year, month, day, hours, minutes).getTime()>=new Date().getTime()){
  //   isBeforeCurrent.value = false
  // }else{
  //   isBeforeCurrent.value = true
  // }
  if (!isBeforeCurrent.value) {
    if (hours >= props.maxTimeLimit[0]) {
      isBeforeCurrentHours.value = false;
    } else {
      isBeforeCurrentHours.value = true;
    }
  }
};
const filter = computed(() => {
  return (type: any, options: any, values: any) => {
    const hours = isBeforeCurrent.value ? 24 : props.maxTimeLimit[0];
    const minutes = isBeforeCurrent.value
      ? 60
      : isBeforeCurrentHours.value
        ? 60
        : props.maxTimeLimit[1];
    if (type === "hour") {
      return options.filter((option: any) => Number(option.value) <= hours);
    }
    if (type === "minute") {
      options = options.filter(
        (option: any) => Number(option.value) <= minutes
      );
    }
    return options;
  };
});

const getCurrTime = () => {
  const arr = TimeData.currentDate;
  if (Array.isArray(arr) && arr[2]) {
    if (Number(arr[2]) < 10) {
      arr[2] = `0${Number(arr[2])}`;
    }
  }
  return `${arr.join("-")} ${TimeData.currentTime.join(":")}`;
};

const changeTimeZone = (val: any) => {
  TimeData.timeZone = val.value;
};

defineExpose({
  taggleVisible,
  getCurrTime,
  changeTimeZone: (val: string) => {
    if (val) {
      changeTimeZone({ value: val });
      timeZoneRef.value?.changeValue(val);
    }
  },
});
</script>
<template>
  <div class="time-select-box">
    <van-popup
      v-model:show="TimeData.tagglePickerVal"
      class="time-select-popup"
      position="bottom"
    >
      <van-picker-group
        class="time-select-content"
        title=""
        :tabs="['选择日期', '选择时间']"
        @confirm="onConfirm"
        @cancel="onCancel"
      >
        <template #toolbar>
          <TimeHeader @onClose="onCancel" />
        </template>
        <van-date-picker
          v-model="TimeData.currentDate"
          title=""
          option-height="32px"
          visible-option-num="5"
          :min-date="TimeData.minDate"
          :max-date="TimeData.maxDate"
          :formatter="formatterDate"
          @change="dateChange"
        />
        <van-time-picker
          option-height="32px"
          v-model="TimeData.currentTime"
          visible-option-num="5"
          :filter="filter"
          :formatter="formatterTime"
          @change="timeChange"
        />
      </van-picker-group>
      <div v-if="showTimeZone" class="time-select-zone-box">
        <TimeZone
          ref="timeZoneRef"
          @change="changeTimeZone"
          :default-time-zone="TimeData.timeZone"
        />
      </div>
      <TimeConfirmBtn
        @onConfrim="onConfirm"
        @onReset="onReset"
        :showResetBtn="showResetBtn"
        :resetBtnTxt="resetBtnTxt"
      />
    </van-popup>
  </div>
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
.time-select-box {
  .time-select-zone-box {
    border-top: $mian-style-border;
    background-color: #f5f5f5;
    padding-bottom: 8px;
  }
  .van-swipe-item {
    &:nth-child(1) {
      width: 60% !important;
    }
    &:nth-child(2) {
      width: 40% !important;
    }
  }
  .van-picker__frame {
    right: 0 !important;
    left: 0 !important;
  }
  .van-swipe-item {
    &:first-child {
      [class*="van-hairline"] {
        &::after {
          border-radius: 12px 0 0 12px;
        }
      }
    }
    &:last-child {
      [class*="van-hairline"] {
        &::after {
          border-radius: 0 12px 12px 0;
        }
      }
    }
  }
}
</style>
