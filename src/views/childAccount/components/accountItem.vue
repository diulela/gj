<script setup lang="ts">
import { computed } from "vue";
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
  (e: "handleDetail"): void;
}>();

// 点击查看详情
const handleClick = () => {
  emit("click");
};
</script>

<template>
  <div class="child-account-item" @click="handleClick">
    <div class="child-account-info-wrapper">
      <div class="child-account-info">
        <div class="avatar-wrapper">
          <Picture
            :baseUrl="data.avatar"
            isPrefix
            defaultImg="user"
            class="avatar"
            useThumbnail="medium"
            org="avatar"
          />
        </div>
        <div class="info-content">
          <div class="name-status">
            <span class="name">{{ data.nickname }}</span>
          </div>
          <div class="role">子账号</div>
        </div>
      </div>
      <div class="amount-info">
        <div class="amount-label">查看详情</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.child-account-item {
  background: #fff;
  border-radius: 10px;
  padding: 12px;
  align-items: center;
  border-bottom: 1px solid #f5f5f5;
  .child-account-info-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .child-account-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .avatar-wrapper {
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
      .name-status {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        max-width: 150px;
        .name {
          font-size: 14px;
          line-height: 1;
          font-weight: 500;
        }

        .status {
          flex-shrink: 0;
          font-size: 11px;
          line-height: 14px;
          color: #6794f4;
        }
        .status-online {
          color: #12b577;
        }
      }

      .role {
        font-size: 12px;
        line-height: 14px;
        color: var(--minor-text-color);
      }
    }
  }

  .amount-info {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;

    .amount-label {
      color: var(--minor-text-color);
    }
  }
}
</style>
