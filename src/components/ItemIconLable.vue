<script lang="ts" setup name="ItemIconLabel">
const props = withDefaults(
  defineProps<{
    label?: string;
    iconName?: string;
    labelFixed?: "start" | undefined;
  }>(),
  {
    label: "",
    iconName: "",
    labelFixed: undefined,
  }
);
</script>

<template>
  <div
    class="icon-bi-label hk-flex hk-items-center"
    :class="{
      'hk-items-self-start': labelFixed === 'start',
    }"
  >
    <SvgIcon
      v-if="iconName"
      class="bi-label-icon"
      :iconClass="iconName"
      color="#979797"
    />
    <span class="bi-label-txt">{{ label }}</span>
  </div>
</template>

<style lang="scss">
.icon-bi-label {
  .bi-label-icon {
    width: 16px !important;
    height: 16px !important;
    margin-right: 8px;
  }
  .bi-label-txt {
    font-size: 12px;
    line-height: 1;
    color: #979797;
    white-space: nowrap;
  }
}
</style>
