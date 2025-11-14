<script setup lang="ts" name="FormItemPop">
import { ref, watchEffect } from "vue";
import { Popover, Icon } from "vant";

const props = withDefaults(
  defineProps<{
    label?: string;
    errorData?: string[];
    popVisible: boolean;
  }>(),
  {
    label: "",
    popVisible: false,
    errorData: () => [],
  }
);

const show = ref(false);
watchEffect(() => {
  show.value = props.popVisible;
});
</script>
<template>
  <div class="form-item-pop">
    <div class="fitem-label">{{ label }}</div>
    <Popover
      v-model:show="show"
      class="fitem-error-pop"
      theme="dark"
      trigger="manual"
      :close-on-click-action="false"
      :close-on-click-outside="false"
      :close-on-click-overlay="false"
    >
      <div class="fitem-error-box">
        <div
          class="fitem-error-item hk-flex hk-items-center"
          v-for="(item, index) in errorData"
          :key="index"
        >
          <Icon name="warning" size="15" color="#fff" />
          {{ item }}
        </div>
      </div>
      <template #reference>
        <div class="fitem-input">
          <slot />
        </div>
      </template>
    </Popover>
  </div>
</template>
<style lang="scss">
@use "@/assets/formItem.scss";
</style>
