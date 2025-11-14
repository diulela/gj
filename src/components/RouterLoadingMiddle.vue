<script lang="ts" setup name="RouterLoadingMiddle">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
// StaffImpDetails
const title = ref<any>("");
const createTitle = () => {
  const meta = route.meta;
  if (meta.editTitle) {
    title.value = route.query[meta.routeKey as string]
      ? meta.editTitle
      : meta.title;
  } else if (meta.titleObjet) {
    const routeVal: any = route.query[meta.routeKey as string];
    title.value = (meta.titleObj as any)[routeVal] || meta.title;
  } else {
    title.value = meta.title;
  }
};
onMounted(() => {
  createTitle();
});
</script>

<template>
  <ReportMid v-if="route.name === 'Report'" :type="route.query.type" />
  <SetupMid v-else-if="route.name === 'UserCenter'" />
  <StatisticMid v-else-if="route.name === 'Statistic'" />
  <SubpageMid :title="title" v-else />
</template>

<style lang="scss">
.page-loading-box {
  &.page-loading-mid {
    z-index: 1;
  }
}
</style>
