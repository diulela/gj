<script lang="ts" setup>
import { defineAsyncComponent } from "vue";
import RouterLoadingMiddle from "@/components/RouterLoadingMiddle.vue";

const UserCenterComp = defineAsyncComponent({
  loader: () =>
    import(
      /* webpackChunkName: "userCenter" */ "@/views/userCenter/indexComp.vue"
    ),
  loadingComponent: RouterLoadingMiddle,
  delay: 0,
});
defineOptions({
  name: "UserCenter",
});
</script>

<template>
  <UserCenterComp />
</template>
