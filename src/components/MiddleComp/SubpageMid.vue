<script lang="ts" setup name="SubpageMid">
import HeaderTit from "@/layout/HeaderTit.vue";

const props = withDefaults(
  defineProps<{
    title: string;
  }>(),
  {
    title: "",
  }
);
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="true" loadType="routeLoading">
    <template #header>
      <HeaderTit :title="title" />
    </template>
  </MainContainer>
</template>
