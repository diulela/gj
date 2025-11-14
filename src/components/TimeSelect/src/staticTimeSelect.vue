<script lang="ts" setup name="StaticTimeSelect">
import { ref, reactive } from "vue";
import { PickerGroup, Popup, DatePicker, TimePicker } from "vant";
import { useI18n } from "@/hooks/useI18n";
import TimeHeader from "@/components/TimeSelect/src/header.vue";
import TimeConfirmBtn from "@/components/TimeSelect/src/confirmBtn.vue";
import dayjs from "dayjs";

const VanPickerGroup = PickerGroup;
const VanDatePicker = DatePicker;
const VanTimePicker = TimePicker;
const VanPopup = Popup;

const emits = defineEmits(["onChangeVal"]);

const props = withDefaults(
  defineProps<{
    maxLimit?: any;
    teleport?: string;
    hasCustom?: boolean;
    /** 默认时间类型 */
    defaultTimeTp?: 1 | 2 | 3;
  }>(),
  {
    maxLimit: null,
    teleport: undefined,
    hasCustom: true,
    defaultTimeTp: undefined,
  }
);

const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth =
  currentDate.getMonth() + 1 < 10
    ? `0${currentDate.getMonth() + 1}`
    : currentDate.getMonth() + 1 + "";

const TimeData = reactive<any>({
  timeTp: props.defaultTimeTp ?? 1,
  tagglePickerVal: false,
  currentDate: [currentYear + "", currentMonth, currentDate.getDate() + ""],
  minDate: new Date(currentYear - 100, 0, 1),
  maxDate: props.maxLimit ? props.maxLimit : new Date(currentYear, 12, 30),
  columnsType: ["year", "month", "day"],
  currentMonthDate: [currentYear + "", currentMonth],
  columnsMonthType: ["year", "month"],
  currentYearDate: [currentYear + ""],
  columnsYearType: ["year"],
});

const rangTimeData = reactive<any>({
  activeTab: 0,

  currentStartDate: [
    currentYear + "",
    currentMonth,
    currentDate.getDate() + "",
  ],
  minStartDate: new Date(currentYear - 100, 0, 1),
  maxStartDate: props.maxLimit ? props.maxLimit : new Date(currentYear, 12, 31),

  currentEndDate: [currentYear + "", currentMonth, currentDate.getDate() + ""],
  minEndDate: new Date(currentYear - 100, 0, 1),
  maxEndDate: props.maxLimit ? props.maxLimit : new Date(currentYear, 12, 31),

  selectDate: [], // [[currentYear + '', currentMonth, currentDate.getDate()+''], [currentYear + '', currentMonth, currentDate.getDate()+'']]
});

const onCancel = () => {
  TimeData.tagglePickerVal = false;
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

const changeTimeTp = (tp: number) => {
  TimeData.timeTp = tp;
  if (tp === 3) {
    const startDate = [
      dayjs().format("YYYY"),
      dayjs().format("MM"),
      dayjs().format("DD"),
    ];
    const endDate = [
      dayjs().format("YYYY"),
      dayjs().format("MM"),
      dayjs().format("DD"),
    ];
    rangTimeData.selectDate = [startDate, endDate];
    rangTimeData.currentStartDate = startDate;
    rangTimeData.currentEndDate = endDate;
  }
};

const onConfirm = () => {
  onCancel();
  let val: any = null;
  if (TimeData.timeTp === 1) {
    val = TimeData.currentYearDate;
  } else if (TimeData.timeTp === 2) {
    val = TimeData.currentMonthDate;
  } else {
    val = rangTimeData.selectDate;
  }
  emits("onChangeVal", {
    data: val,
    type: TimeData.timeTp,
  });
};

const taggleVisible = () => {
  TimeData.tagglePickerVal = true;
};

const changeActiveTp = (val: number) => {
  rangTimeData.activeTab = val;
};

const changeStartRangTime = (data: any) => {
  rangTimeData.selectDate[0] = data.selectedValues;
};
const changeEndRangTime = (data: any) => {
  rangTimeData.selectDate[1] = data.selectedValues;
};

const setTimeData = (
  val:
    | {
        type: 1 | 2;
        /** 时间搓 */
        date: number;
      }
    | {
        type: 3;
        /** 时间搓 */
        date: [number, number];
      }
) => {
  TimeData.timeTp = val.type;
  if (val.type === 1) {
    const valDate = Array.isArray(val.date) ? val.date[0] : val.date;
    TimeData.currentYearDate = [dayjs(valDate).format("YYYY")];
  } else if (val.type === 2) {
    const valDate = Array.isArray(val.date) ? val.date[0] : val.date;
    TimeData.currentMonthDate = [
      dayjs(valDate).format("YYYY"),
      dayjs(valDate).format("MM"),
    ];
  } else if (val.type === 3) {
    const startDate = [
      dayjs(val.date[0]).format("YYYY"),
      dayjs(val.date[0]).format("MM"),
      dayjs(val.date[0]).format("DD"),
    ];
    const endDate = [
      dayjs(val.date[1]).format("YYYY"),
      dayjs(val.date[1]).format("MM"),
      dayjs(val.date[1]).format("DD"),
    ];
    rangTimeData.selectDate = [startDate, endDate];
    rangTimeData.currentStartDate = startDate;
    rangTimeData.currentEndDate = endDate;
  }
};

defineExpose({
  taggleVisible,
  setTimeData,
});
</script>

<template>
  <van-popup
    v-model:show="TimeData.tagglePickerVal"
    class="static-time-select-pop time-select-popup"
    position="bottom"
    :teleport="teleport"
  >
    <div class="static-time-select-box">
      <div class="static-time-select-head">
        <TimeHeader @onClose="onCancel" />
      </div>
      <div
        class="static-time-tp-box hk-flex hk-items-center"
        :class="hasCustom ? 'hk-jbetween' : 'hk-jcenter static-time-tp-two'"
      >
        <div
          class="static-time-tp-item"
          :class="{ active: TimeData.timeTp === 1 }"
          @click="changeTimeTp(1)"
        >
          年
        </div>
        <div
          class="static-time-tp-item"
          :class="{ active: TimeData.timeTp === 2 }"
          @click="changeTimeTp(2)"
        >
          月
        </div>
        <div
          v-if="hasCustom"
          class="static-time-tp-item"
          :class="{ active: TimeData.timeTp === 3 }"
          @click="changeTimeTp(3)"
        >
          自定义
        </div>
      </div>
      <div class="static-time-rang-box" v-if="TimeData.timeTp === 3">
        <div class="static-time-rang-t hk-flex hk-items-center hk-jbetween">
          <div
            class="static-time-rang-val"
            :class="{ active: rangTimeData.activeTab === 0 }"
            @click="changeActiveTp(0)"
          >
            {{
              rangTimeData.selectDate[0]
                ? rangTimeData.selectDate[0].join("-")
                : "开始时间"
            }}
          </div>
          <div class="static-time-rang-txt">至</div>
          <div
            class="static-time-rang-val"
            :class="{ active: rangTimeData.activeTab === 1 }"
            @click="changeActiveTp(1)"
          >
            {{
              rangTimeData.selectDate[1]
                ? rangTimeData.selectDate[1].join("-")
                : "结束时间"
            }}
          </div>
        </div>
        <!-- <div class="static-time-rang-b">最长可查找的交易时间跨度为一年</div> -->
      </div>
      <div class="static-time-rang-aux"></div>
      <!-- 年份选择 -->
      <van-date-picker
        v-if="TimeData.timeTp === 1"
        v-model="TimeData.currentYearDate"
        class="hk-static-picker"
        title=""
        option-height="32px"
        visible-option-num="5"
        :min-date="TimeData.minDate"
        :max-date="TimeData.maxDate"
        :formatter="formatterDate"
        :columns-type="TimeData.columnsYearType"
      >
        <template #toolbar><div></div></template>
      </van-date-picker>
      <!-- 年月选择 -->
      <van-date-picker
        v-if="TimeData.timeTp === 2"
        v-model="TimeData.currentMonthDate"
        class="hk-static-picker hk-static-picker-month"
        title=""
        :columns-type="TimeData.columnsMonthType"
        option-height="32px"
        visible-option-num="5"
        :min-date="TimeData.minDate"
        :max-date="TimeData.maxDate"
        :formatter="formatterDate"
      >
        <template #toolbar><div></div></template>
      </van-date-picker>
      <!-- 区间选择 -->
      <van-picker-group
        v-if="TimeData.timeTp === 3"
        v-model:active-tab="rangTimeData.activeTab"
        class="static-rang-time"
        title=""
        :show-toolbar="false"
        :tabs="['开始时间', '结束时间']"
      >
        <van-date-picker
          v-model="rangTimeData.currentStartDate"
          :min-date="rangTimeData.minStartDate"
          :max-date="rangTimeData.maxStartDate"
          option-height="32px"
          visible-option-num="5"
          :formatter="formatterDate"
          @change="changeStartRangTime"
        />
        <van-date-picker
          v-model="rangTimeData.currentEndDate"
          :min-date="rangTimeData.minEndDate"
          :max-date="rangTimeData.maxEndDate"
          option-height="32px"
          visible-option-num="5"
          :formatter="formatterDate"
          @change="changeEndRangTime"
        />
      </van-picker-group>
      <div class="static-time-rang-baux"></div>
      <TimeConfirmBtn @onConfrim="onConfirm" />
    </div>
  </van-popup>
</template>

<style lang="scss">
.static-time-select-box {
  .static-time-select-head {
    height: 54px;
  }
  .van-picker__toolbar {
    display: none;
  }
}
.static-time-tp-box {
  padding: 0 45px;
  &.static-time-tp-two {
    .static-time-tp-item {
      &:first-child {
        margin-right: 16px;
      }
    }
  }
  .static-time-tp-item {
    width: 84px;
    height: 24px;
    background-color: #f5f5f5;
    border-radius: 6px;
    font-size: 12px;
    line-height: 23px;
    text-align: center;
    color: #8c8c8c;
    &.active {
      background-color: #fff2e5;
      color: $mian-style-color;
    }
  }
}
.static-time-rang-box {
  padding: 36px 45px 0;
  .static-time-rang-val {
    width: 96px;
    height: 22px;
    text-align: center;
    font-size: 14px;
    line-height: 1;
    color: #bfbfbf;
    border-bottom: 2px solid #bfbfbf;
    &.active {
      color: #5d85db;
      border-color: #5d85db;
    }
  }
  .static-time-rang-txt {
    font-size: 14px;
  }
  .static-time-rang-b {
    margin-top: 16px;
    text-align: center;
    line-height: 1;
    font-size: 12px;
    color: $mian-style-color;
  }
}
.static-time-rang-aux {
  height: 28px;
}
.static-time-rang-baux {
  height: 16px;
}
.static-rang-time {
  .van-tabs__nav {
    display: none;
  }
}
.hk-static-picker-month {
  .van-picker-column {
    &:nth-child(1) {
      .van-picker-column__item {
        justify-content: flex-end;
        padding-right: 36px;
      }
    }

    &:nth-child(2) {
      .van-picker-column__item {
        justify-content: flex-start;
        padding-left: 36px;
      }
    }
  }
}
</style>
