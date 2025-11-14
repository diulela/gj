<script setup lang="ts" name="StatisticItem">
import { useRouter } from "vue-router";
const emits = defineEmits(["onBeforeNext"]);
const props = withDefaults(
  defineProps<{
    title: string;
    dataValue: any;
  }>(),
  {
    title: "",
    dataValue: () => ({}),
  }
);
const router = useRouter();
const gotoPage = (data: any) => {
  emits("onBeforeNext");
  let query: any = {};
  if (data.otherQuery) {
    query = data.otherQuery;
  }
  router.push({
    name: data.routeName,
    query,
  });
};
</script>
<template>
  <div class="statistic-item-box">
    <div
      class="hdetails-card-header hdetails-card-p hk-flex hk-jbetween hk-items-center"
    >
      <span class="hdetails-card-tit">{{ title }}</span>
      <span class="hdetails-card-more"></span>
    </div>
    <div class="classily-content hk-flex">
      <div
        class="classily-item"
        v-for="(item, index) in dataValue.data || []"
        :key="index"
      >
        <DataInfoItem
          :doLabel="false"
          :subNum="10"
          :valData="item"
          :haveArrow="true"
          @onHandle="gotoPage"
        />
      </div>
      <div class="data-empty-fbox" v-if="dataValue.data.length === 0">
        <hk-empty />
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.statistic-item-box {
  background-color: #fff;
  margin-bottom: $mian-content-px;
  border-radius: 8px;
  .hdetails-card-p {
    padding: 16px 20px;
  }
  .hdetails-card-header {
    border-bottom: $mian-style-border;

    .hdetails-card-tit {
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
      line-height: 1.1;
    }

    .hdetails-card-more {
      font-size: 13px;
      color: #8c8c8c;
      line-height: 1.1;
    }
  }
  .classily-content {
    padding: 20px 0 4px;
    flex-wrap: wrap;
    -ms-flex-wrap: wrap;

    .classily-item {
      width: calc(100% / 2);
      margin-bottom: 16px;
      padding-left: 20px;
    }
  }
}
</style>
