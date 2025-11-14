<script setup lang="ts">
import { Badge, TextEllipsis } from "vant";
import { ref, onMounted } from "vue";
import { usePromise } from "@/hooks/usePromise";
import { usePageRoute } from "@/hooks/usePageRoute";
import { noticeInfoApi } from "@/api/home";

const { isStaff } = usePromise();
const { pushName } = usePageRoute();

const isRead = ref<boolean>(true);

const content = ref<string>("暂无公告");

const isEmpty = ref<boolean>(true);

const getNoticeInfo = async (abortController?: AbortController) => {
  const res = await noticeInfoApi({}, abortController);
  if (res.code === 0) {
    content.value = res.data.content || "暂无公告";
    isRead.value = res.data.isRead || !res.data.content;
    isEmpty.value = !res.data.isHaveAnnouncement;
  }
};

const handleClick = () => {
  // if (isEmpty.value && isStaff.value) {
  //   return;
  // }
  pushName("Notice");
};

onMounted(() => {
  getNoticeInfo();
});

defineExpose({
  refresh: getNoticeInfo,
});
</script>

<template>
  <div class="home-notice" @click="handleClick">
    <div class="notice-content">
      <img
        class="notice-icon"
        src="@/assets/images/notice-icon.png"
        alt="公告"
      />
      <Badge :dot="!isRead" :offset="[3, 4]">
        <TextEllipsis :lines="1" :content="content" class="notice-text">
        </TextEllipsis>
      </Badge>
      <!-- <div v-if="!isRead" class="notice-dot" /> -->
    </div>
    <div class="notice-right-box">
      <!--  <span v-if="isStaff && !isEmpty" class="notice-btn"> 查看 </span>-->
      <span class="notice-btn"> 编辑 </span>
    </div>
  </div>
</template>

<style lang="scss">
.home-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  padding: 0 13px 0 14px;
  border-radius: 8px;
  background: #ffffff;
  .notice-content {
    display: flex;
    align-items: center;
    flex: 1;
    .notice-text {
      font-size: 14px;
      max-width: 245px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .notice-dot {
      margin-left: 4px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #f54231;
      border: 1px solid #ffffff;
    }
  }
  .notice-right-box {
    flex-shrink: 0;
  }
  .notice-icon {
    width: 24px;
    height: 24px;
    margin-right: 8px;
  }
  .notice-btn {
    font-size: 11px;
    color: var(--minor-text-color);
  }
}
</style>
