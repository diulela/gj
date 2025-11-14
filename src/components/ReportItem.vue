<script setup lang="ts">
import { computed } from "vue";
import ReportItemLeaveIcon from "@/assets/images/report-leave-icon.png";
import { getImprestStateInfo } from "@/utils";
import dayjs from "dayjs";
import { FormatPriceNum, FormatTime } from "@/utils/index";
const props = withDefaults(
  defineProps<{
    data: {
      status?: number;
      title?: string;
      by?: string;
      company?: string;
      time?: number;
      amount?: number;
      currency?: string;
      icon?: string;
      /** 打卡时间 */
      clockTime?: number;
      /** 类型 5 备用金划拨 6 收到备用金 7 收回备用金 8 备用金被收回 */
      type?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
    };
    type: 1 | 2 | 3 | 4;
    showStatus?: boolean;
  }>(),
  {
    data: () => ({}),
    type: 1,
    showStatus: true,
  }
);
const icon = computed(() => {
  return {
    val: props.data.icon ? props.data.icon : ReportItemLeaveIcon,
    isImg: props.data.icon ? false : true,
  };
});

const statusInfo = computed(() =>
  props.data.status ? getImprestStateInfo(props.data.status as any) : null
);
</script>
<template>
  <div class="report-item">
    <div class="report-item-content">
      <div v-if="icon" class="report-item-content-left">
        <img v-if="icon.isImg" :src="icon.val" loading="lazy" alt="" />
        <Picture v-else :baseUrl="icon.val"></Picture>
      </div>
      <div class="report-item-content-center">
        <div class="report-item-content-left-info">
          <div class="report-item-content-left-title">
            <span>{{ data.title }}</span>
            <span
              v-if="statusInfo && showStatus"
              class="report-item-content-left-title-status"
              :style="{
                color: statusInfo?.color,
              }"
            >
              {{ statusInfo?.name }}
            </span>
          </div>
          <div class="report-item-content-left-value">
            <!-- <span>
              {{ data.by }}
            </span>
            <span>
              {{ data.company }}
            </span> -->
            <span>
              {{
                data.time
                  ? dayjs(data.time * 1000).format("YYYY-MM-DD HH:mm")
                  : ""
              }}
            </span>
          </div>
        </div>
        <div
          class="report-item-content-right"
          :class="
            props.type === 1 || props.type === 4
              ? 'report-item-content-right-amount'
              : 'report-item-content-right-time'
          "
        >
          <slot>
            <template v-if="props.type === 1 || props.type === 4">
              <span
                v-if="data.status === 5 || data.type === 5 || data.type === 8"
                class="report-item-content-right-amount-red hk-fw-500"
              >
                -{{ FormatPriceNum(data.amount || 0, true) }}
              </span>
              <span class="hk-fw-500" v-else>
                {{ FormatPriceNum(data.amount || 0, true) }}
              </span>
              <span class="report-item-content-right-amount-currency">
                {{ data.currency || "CNY" }}
              </span>
            </template>
            <template v-else-if="props.type === 2 || props.type === 3">
              <span>
                {{ FormatTime(data.clockTime || 0) }}
              </span>
            </template>
          </slot>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.report-item {
  padding: 20px 0px 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &:active {
    background-color: #f0f0f0;
  }
  .report-item-content {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .report-item-content-left {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 24px;
    height: 24px;
    margin-right: 8px;
    margin-bottom: 20px;
    img {
      width: 100%;
      height: 100%;
      border-radius: 6px;
    }
  }
  .report-item-content-center {
    flex: 1;
    display: flex;
    justify-content: space-between;
    padding-bottom: 20px;
    padding-right: 14px;
    border-bottom: 0.75px solid #f0f0f0;
  }
  .report-item-content-left-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    line-height: 14px;
  }
  .report-item-content-left-title-status {
    font-size: 11px;
    font-weight: 400;
  }
  .report-item-content-left-value {
    padding-top: 6px;
    display: flex;
    gap: 10px;
    font-size: 11px;
    line-height: 11px;
    color: #979797;
  }
  .report-item-content-right {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 15px;
    line-height: 15px;
  }
  .report-item-content-right-amount {
    color: #2e869a;
  }
  .report-item-content-right-amount-red {
    color: #ff6d76;
  }
  .report-item-content-right-time {
    color: #4b6cb2;
  }
  .report-item-content-right-amount-currency {
    font-size: 11px;
    line-height: 11px;
    color: #999999;
  }
}
</style>
