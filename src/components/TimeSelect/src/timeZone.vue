<script lang="ts" setup>
import { ref, onMounted, watch, watchEffect } from "vue";
import TimeZone, {
  type Value as TimeZoneValue,
} from "@/components/Popup/src/TimeZone.vue";
import { getDynamicTimezoneList } from "@/utils/localTimeZone";
import {
  getCurrentTimezone,
  getCurrentTimezoneOffset,
} from "@/utils/localTimeZone";

const props = withDefaults(
  defineProps<{
    defaultTimeZone?: string;
  }>(),
  {
    defaultTimeZone: undefined,
  }
);

const options = ref<TimeZoneValue[]>([]);

const emit = defineEmits<{
  (e: "change", val: TimeZoneValue): void;
}>();

const reference = ref<InstanceType<typeof TimeZone>>();
const value = ref({
  text: "",
  value: props.defaultTimeZone || getCurrentTimezone(),
});

const handleChange = (val: any) => {
  value.value = val;
  emit("change", val);
};

const handleClick = () => {
  reference.value?.taggleVisible(true);
};

const changeValue = (val: string) => {
  if (val && val !== value.value.value) {
    value.value = {
      text: "",
      value: val,
    };
  }
};
watchEffect(() => {
  if (options.value.length && value.value.value && !value.value.text) {
    let option = options.value.find((item) => item.value === value.value.value);
    if (!option) {
      let curOffset = getCurrentTimezoneOffset();
      option = options.value.find((item) => item.value === curOffset);
    }
    if (option) {
      value.value.text = option?.text || "";
      value.value.value = option?.value as string;
    }
  }
});

onMounted(() => {
  // 异步获取数据
  const _list = getDynamicTimezoneList();
  options.value = _list;
});

defineExpose({
  changeValue,
});
</script>

<template>
  <TimeZone
    ref="reference"
    :value="value"
    :options="options"
    @change="handleChange"
  >
    <template #popupBtn>
      <div class="time-zone-select-btn" @click="handleClick">
        <span>{{ value.text }}</span>
        <img src="/src/assets/images/right-arrow-icon-new.png" />
      </div>
    </template>
  </TimeZone>
</template>

<style lang="scss">
.time-zone-select-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 48px;
  font-size: 16px;
  line-height: 1;
  background-color: #fff;
  > img {
    width: 16px;
    height: 16px;
  }
}
</style>
