<script lang="ts" setup name="OnDutyItem">
import type { homeWorkItem } from "@/api/home/model";
import { FormatPriceNum } from "@/utils/index";
const props = withDefaults(
  defineProps<{
    data: homeWorkItem;
  }>(),
  {}
);
</script>
<template>
  <div class="on-duty-item hk-flex hk-items-center hk-jbetween hk-active">
    <div class="on-duty-l hk-flex hk-items-center">
      <Picture
        class="on-duty-head"
        :baseUrl="data.avatar"
        defaultImg="user"
        useThumbnail="small"
        org="avatar"
      />
      <div>
        <div class="on-duty-name hk-one-line">{{ data.nickname }}</div>
      </div>
      <div class="on-duty-lab">{{ data.duties }}</div>
    </div>
    <div class="on-duty-l">
      备用金:
      <span class="hk-fw-500">{{ FormatPriceNum(data.amount) }}</span>
    </div>
  </div>
</template>

<style lang="scss">
.on-duty-item {
  padding: 16px 14px;
  position: relative;
  &::after {
    display: block;
    position: absolute;
    content: "";
    bottom: 0;
    left: 46px;
    right: 0;
    height: 0.75px;
    background-color: #f0f0f0;
  }
  .on-duty-head {
    margin-right: 8px;
    &.img-comp-box {
      height: 24px;
      width: 24px;
      border-radius: 100%;
      min-width: 24px;
    }
  }
  .on-duty-name {
    font-size: 14px;
    color: #0d0d0d;
    max-width: 120px;
    margin-right: 4px;
  }
  .on-duty-lab {
    font-size: 11px;
    line-height: 1;
    margin-left: 4px;
    white-space: nowrap;
    display: inline-block;
    padding: 3px 6px;
    border-radius: 99px;
    background-color: #fff3e6;
    vertical-align: middle;
    color: #f58933;
  }
  .on-duty-l {
    font-size: 11px;
    font-weight: normal;
    color: #999999;
    span {
      font-size: 15px;
      color: #0d0d0d;
    }
  }
}
.display-f-content {
  .on-duty-item {
    &:last-child {
      &::after {
        display: none;
      }
    }
  }
}
</style>
