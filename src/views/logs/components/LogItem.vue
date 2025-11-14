<script lang="ts" setup name="OperationLogItem">
import dayjs from "dayjs";

const props = withDefaults(
  defineProps<{
    data: {
      id?: number;
      avatar?: string;
      desc?: string;
      /** 时间秒 */
      time?: string;
      title?: string;
      name?: string;
    };
  }>(),
  {
    data: () => ({}),
  }
);
</script>

<template>
  <div class="operation-log-item">
    <div class="hk-flex operation-log-item-content">
      <div class="operation-log-item-l">
        <span>{{ dayjs(data.time).format("HH:mm") }}</span>
      </div>
      <div class="operation-log-item-r">
        <div class="operation-log-item-rt hk-flex hk-jbetween">
          <div class="operation-log-item-rtl">{{ data.title }}</div>
          <div class="operation-log-item-rtr hk-flex hk-items-center">
            <Picture
              :baseUrl="data.avatar"
              defaultImg="user"
              useThumbnail="small"
              org="avatar"
            />
            <span class="hk-one-line">{{ data.name }}</span>
          </div>
        </div>
        <div class="operation-log-item-rb">{{ data.desc }}</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.operation-log-item {
  padding: 18px 20px;
  position: relative;
  background-color: #fff;
  &::after {
    display: block;
    content: "";
    position: absolute;
    z-index: 9;
    left: 20px;
    right: 20px;
    bottom: 0;
    height: 0.5px;
    background-color: #f0f0f0;
  }
  .operation-log-item-r {
    flex: 1;
  }

  .operation-log-item-rtl {
    font-size: 14px;
    line-height: 1;
    color: #0d0d0d;
  }
  .operation-log-item-rtr {
    max-width: 100px;
    .img-comp-box {
      width: 16px;
      height: 16px;
      border-radius: 50%;
    }
    span {
      font-size: 12px;
      line-height: 1;
      color: #0d0d0d;
      margin-left: 4px;
    }
  }
  .operation-log-item-l {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 11px;
    line-height: 14px;
    color: #999999;
    margin-right: 8px;
  }
  .operation-log-item-rb {
    font-size: 12px;
    line-height: 1.4;
    color: #999999;
    margin-top: 8px;
    word-break: break-all;
    white-space: pre-wrap;
  }
}
</style>
