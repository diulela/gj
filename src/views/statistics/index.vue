<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted } from "vue";
import RouterLoadingMiddle from "@/components/RouterLoadingMiddle.vue";

const StatisticsComp = defineAsyncComponent({
  loader: () =>
    import(
      /* webpackChunkName: "statistics" */ "@/views/statistics/indexComp.vue"
    ),
  loadingComponent: RouterLoadingMiddle,
  delay: 0,
});

defineOptions({
  name: "Statistic",
});
</script>

<template>
  <StatisticsComp />
</template>
