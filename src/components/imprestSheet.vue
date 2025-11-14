<script setup lang="ts" name="imprest-sheet">
import { ref, computed } from "vue";
import { ActionSheet } from "vant";
import { usePromise } from "@/hooks/usePromise";

const emits = defineEmits(["onChange"]);
const actionShow = ref<boolean>(false);
const { auth } = usePromise();
const actionsOption = computed(() => {
  return [
    {
      name: auth.value === 3 ? "划拨备用金" : "发放备用金",
      value: 5,
    },
    {
      name: auth.value === 3 ? "收回备用金" : "收回备用金",
      value: 7,
    },
  ];
});

const onCancel = () => {
  actionShow.value = false;
};
const taggleSheetVisible = (val: boolean) => {
  actionShow.value = val;
};
const confirmSelect = (action: any) => {
  emits("onChange", action);
};
defineExpose({
  taggleSheetVisible,
});
</script>
<template>
  <ActionSheet
    class="hk-action-sheet"
    v-model:show="actionShow"
    :actions="actionsOption"
    cancel-text="取消"
    close-on-click-action
    @cancel="onCancel"
    @select="confirmSelect"
  />
</template>
