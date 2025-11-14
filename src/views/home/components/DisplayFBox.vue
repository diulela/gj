<script lang="ts" setup name="DisplayFBox">
const props = withDefaults(
  defineProps<{
    title: string;
    length: number;
    emptyText?: string;
    loading?: boolean
  }>(),
  {
    title: "",
    length: 0,
    emptyText: "暂无数据",
    loading: false
  }
);
</script>

<template>
  <div class="display-f-box">
    <div class="display-f-head hk-flex hk-items-center hk-jbetween">
      <div class="display-f-head-l">{{ title }}</div>
      <div class="display-f-head-r">
        <slot name="static"></slot>
      </div>
    </div>
    <div class="display-f-content">
      <slot></slot>
      <div class="data-empty-fbox" v-if="length === 0">
        <hk-empty :tips="emptyText" />
      </div>
      <div class="data-loading-fbox" v-if="loading">
        <PageDataLoading />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.display-f-box {
  border-radius: 8px;
  background-color: #fff;
  // padding-bottom: 4px;
  .display-f-head {
    padding: 14px 14px 4px;
  }
  .display-f-head-l {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    color: #0d0d0d;
  }
  .display-f-content{
    position: relative;
  }
  .display-f-head-r {
    font-size: 11px;
    line-height: 1;
    color: #999999;
  }
  .data-loading-fbox{
    width: 100%;
    height: 100%;
    position: absolute;
    left: 0;
    top: 0;
    z-index: 2;
    .page-data-loading-box{
      position: relative!important;
      width: 100%;
      height: 100%!important;
    }
  }
}
</style>
