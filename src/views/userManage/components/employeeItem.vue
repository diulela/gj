<script setup lang="ts">
import { Button } from "vant";
import { FormatPriceNum } from "@/utils";
import { Picture } from "@/components/Picture";
import type { MemberListItem } from "@/api/home/model";

interface Props {
  data: MemberListItem;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "click"): void;
  (e: "recharge"): void;
  (e: "handleDetail"): void;
}>();

// 点击查看详情
const handleClick = () => {
  emit("click");
};

// 点击充值按钮
const handleRecharge = (e: Event) => {
  e.stopPropagation();
  emit("recharge");
};

const handleDetail = (e: Event) => {
  e.stopPropagation();
  emit("handleDetail");
};

const statusMap = {
  0: "正常",
  1: "在岗",
  2: "休假",
};
</script>

<template>
  <div class="employee-item-wrapper hk-active" @click="handleClick">
    <div class="avatar-wrapper">
      <Picture
        :baseUrl="data.avatar"
        isPrefix
        defaultImg="user"
        useThumbnail="medium"
        org="avatar"
        class="avatar"
      />
    </div>
    <div class="info-content">
      <div class="info-title-wrap">
        <div class="name-status hk-one-line">
          <span class="name hk-one-line">{{ data.nickname }}</span>
          <span class="role hk-one-line">
            {{ data.duties }}
          </span>
          <!-- <span v-if="data.status === 1" class="status status-online">
            {{ statusMap[data.status as keyof typeof statusMap] }}
          </span> -->
        </div>
        <div class="amount-info">
          <div class="amount-label">备用金:</div>
          <div class="amount-amount">
            {{ FormatPriceNum(data.amount, true) }}
          </div>
        </div>
      </div>
      <div class="info-btn-wrap">
        <div class="btn-text" @click="handleDetail">
          {{ data.homeName }}
        </div>
        <div class="btn-wrapper">
          <Button
            size="small"
            type="primary"
            plain
            class="recharge-btn"
            @click="handleRecharge"
          >
            <span>发放/回收</span>
            <img src="@/assets/images/button-right-icon.png" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.employee-item-wrapper {
  background: #fff;
  border-radius: 10px;
  padding: 12px;
  align-items: center;
  border-bottom: 1px solid #f5f5f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  .avatar-wrapper {
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    border-radius: 8px;
    overflow: hidden;

    .avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .info-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    .info-title-wrap {
      max-width: 270px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      gap: 4px;
    }
    .name-status {
      display: flex;
      align-items: center;
      max-width: 180px;
      .name {
        font-size: 14px;
        line-height: 16px;
        font-weight: 500;
        max-width: 90px;
      }
      .role {
        padding: 2px 6px;
        max-width: 70px;
        color: #f58933;
        background-color: #fff3e6;
        border-radius: 99px;
        font-size: 10px;
        line-height: 12px;
      }

      .status {
        padding-left: 8px;
        flex-shrink: 0;
        font-size: 11px;
        line-height: 14px;
        color: #6794f4;
      }
      .status-online {
        flex-shrink: 0;
        color: #12b577;
      }
    }
  }

  .amount-info {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;

    .amount-label {
      flex-shrink: 0;
      color: var(--minor-text-color);
    }

    .amount-amount {
      color: #ff6d76;
    }
  }
}

.info-btn-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  line-height: 1;
  .btn-text {
    font-size: 12px;
    line-height: 19px;
    color: #969696;
  }
  .btn-wrapper {
    flex-shrink: 0;
  }
  .recharge-btn {
    line-height: 1;
    padding: 3px 2px 3px 4px;
    height: 18px;
    border-radius: 14px;
    border-width: 0.5px !important;
    :deep(.van-button__text) {
      display: flex;
      align-items: center;
      line-height: 1;
      font-size: 10px;
    }
    img {
      width: 10px;
      height: 10px;
    }
  }
}
</style>
