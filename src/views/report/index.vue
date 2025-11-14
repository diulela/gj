<script lang="ts" setup>
  import { defineAsyncComponent } from 'vue';
  import RouterLoadingMiddle from '@/components/RouterLoadingMiddle.vue'

  const ReportComp = defineAsyncComponent({
    loader: () => import(/* webpackChunkName: "report" */ '@/views/report/indexComp.vue'),
    loadingComponent: RouterLoadingMiddle,
    delay: 200
  })
  defineOptions({
    name: "Report",
  });
</script>

<template>
  <ReportComp />
</template>
