<script lang="ts" setup name="StatisticMid">
import { onMounted, onUnmounted } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
</script>

<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="true"
    loadType="routeLoading"
  >
    <template #header>
      <HeaderTit :haveLiftEle="false" :center-title="true" title="报表" />
    </template>
  </MainContainer>
</template>

<style lang="scss">
.page-loading-box {
  &.page-loading-mid {
    z-index: 1;
  }
}
</style>
