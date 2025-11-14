<script lang="ts" setup>
import { ref, reactive, computed, onMounted, watchEffect } from "vue";
import dayjs from "dayjs";
import { Popup, Button } from "vant";
import { useGlobalData } from "@/hooks/useGlobalData";
import { StaticTimeSelect } from "@/components/TimeSelect";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { PopupSelect } from "@/components/Popup";

const { getAllMemberList } = useGlobalData();
const props = withDefaults(
  defineProps<{
    title?: string;
  }>(),
  {
    title: "筛选",
  }
);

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

const show = ref<boolean>(false);
const staticTimeSelectRef = ref<any>(null);
const consignerPopRef = ref<any>(null);
const accountList = ref<any>([]);
const screenVal = reactive({
  timeTpye: 2,
  time: Date.now() as any,
  memberId: 0,
  memberTxt: "",
});

const showConsignerModal = (id: any) => {
  consignerPopRef.value.taggleVisible(true);
};

const taggleVisible = (val: boolean) => {
  show.value = val;
};

// 选择时间
const changeTimes = (data: any) => {
  if (data.type === 3) {
    const startTime = data.data[0];
    const endTime = data.data[1];
    screenVal.time = [
      dayjs(startTime.join("-")).valueOf(),
      dayjs(endTime.join("-")).valueOf(),
    ].sort((a, b) => a - b);
  } else {
    const dateString = data.data.join("-");
    screenVal.time = dayjs(dateString).valueOf();
  }
  if (screenVal.timeTpye !== data.type) {
    screenVal.timeTpye = data.type;
  }
};
// 时间显示
const showTimeTxt = computed(() => {
  if (!screenVal.time) {
    return "全部";
  }
  if (screenVal.timeTpye === 3) {
    const startDate = dayjs(screenVal.time[0]).format("YYYY年MM月DD日");
    let endDate = dayjs(screenVal.time[1]).format("YYYY年MM月DD日");
    if (startDate === endDate) {
      return startDate;
    }
    const startYear = dayjs(screenVal.time[0]).format("YYYY");
    const endYear = dayjs(screenVal.time[1]).format("YYYY");
    if (startYear === endYear) {
      endDate = dayjs(screenVal.time[1]).format("MM月DD日");
    }
    return `${startDate}-${endDate}`;
  } else if (screenVal.timeTpye === 2) {
    return dayjs(screenVal.time).format("YYYY年MM月");
  } else {
    return dayjs(screenVal.time).format("YYYY年");
  }
});
// 显示时间选择器
const showTimeSelect = () => {
  staticTimeSelectRef.value?.setTimeData({
    type: screenVal.timeTpye,
    date: screenVal.time ? screenVal.time : new Date().getTime(),
  });
  staticTimeSelectRef.value?.taggleVisible();
};

// 选择操作人员
const changeConsigner = (val: any) => {
  screenVal.memberTxt = val.text;
  screenVal.memberId = val.value;
};

const close = () => {
  show.value = false;
};

// 确认筛选
const handleConfirm = () => {
  emit("confirm", {
    timeTpye: screenVal.timeTpye,
    time: screenVal.time,
    memberId: screenVal.memberId,
    memberTxt: screenVal.memberTxt,
  });
  close();
};
// 重置筛选
const reset = () => {
  screenVal.timeTpye = 2;
  screenVal.time = Date.now();
  screenVal.memberId = 0;
  screenVal.memberTxt = "";
};

defineExpose({
  taggleVisible,
});

onMounted(async () => {
  const list: any[] = await getAllMemberList();
  list.unshift({
    text: "全部",
    value: 0,
  });
  accountList.value = [{ list }];
});
</script>

<template>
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
          {{ showTimeTxt }}
        </div>
      </BaseInfoItem>

      <BaseInfoItem
        label="操作人员"
        class="filter-draw-content-list-item"
        iconName="icon-pay-human"
        :isHaveRArrow="true"
        @onHandle="showConsignerModal(true)"
      >
        <div @click.stop="showConsignerModal(true)" class="line-text-overflow">
          {{ screenVal.memberTxt || "全部" }}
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
  <StaticTimeSelect ref="staticTimeSelectRef" @onChangeVal="changeTimes" />
  <!-- 委托 -->
  <PopupSelect
    ref="consignerPopRef"
    type="list"
    title="选择人员"
    :categoryOptions="accountList"
    :screenVal="{
      text: '',
      value: screenVal.memberId ? +screenVal.memberId : 0,
    }"
    @update:screenVal="changeConsigner"
    :show-btn="false"
    default-img="user"
  >
    <!-- <template #customIcon>
      <img src="@/assets/images/stockholder-other-icon.png" />
    </template> -->
  </PopupSelect>
</template>

<style lang="scss">
.filter-draw-content {
  height: 100%;
  width: 80%;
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
