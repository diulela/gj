<script lang="ts" setup>
import { ref } from "vue";
import dayjs from "dayjs";

import { stringSubstring, FormatPriceNum, FormatTime } from "@/utils";

interface TodoItemData {
  id: number;
  name: string;
  type: number;
  status: 1 | 2 | 3 | 4 | 5; // 1 待审核 2 审核通过 3 审核不通过 4 已修改 5 已删除
  time: number;
  amount: number;
  unit: string;
  homeName: string;
  useCarTime?: number;
  icon?: string;
}

const props = defineProps({
  data: {
    type: Object as () => TodoItemData,
    default: () => ({}),
  },
});
const todoTypeMap: Record<number, string> = {
  1: "待审核",
  2: "审核通过",
  3: "驳回修改",
  4: "修改待审",
  5: "已删除",
};
</script>

<template>
  <div class="todo-record-item hk-active">
    <div class="todo-record-item-left">
      <Picture :baseUrl="data.icon" alt="" />
    </div>
    <div class="todo-record-item-right">
      <div class="todo-record-item-right-info">
        <div class="todo-record-item-right-name">
          {{ data.name }}
          <span
            class="todo-record-item-right-name-type"
            :style="{ color: data.status === 4 ? '#6794F4' : '' }"
          >
            {{ todoTypeMap[data.status] }}
          </span>
        </div>
        <div class="todo-record-item-right-time">
          <span class="hk-one-line">{{ data.homeName }}</span>
          <span>{{ dayjs.unix(data.time).format("YYYY-MM-DD") }}</span>
        </div>
      </div>
      <div class="todo-record-item-right-amount">
        <template v-if="data.type !== 3">
          <span class="todo-record-item-right-amount-value hk-fw-500">
            {{ FormatPriceNum(data.amount, true) }}
          </span>
          <span>{{ data.unit }}</span>
        </template>
        <template v-else>
          <span class="todo-record-item-right-time-value hk-fw-500">
            {{ FormatTime(data.useCarTime) }}
          </span>
        </template>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.todo-record-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 12px;
  .todo-record-item-left {
    width: 24px;
    height: 24px;
    margin-right: 8px;
    img {
      width: 100%;
      height: 100%;
      border-radius: 4px;
    }
  }
  .todo-record-item-right {
    flex: 1;
    display: flex;
    padding: 18px 14px 18px 0;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0f0f0;
    .todo-record-item-right-info {
      display: flex;
      flex-direction: column;
    }
    .todo-record-item-right-name {
      display: flex;
      align-items: center;
      font-size: 14px;
      padding-bottom: 4px;
      color: #0d0d0d;
    }
    .todo-record-item-right-name-type {
      font-size: 11px;
      color: #ff6d76;
      margin-left: 8px;
      line-height: 14px;
    }
    .todo-record-item-right-time {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: #999999;
      line-height: 1.2;
      span {
        display: inline-block;
        max-width: 100px;
      }
    }
    .todo-record-item-right-amount {
      display: flex;
      align-items: center;
      font-size: 11px;
      color: #999999;
      .todo-record-item-right-amount-value {
        margin-right: 4px;
        font-size: 15px;
        color: #2e869a;
      }
      .todo-record-item-right-time-value {
        margin-right: 4px;
        font-size: 15px;
        color: #6794f4;
      }
    }
  }
  &:last-child {
    .todo-record-item-right {
      border-bottom: none;
    }
  }
}
</style>
