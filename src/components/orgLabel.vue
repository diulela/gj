<script lang="ts" setup name="OrgLabel">

  const props = withDefaults(defineProps<{
    type: number
  }>(), {})

  const orgTypeNameMap = {
    1: "集团",
    2: "股份公司",
    3: "个人公司",
  };
</script>

<template>
  <div class="org-label-tag">
    {{ orgTypeNameMap[type as keyof typeof orgTypeNameMap] }}
  </div>
</template>

<style lang="scss">
  .org-label-tag{
    height: 14px;
    border-radius: 99px;
    background-color: #fff6ee;
    font-size: 10px;
    line-height: 14px;
    padding: 0 6px;
    color: #fc913a;
  }
</style>