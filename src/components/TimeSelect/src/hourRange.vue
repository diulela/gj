<script setup lang="ts" name="TimeSelect">
import { ref, reactive, computed, watchEffect, onMounted } from "vue";
import { PickerGroup, Popup, DatePicker, TimePicker } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import TimeHeader from "@/components/TimeSelect/src/header.vue";
import TimeConfirmBtn from "@/components/TimeSelect/src/confirmBtn.vue";

const VanPickerGroup = PickerGroup;
const VanDatePicker = DatePicker;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const props = withDefaults(
  defineProps<{
    maxLimit?: any;
    maxTimeLimit?: any[];
  }>(),
  {
    maxLimit: new Date(),
    maxTimeLimit: () => [new Date().getHours(), new Date().getMinutes()],
  }
);
const emits = defineEmits(["onChangeVal"]);
const currentDate = new Date();
const userStore = useUserStore();
const TimeData = reactive<any>({
  tagglePickerVal: false,
  maxDate: props.maxLimit ? props.maxLimit : new Date(),
  startTime: [
    currentDate.getHours() < 10
      ? `0${currentDate.getHours()}`
      : currentDate.getHours() + "",
  ],
  endTime: [
    currentDate.getHours() < 10
      ? `0${currentDate.getHours()}`
      : currentDate.getHours() + "",
  ],
});

const onConfirm = () => {
  onCancel();
  emits("onChangeVal", [TimeData.startTime[0], TimeData.endTime[0]]);
};
const onCancel = () => {
  TimeData.tagglePickerVal = false;
};
const taggleVisible = () => {
  TimeData.tagglePickerVal = true;
};

const formatterTimeStart = (type: string, option: any) => {
  if (type === "hour") {
    option.text += ":00 开始";
  }
  if (type === "minute") {
    option.text += "分";
  }
  return option;
};
const formatterTimeEnd = (type: string, option: any) => {
  if (type === "hour") {
    option.text += ":00 结束";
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
const timeChange = (data: any) => {
  const hours = parseInt(data.selectedValues[0], 10);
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
onMounted(async () => {
  const time = await userStore.getGreateFirHomeTime;
  TimeData.minDate = new Date(time * 1000);
});
defineExpose({
  taggleVisible,
  getCurrTime,
});
</script>
<template>
  <div class="hours-select-box">
    <van-popup
      v-model:show="TimeData.tagglePickerVal"
      class="time-select-popup"
      position="bottom"
      :style="{ height: '325px' }"
    >
      <van-picker-group
        class="hours-select-content"
        title=""
        :tabs="['', '']"
        @confirm="onConfirm"
        @cancel="onCancel"
      >
        <template #toolbar>
          <TimeHeader @onClose="onCancel" />
        </template>
        <van-time-picker
          option-height="32px"
          v-model="TimeData.startTime"
          visible-option-num="5"
          :columns-type="['hour']"
          :formatter="formatterTimeStart"
          @change="timeChange"
        />
        <van-time-picker
          option-height="32px"
          v-model="TimeData.endTime"
          visible-option-num="5"
          :columns-type="['hour']"
          :formatter="formatterTimeEnd"
          @change="timeChange"
        />
      </van-picker-group>
      <TimeConfirmBtn @onConfrim="onConfirm" />
    </van-popup>
  </div>
</template>
<style lang="scss">
.hours-select-content {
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
.hours-select-box {
  .van-swipe-item {
    &:nth-child(1) {
      width: 50% !important;
    }
    &:nth-child(2) {
      width: 50% !important;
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
          border-radius: 6px 0 0 6px;
        }
      }
    }
    &:last-child {
      [class*="van-hairline"] {
        &::after {
          border-radius: 0 6px 6px 0;
        }
      }
    }
  }
}
</style>
