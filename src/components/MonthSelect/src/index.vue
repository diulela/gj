<script setup lang="ts" name="MonthSelect">
import { ref, reactive, computed, onMounted, watchEffect } from "vue";
import { DatePicker, Popup } from "vant";
import { useI18n } from "@/hooks/useI18n";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { useUserStore } from "@/stores/modules/user";

const props = withDefaults(
  defineProps<{
    isSlice?: boolean;
    iconColor?: string;
    dateType?: number; // 1 年 2 月
    isAll?: boolean;
    value?: number;
    maxLimit?: any;
  }>(),
  {
    isSlice: false,
    iconColor: "#0d0d0d",
    dateType: 2,
    isAll: false,
  }
);
const emits = defineEmits(["onTimeChange"]);

const VanDatePicker = DatePicker;
const VanPopup = Popup;

const { t } = useI18n();
const userStore = useUserStore();
const feeTypePopRef = ref<any>(null);
const showTimeTxt = ref<boolean>(props.isAll);
watchEffect(() => {
  showTimeTxt.value = props.isAll;
});
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth() + 1;
const monthData = reactive<any>({
  tagglePickerVal: false,
  currentDate: [
    currentYear + "",
    currentMonth < 10 ? `0${currentMonth}` : currentMonth + "",
  ],
  minDate: new Date(currentYear - 5, 0, 1),
  maxDate: props.maxLimit
    ? props.maxLimit
    : new Date(currentYear, currentDate.getMonth(), 1),
  columnsType: ["year", "month"],
});
const showMonthData = ref<any>([
  currentYear + "",
  currentMonth < 10 ? `0${currentMonth}` : currentMonth + "",
]);
const yearData = reactive<any>({
  currentDate: [currentYear],
  minDate: new Date(currentYear - 5, 0, 1),
  maxDate: new Date(currentYear, currentDate.getMonth(), 1),
});
watchEffect(() => {
  if (props.value) {
    const currentDate = new Date(props.value);
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    monthData.currentDate = [
      currentYear + "",
      currentMonth < 10 ? `0${currentMonth}` : currentMonth + "",
    ];
    showMonthData.value = [
      currentYear + "",
      currentMonth < 10 ? `0${currentMonth}` : currentMonth + "",
    ];
  }
});
const optionsData = computed(() => {
  const arr = [];
  for (let i = currentYear - 5, len = currentYear + 1; i < len; i++) {
    arr.push({
      text: i + "年",
      value: i,
    });
  }
  return arr;
});
const formatterDate = (type: string, option: any) => {
  if (type === "year") {
    option.text += "年";
  }
  if (type === "month") {
    option.text += "月";
  }
  return option;
};
const tagglePicker = (val: boolean) => {
  monthData.tagglePickerVal = val;
};
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const changeSelect = (val: any[]) => {
  monthData.currentDate[0] = val?.[0].value;
  emits("onTimeChange", monthData.currentDate.join("-"));
};
const confirmSelect = (val: any) => {
  monthData.currentDate = val.selectedValues;
  showTimeTxt.value = false;
  tagglePicker(false);
  emits("onTimeChange", val.selectedValues.join("-"));
};
onMounted(async () => {
  const time = await userStore.getGreateFirHomeTime;
  monthData.minDate = new Date(time * 1000);
  yearData.minDate = new Date(time * 1000);
});
</script>
<template>
  <div class="month-select-box">
    <div class="hk-flex hk-items-center" @click="tagglePicker(true)">
      <slot name="time">
        <span class="month-select-value" v-if="dateType === 2">{{
          showTimeTxt
            ? "选择时间"
            : t("base.dateShowTxt", {
                year: isSlice ? showMonthData[0].slice(-2) : showMonthData[0],
                month: showMonthData[1],
              })
        }}</span>
        <span class="month-select-value" v-else>{{ showMonthData[0] }}年</span>
      </slot>
      <SvgIcon iconClass="down-select-svg" size="9" :color="iconColor" />
    </div>
    <van-popup
      v-model:show="monthData.tagglePickerVal"
      teleport="#app"
      position="bottom"
      :style="{ height: '220px' }"
    >
      <van-date-picker
        v-if="dateType === 2"
        class="hk-month-picker"
        v-model="monthData.currentDate"
        title=""
        option-height="32px"
        visible-option-num="5"
        :min-date="monthData.minDate"
        :max-date="monthData.maxDate"
        :columns-type="monthData.columnsType"
        :cancel-button-text="t('base.cancelTxt')"
        :confirm-button-text="t('base.confirmTxt')"
        :formatter="formatterDate"
        @cancel="tagglePicker(false)"
        @confirm="confirmSelect"
      >
        <template #columns-bottom>
          <div class="hk-month-picker-mask"></div>
        </template>
      </van-date-picker>
      <van-date-picker
        v-else
        title=""
        v-model="yearData.currentDate"
        option-height="32px"
        :min-date="yearData.minDate"
        :max-date="yearData.maxDate"
        visible-option-num="5"
        :columns-type="['year']"
        :cancel-button-text="t('base.cancelTxt')"
        :confirm-button-text="t('base.confirmTxt')"
        :formatter="formatterDate"
        @cancel="tagglePicker(false)"
        @confirm="confirmSelect"
      >
        <template #columns-bottom>
          <div class="hk-month-picker-mask"></div>
        </template>
      </van-date-picker>
    </van-popup>
    <FeeTypePop
      ref="feeTypePopRef"
      title="选择年份"
      :value="[+monthData.currentDate[0]]"
      :data="optionsData"
      @onChange="changeSelect"
    />
  </div>
</template>
<style lang="scss">
.month-select-box {
  .month-select-value {
    font-size: 14px;
    font-weight: 500;
    margin-right: 3px;
  }
}

.hk-month-picker {
  .van-picker__columns {
    z-index: 1;

    .van-picker-column {
      &:nth-child(1) {
        .van-picker-column__item {
          justify-content: flex-end;
          padding-right: 14px;
        }
      }

      &:nth-child(2) {
        .van-picker-column__item {
          justify-content: flex-start;
          padding-left: 14px;
        }
      }
    }

    // .van-picker__frame {
    //   &::after {
    //     display: none;
    //   }
    // }
  }

  .hk-month-picker-mask {
    position: absolute;
    bottom: 64px;
    right: var(--van-padding-md);
    left: var(--van-padding-md);
    z-index: 0;
    pointer-events: none;
    height: 32px;
    border-radius: 8px;
  }
}
</style>
