<script setup lang="ts">
import dayjs from "dayjs";
import { ref, onMounted, computed, watch } from "vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { Popup, Button } from "vant";
import { PopupSelect } from "@/components/Popup";
import { StaticTimeSelect } from "@/components/TimeSelect";
import { useUserStore } from "@/stores/modules/user";
import { useFeeType } from "@/hooks/useFeeType";
import { getUTCOffsetFormat } from "@/utils/localTimeZone";

export type FilterItem = "ledger" | "category" | "member" | "time";

const utcOffset = getUTCOffsetFormat();

const {
  optionsData,
  refreshPopCostType,
  getCarNoLs,
  carNoOptions,
  carNoRef,
  showCarNoModal,
  getGroupMember,
  showGroupMemberModal,
  groupMember,
  groupMemberRef,
} = useFeeType();
const currentYear = dayjs().year();
const props = withDefaults(
  defineProps<{
    title?: string;
    showBtn?: boolean;
    /** 显示的筛选项 */
    showFilter?: FilterItem[];
  }>(),
  {
    title: "筛选",
    showBtn: true,
    showFilter: () => ["category", "member", "time"],
  }
);
const show = ref(false);

const formatOptionsData = computed(() => {
  let fistLevelArr: any[] = [];
  const _data = optionsData.value
    .map((item) => {
      if (item.noChildArr) {
        fistLevelArr.push(...item.list);
        return null;
      } else {
        fistLevelArr.push({
          text: item.text,
          value: item.value,
          typ: item.typ,
          icon: item.icon,
        });
        return {
          ...item,
        };
      }
    })
    .filter((i) => i);
  _data.unshift({
    text: "一级分类",
    list: fistLevelArr,
  });
  return _data;
});

type FormData = {
  payTime:
    | {
        type: 1 | 2;
        data: [string, string];
      }
    | { type: 3; data: [[string, string, string], [string, string, string]] };
  category: number;
  categoryName?: string;
  categoryDesc: number;
  categoryDescName?: string;
  carId: number;
  carName?: string;
  identifyId: number;
  identifyName?: string;
};

const formData = ref<FormData>({
  payTime: {
    type: 2,
    data: [dayjs().format("YYYY"), dayjs().format("MM")],
  },
  category: 0,
  categoryName: "",
  categoryDesc: 0,
  categoryDescName: "",
  carId: 0,
  carName: "",
  identifyId: 0,
  identifyName: "",
});

const formDataCatch = ref<any>(null);
const timeDrawRef = ref<InstanceType<typeof StaticTimeSelect>>();
const categorySelectRef = ref<InstanceType<typeof PopupSelect>>();

const isCarCategory = ref(false);
const emit = defineEmits<{
  (e: "confirm", val: any): void;
  (
    e: "changeTime",
    val: {
      type?: 1 | 2 | 3;
      date?: number;
      startDate?: number;
      endDate?: number;
    }
  ): void;
}>();

const showCategorySelect = () => {
  categorySelectRef.value?.taggleVisible(true);
};

const changeCategory = (val: any) => {
  console.log("-----changeCategory-----", val);
  formData.value.categoryName = val.fText || "";
  formData.value.category = val.fValue;
  formData.value.categoryDescName = val.text;
  formData.value.categoryDesc = val.value;
  if (val.fTyp === 1 || val.typ === 1) {
    // 如果是车辆分类
    isCarCategory.value = true;
  } else {
    isCarCategory.value = false;
    formData.value.carId = 0;
    formData.value.carName = "";
  }
};

const changeTime = (val: any) => {
  console.log("-----changeTime-----", val);
  let formDataVal = formatTime(val);

  formData.value.payTime = val;
  if (timeShowLevel.value === 1) {
    emit(
      "changeTime",
      formDataVal.data as {
        type?: 1 | 2 | 3;
        date?: number;
        startDate?: number;
        endDate?: number;
      }
    );
  }
};

const showTimeSelect = () => {
  const formDataVal = formatTime(formData.value.payTime);
  console.log("showTimeSelect", formDataVal);
  timeDrawRef.value?.setTimeData({
    type: formDataVal.data?.type || 2,
    date: formDataVal.data?.date
      ? (formDataVal.data?.date as any)
      : formDataVal.data?.startDate
        ? [formDataVal.data.startDate, formDataVal.data.endDate]
        : [Date.now(), Date.now()],
  });
  timeDrawRef.value?.taggleVisible();
  timeShowLevel.value = 2;
};

const changeCarNo = (val: any) => {
  formData.value.carName = val.text;
  formData.value.carId = val.value;
};

const changeGroupAllMember = (val: any) => {
  formData.value.identifyName = val.text;
  formData.value.identifyId = val.value;
};

const close = () => {
  show.value = false;
  formData.value = {
    ...formDataCatch.value,
  };
};
const reset = () => {
  console.log("-----reset-----", formData.value);
  formData.value.payTime = {
    type: 2,
    data: [dayjs().format("YYYY"), dayjs().format("MM")],
  };
  formData.value.categoryName = "";
  formData.value.category = 0;
  formData.value.categoryDescName = "";
  formData.value.categoryDesc = 0;
  formData.value.identifyId = 0;
  formData.value.identifyName = "";
  formData.value.carId = 0;
  formData.value.carName = "";
  isCarCategory.value = false;
};
const handleConfirm = () => {
  emit("confirm", {
    ...formData.value,
    payTime: formatTime(formData.value.payTime).data,
  });
  show.value = false;
};
const formatTime = (
  val: any
): {
  data?: {
    type: 1 | 2 | 3;
    date?: number;
    startDate?: number;
    endDate?: number;
  };
  text: string;
} => {
  if (!val?.data?.length) {
    return { text: "" };
  }

  const formatDate = (timestamp: number) => {
    return {
      year: dayjs(timestamp).format("YYYY"),
      month: dayjs(timestamp).format("MM"),
      day: dayjs(timestamp).format("DD"),
    };
  };

  // 年份选择
  if (val.type === 1) {
    return {
      data: {
        type: 1,
        date: new Date(val.data[0]).getTime(),
      },
      text: val.data[0] || "",
    };
  }

  // 月份选择
  if (val.type === 2) {
    const date = val.data.join("-");
    return {
      data: {
        type: 2,
        date: new Date(date).getTime(),
      },
      text: date,
    };
  }

  // 日期范围选择
  if (val.type === 3) {
    const dateList = val.data
      .map((i: any) => new Date(i.join("-")).getTime())
      .sort((a: number, b: number) => a - b);

    const startDate = dateList[0];
    const endDate = dateList[dateList.length - 1];

    // 同一天
    if (startDate === endDate) {
      return {
        data: {
          type: 3,
          startDate,
          endDate,
        },
        text: dayjs(startDate).format("YYYY-MM-DD"),
      };
    }

    const start = formatDate(startDate);
    const end = formatDate(endDate);

    // 同年
    const text =
      start.year === end.year
        ? `${start.year}-${start.month}-${start.day}至${end.month}-${end.day}`
        : `${start.year}-${start.month}-${start.day}至${end.year}-${end.month}-${end.day}`;

    return {
      data: {
        type: 3,
        startDate,
        endDate,
      },
      text,
    };
  }

  return { text: "" };
};

watch(show, (val) => {
  if (val) {
    formDataCatch.value = {
      ...formData.value,
    };
  }
});

const taggleVisible = (val: boolean) => {
  show.value = val;
};

/** 时间选择器所在层级 */
const timeShowLevel = ref(2);

const taggleTimeVisible = (
  val: boolean,
  data:
    | {
        type: 1 | 2;
        date: number;
      }
    | {
        type: 3;
        date: [number, number];
      }
) => {
  timeDrawRef.value?.taggleVisible();
  timeDrawRef.value?.setTimeData(data);
  timeShowLevel.value = 1;
};
const taggleReset = () => {
  reset();
};

const taggleResetCategory = (val?: {
  text: string;
  value: number;
  fText?: string;
  fValue?: number;
}) => {
  formData.value.categoryName = val?.fText || "";
  formData.value.category = val?.fValue || 0;
  formData.value.categoryDescName = val?.text || "";
  formData.value.categoryDesc = val?.value || 0;
  const currData = optionsData.value.find((item) => item.value === val?.value);
  if (currData?.typ === 1) {
    isCarCategory.value = true;
  } else {
    isCarCategory.value = false;
  }
};
const taggleSetTime = (
  val: { type: 1 | 2; date: number } | { type: 3; date: [number, number] }
) => {
  let data:
    | [string, string]
    | [[string, string, string], [string, string, string]];
  if (val.type === 3) {
    const startDate = dayjs(val.date[0]).format("YYYY-MM-DD").split("-") as [
      string,
      string,
      string,
    ];
    const endDate = dayjs(val.date[1]).format("YYYY-MM-DD").split("-") as [
      string,
      string,
      string,
    ];
    data = [startDate, endDate];
    formData.value.payTime = {
      type: val.type,
      data,
    };
  } else {
    data = [dayjs(val.date).format("YYYY"), dayjs(val.date).format("MM")];
    formData.value.payTime = {
      type: val.type,
      data,
    };
  }

  timeDrawRef.value?.setTimeData(val);
};

const taggleResetCarNo = (val?: { text: string; value: number }) => {
  formData.value.carId = val?.value || 0;
  formData.value.carName = val?.text || "";
};

const taggleResetMember = (val?: { text: string; value: number }) => {
  formData.value.identifyId = val?.value || 0;
  formData.value.identifyName = val?.text || "";
};

defineExpose({
  taggleVisible,
  taggleTimeVisible,
  taggleSetTime,
  taggleReset,
  taggleResetCategory,
  taggleResetCarNo,
  taggleResetMember,
  initOptions: (abortController?: AbortController) => {
    getCarNoLs(abortController);
    getGroupMember(abortController);
    refreshPopCostType(abortController);
  },
});

onMounted(async () => {
  getCarNoLs();
  getGroupMember();
});
</script>

<template>
  <div v-if="showBtn" @click="show = !show">
    <slot name="popupBtn"></slot>
  </div>
  <Popup
    :show="show"
    @click-overlay="close"
    position="right"
    teleport="#app"
    class="filter-draw-content"
    :style="{ width: '80%' }"
  >
    <div class="filter-draw-header">
      <div class="filter-draw-header-title">{{ title }}</div>
    </div>
    <div class="filter-draw-content-list">
      <BaseInfoItem
        v-if="showFilter.includes('time')"
        label="时间选择"
        class="filter-draw-content-list-item"
        iconName="icon-pay-time"
        :isHaveRArrow="true"
        @onHandle="showTimeSelect"
      >
        <div @click.stop="showTimeSelect" class="line-text-overflow">
          {{ formatTime(formData.payTime).text }}
        </div>
        <div class="filter-draw-timezone">({{ utcOffset }})</div>
      </BaseInfoItem>

      <BaseInfoItem
        v-if="showFilter.includes('member')"
        label="成员"
        class="filter-draw-content-list-item"
        iconName="icon-pay-human"
        :isHaveRArrow="true"
        @onHandle="showGroupMemberModal"
      >
        <div class="line-text-overflow">
          {{ formData.identifyName || "全部" }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="showFilter.includes('category')"
        label="消费分类"
        class="filter-draw-content-list-item"
        iconName="icon-pay-class"
        :isHaveRArrow="true"
        @onHandle="showCategorySelect"
      >
        <div class="line-text-overflow">
          {{
            (formData.categoryName || "") +
              (formData.categoryName
                ? ` - ${formData.categoryDescName}`
                : formData.categoryDescName) || "全部"
          }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="isCarCategory"
        label="车辆"
        class="filter-draw-content-list-item"
        iconName="icon-pay-class"
        :isHaveRArrow="true"
        @onHandle="showCarNoModal"
      >
        <div class="line-text-overflow">
          {{ formData.carName || "全部" }}
        </div>
      </BaseInfoItem>
    </div>
    <div class="filter-draw-footer">
      <Button
        plain
        type="primary"
        @click="reset"
        class="filter-draw-footer-btn"
      >
        重置
      </Button>
      <Button
        type="primary"
        @click="handleConfirm"
        class="filter-draw-footer-btn"
      >
        确定
      </Button>
    </div>
  </Popup>

  <PopupSelect
    title="选择分类"
    :screen-val="{
      text: '',
      value: formData.categoryDesc ? formData.categoryDesc : formData.category,
    }"
    ref="categorySelectRef"
    type="category"
    :categoryOptions="formatOptionsData"
    @change="changeCategory"
    :showBtn="false"
  />

  <PopupSelect
    title="选择车牌"
    :screen-val="{ text: '', value: formData.carId }"
    ref="carNoRef"
    type="list"
    :categoryOptions="carNoOptions"
    @change="changeCarNo"
    :showBtn="false"
    default-img="car"
  >
    <template #customIcon>
      <img src="@/assets/images/ask-for-leave.png" alt="user" />
    </template>
  </PopupSelect>

  <PopupSelect
    title="选择人员"
    :screen-val="{ text: '', value: formData.identifyId }"
    ref="groupMemberRef"
    type="list"
    :categoryOptions="groupMember"
    @change="changeGroupAllMember"
    :showBtn="false"
    default-img="user"
  >
    <!-- <template #customIcon>
      <img src="@/assets/images/stockholder-other-icon.png" alt="user" />
    </template> -->
  </PopupSelect>

  <StaticTimeSelect
    ref="timeDrawRef"
    @onChangeVal="changeTime"
    teleport="body"
    :max-limit="new Date(currentYear + 1, 12, 31)"
  />
</template>
<style>
.filter-draw-footer-btn .van-button__text {
  flex-shrink: 0;
}
</style>
<style lang="scss" scoped>
.filter-draw-content {
  height: 100%;
  max-width: 600px;
  padding: 34px 0 114px 0;
  display: flex;
  flex-direction: column;
  .filter-draw-header {
    padding: 18px;
    height: 52px;
    display: flex;
    align-items: center;
    .filter-draw-header-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1;
    }
  }
  .filter-draw-content-list {
    flex: 1;
    overflow-y: auto;
  }
  .filter-draw-content-list-item {
    padding: 18px 20px;
    &::before {
      left: 0;
      right: 0;
    }
  }
  .line-text-overflow {
    padding: 0 4px;
    overflow: hidden;
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .filter-draw-timezone {
    white-space: nowrap;
    font-size: 13px;
  }
  .filter-draw-footer {
    position: fixed;
    gap: 16px;
    bottom: 34px;
    left: 0;
    right: 0;
    display: flex;
    justify-content: flex-end;
    padding: 0 18px;
    background-color: #fff;
  }
  .filter-draw-footer-btn {
    width: 58px;
    height: 28px;
    font-size: 13px;
  }
}
</style>
