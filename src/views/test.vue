<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Field } from "vant";
import BaseInfoItem from "@/components/BaseInfoItem.vue";

const formData = reactive({
  carModel: '',
  desc: ''
})
const initialH = ref(window.innerHeight);
const currentH = ref(window.innerHeight);
const keyboardH = ref(0)
const inputBottom = ref(0)
const bottomGap = ref(0)
const focusText = ref<any>(null)
const scrollTop = ref(0)
const activeElement = ref<HTMLElement | null>(null)

// 滚动输入框到可视区域
const scrollIntoViewIfNeeded = (element: HTMLElement) => {
  setTimeout(() => {
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    // 如果输入框底部超出可视区域，滚动到合适位置
    if (rect.bottom > viewportHeight - 20) {
      const scrollOffset = rect.bottom - viewportHeight + 100; // 留出100px的安全距离
      window.scrollBy({
        top: scrollOffset,
        behavior: 'smooth'
      });
    }
  }, 300); // 等待键盘动画完成
}

// 监听 resize 事件（键盘弹出会触发）
const handleResize = () => {
  currentH.value = window.innerHeight;
  keyboardH.value = initialH.value - currentH.value;

  // 如果有活动元素且键盘弹出，滚动到可视区域
  if (activeElement.value && keyboardH.value > 0) {
    scrollIntoViewIfNeeded(activeElement.value);
  }
}

// 监听 focus 事件
const handleFocus = (e: any) => {
  console.log('-----focus-----', e.target)
  focusText.value = e.target.tagName

  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
    activeElement.value = e.target;

    requestAnimationFrame(() => {
      const rect = e.target.getBoundingClientRect();
      keyboardH.value = initialH.value - window.innerHeight;
      inputBottom.value = rect.bottom;
      bottomGap.value = window.innerHeight - rect.bottom;
      scrollTop.value = window.pageYOffset || document.documentElement.scrollTop;

      // 滚动到可视区域
      scrollIntoViewIfNeeded(e.target);
    });
  }
}

// 监听 blur 事件
const handleBlur = () => {
  activeElement.value = null;
}

onMounted(() => {
  document.addEventListener('focus', handleFocus, true);
  document.addEventListener('blur', handleBlur, true);
  window.addEventListener('resize', handleResize);
})

onUnmounted(() => {
  document.removeEventListener('focus', handleFocus, true);
  document.removeEventListener('blur', handleBlur, true);
  window.removeEventListener('resize', handleResize);
})
</script>
<template>
  <div style="padding-bottom: 50px;">
    <div
      style="position: sticky; top: 0; background: #f5f5f5; padding: 10px; z-index: 100; border-bottom: 1px solid #ddd;">
      <div>监听到focus：{{ focusText }}</div>
      <div style="height: 5px;"></div>
      <div>初始高度 initialH: {{ initialH }}px</div>
      <div style="height: 5px;"></div>
      <div>当前高度 currentH: {{ currentH }}px</div>
      <div style="height: 5px;"></div>
      <div>键盘高度 keyboardH: {{ keyboardH }}px</div>
      <div style="height: 5px;"></div>
      <div>输入框底部 inputBottom: {{ inputBottom }}px</div>
      <div style="height: 5px;"></div>
      <div>底部间隙 bottomGap: {{ bottomGap }}px</div>
      <div style="height: 5px;"></div>
      <div>页面滚动 scrollTop: {{ scrollTop }}px</div>
    </div>
    <div style="height: 20px;"></div>
    <BaseInfoItem label="型号">
      <Field type="textarea" :rows="1" :autosize="{ minHeight: 16 }" v-model="formData.desc" placeholder="请输入(选填)"
        input-align="left" maxlength="200" />
    </BaseInfoItem>
    <div style="height: 30vh;"></div>
    <BaseInfoItem label="型号">
      <Field type="textarea" :rows="1" :autosize="{ minHeight: 16 }" v-model="formData.desc" placeholder="请输入(选填)"
        input-align="left" maxlength="200" />
    </BaseInfoItem>
    <div style="height: 30vh;"></div>
    <BaseInfoItem label="型号">
      <Field type="textarea" :rows="1" :autosize="{ minHeight: 16 }" v-model="formData.desc" placeholder="请输入(选填)"
        input-align="left" maxlength="200" />
    </BaseInfoItem>
  </div>
</template>