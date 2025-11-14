<script lang="ts" setup>
import { defineAsyncComponent } from "vue";
import RouterLoadingMiddle from "@/components/RouterLoadingMiddle.vue";

const StaffHomeComp = defineAsyncComponent({
  loader: () =>
    import(/* webpackChunkName: "report" */ "@/views/home/staffHomeComp.vue"),
  loadingComponent: RouterLoadingMiddle,
  delay: 0,
});
defineOptions({
  name: "StaffHome",
});
</script>

<template>
  <StaffHomeComp />
</template>
