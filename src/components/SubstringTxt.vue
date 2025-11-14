<script setup lang="ts" name="SubstringTxt">
  import { stringSubstring } from '@/utils'
  const props = withDefaults(defineProps<{
    txtVal: string
    txtCls?: string[]
    subNum?: number
  }>(), {
    txtVal: '',
    subNum: 0,
    txtCls: () => ([])
  })
</script>
<template>
  <span :class="txtCls" class="text-color-value">{{ stringSubstring(txtVal, subNum) }}</span>
</template>

<style lang="scss">
  .text-color-value{
    color: #595959;
  }
</style>