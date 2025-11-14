<script setup lang="ts">
import dayjs from "dayjs";
import { ref, onMounted, computed, watch } from "vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { Popup, Button } from "vant";
import { PopupSelect } from "@/components/Popup";
import { DateSelect } from "@/components/TimeSelect";
import FilterIcon from "@/assets/svg/report-filter-icon.svg";
import FilterActiveIcon from "@/assets/svg/report-filter-active-icon.svg";
import { getUTCOffsetFormat } from "@/utils/localTimeZone";
import { useGlobalData } from "@/hooks/useGlobalData";

const props = withDefaults(
  defineProps<{
    title?: string;
    showBtn?: boolean;
  }>(),
  {
    title: "筛选",
    showBtn: true,
  }
);

const { getTagList, getHomeId } = useGlobalData();
const currDate = new Date();
const currYear = currDate.getFullYear();
const tagRef = ref<InstanceType<typeof PopupSelect>>();
const timeDrawRef = ref<InstanceType<typeof DateSelect>>();
const show = ref(false);
const tagList = ref<any[]>([]);
const formDataCatch = ref<any>(null);

type FormData = {
  time: number;
  tagValue: number;
  tagText: string;
};

const formData = ref<FormData>({
  time: Date.now(),
  tagValue: 0,
  tagText: "",
});

const offset = getUTCOffsetFormat();

const emit = defineEmits<{
  (e: "confirm", val: any): void;
}>();

const changeTime = (val: any, timeZone?: string) => {
  // console.log("-----changeTime-----", val, timeZone);
  formData.value.time = new Date(`${val[0]}-${val[1]}-01 00:00:00`).getTime();
};

const close = () => {
  show.value = false;
  formData.value = {
    ...formDataCatch.value,
  };
};
const handleConfirm = () => {
  emit("confirm", {
    ...formData.value,
  });
  show.value = false;
};

watch(show, (val) => {
  if (val) {
    formDataCatch.value = {
      ...formData.value,
    };
  }
});

const reset = () => {
  formData.value = {
    time: Date.now(),
    tagValue: 0,
    tagText: "",
  };
};

const taggleVisible = (val: boolean) => {
  show.value = val;
};

const showTimeSelect = () => {
  timeDrawRef.value?.taggleVisible(formData.value.time);
};

const handleTagPopupShow = () => {
  tagRef.value?.taggleVisible(true);
};

const handleTagConfirm = (val: any) => {
  // console.log("-----handleTagConfirm-----", val);
  formData.value.tagValue = val.value;
  formData.value.tagText = val.text;
};

const taggleReset = () => {
  reset();
};

// const taggleResetTag = (list: FormData["tagList"]) => {
//   formData.value.tagList = list;
// };
const taggleResetTag = (val: { value: number; text: string }) => {
  formData.value.tagValue = val.value;
  formData.value.tagText = val.text;
};

const taggleResetTime = (val: number) => {
  formData.value.time = val;
};

const currYearMonth = computed(() => {
  return (
    dayjs().format("YYYY-MM") === dayjs(formData.value.time).format("YYYY-MM")
  );
});

defineExpose({
  taggleReset,
  taggleResetTag,
  taggleResetTime,
  taggleVisible,
});

onMounted(async () => {
  const homeId = getHomeId();
  tagList.value = await getTagList(homeId);
});
</script>

<template>
  <div v-if="showBtn" @click="show = !show">
    <slot name="popupBtn">
      <img
        :src="
          formData.tagValue || !currYearMonth ? FilterActiveIcon : FilterIcon
        "
        alt="筛选"
        class="filter-draw-icon"
      />
    </slot>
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
        label="时间选择"
        class="filter-draw-content-list-item"
        iconName="icon-pay-time"
        :isHaveRArrow="true"
        @onHandle="showTimeSelect"
      >
        <div @click.stop="showTimeSelect" class="line-text-overflow">
          {{ dayjs(formData.time).format("YYYY年MM月") }}
        </div>
        <div class="filter-draw-timezone">({{ offset }})</div>
      </BaseInfoItem>

      <BaseInfoItem
        label="标签"
        class="filter-draw-content-list-item"
        iconName="icon-link"
        :isHaveRArrow="true"
        @onHandle="handleTagPopupShow"
      >
        <div class="line-text-overflow">
          {{ formData.tagValue ? formData.tagText : "全部" }}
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

  <!-- <MultipleSelect
    title="选择标签"
    :screen-val="formData.tagList"
    ref="tagRef"
    :options="tagList"
    @update:screen-val="handleTagConfirm"
    :showBtn="false"
  >
    <template #customIcon>
      <img src="@/assets/images/stockholder-other-icon.png" alt="user" />
    </template>
  </MultipleSelect> -->
  <PopupSelect
    title="选择标签"
    :screen-val="{
      text: '',
      value: formData.tagValue,
    }"
    ref="tagRef"
    :categoryOptions="
      tagList.length
        ? [
            {
              list: tagList,
            },
          ]
        : []
    "
    @update:screen-val="handleTagConfirm"
    :showBtn="false"
  >
    <template #customIcon>
      <img src="@/assets/images/stockholder-other-icon.png" alt="user" />
    </template>
  </PopupSelect>

  <DateSelect
    ref="timeDrawRef"
    :maxLimit="new Date(currYear + 10, 11, 31)"
    :minLimit="new Date(currYear - 10, 0, 1)"
    @onChangeVal="changeTime"
    teleport="body"
    :columnsType="['year', 'month']"
  />
</template>
<style>
.filter-draw-footer-btn .van-button__text {
  flex-shrink: 0;
}
</style>
<style lang="scss" scoped>
.filter-draw-icon {
  width: 24px;
  height: 24px;
}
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
