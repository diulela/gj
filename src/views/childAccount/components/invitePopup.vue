<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { Popup, Button } from "vant";
import { getShare, getSharePosition } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { useCopy } from "@/hooks/useCopy";
import { useUserStore } from "@/stores/modules/user";
import { useGlobalData } from "@/hooks/useGlobalData";

const userStore = useUserStore();
const { onCopy } = useCopy();
const { getHomeId } = useGlobalData();

const userInfo = computed(() => {
  return userStore.userInfo;
});

const props = withDefaults(
  defineProps<{
    /** 身份类型 1、股东(加入集团成为股东) 2、创始人股东（不加入集团，让自己拥有创建权限） 4 成员（加入集团成为成员 */
    type?: 1 | 2 | 4;
    title?: string;
  }>(),
  {
    type: 2,
    title: "邀请子账号",
  }
);
const { hkMessage } = useHkToast();
const show = ref(false);
const showIdentity = ref(false);
const identity = ref<{ name?: string; type?: number; id?: number }>({});

const avatar = computed(() => {
  return userStore.userInfo.homeAvatar;
});

const selectIdentity = ref<{ name: string; type: number; num: number }>({
  name: "",
  type: 4,
  num: 0,
});

const totalNum = computed(() => {
  return identityList.value.reduce((total, item) => {
    return total + item.num;
  }, 0);
});

const identityList = ref<{ text: string; value: number; num: number }[]>([]);

const close = () => {
  show.value = false;
  identity.value = { name: "", type: 0 };
  inviteCode.value = "";
  inviteUrl.value = "";
};
const inviteCode = ref("");
const inviteUrl = ref("");
const taggleVisible = (val: boolean) => {
  show.value = val;
  if (val) {
    getShareCode();
  }
};

const getShareCode = () => {
  const homeIds: any = getHomeId();
  getShare({
    homeIds: [+homeIds],
    identifyType: 2,
  }).then((res) => {
    if (res.code === 0) {
      inviteUrl.value = res.data.shareCode;
      const url = new URL(res.data.shareCode);
      inviteCode.value = url.searchParams.get("shareCode") || "";
    } else {
      hkMessage(res.msg);
      selectIdentity.value = { name: "", type: 0, num: 0 };
      identity.value = { name: "", type: 0 };
    }
  });
};

const copyLink = () => {
  onCopy({
    txt: `${inviteUrl.value} \n组织管理系统邀请您成为[${userInfo.value.homeName}]的[子账号] \n【邀请码：${inviteCode.value}】`,
    tip: "复制成功",
  });
};

defineExpose({
  taggleVisible,
});
</script>

<template>
  <Popup
    class="add-member-pop-box"
    v-model:show="show"
    position="bottom"
    @close="close"
  >
    <div class="add-member-title">
      <div class="title-text">{{ title }}</div>

      <img src="@/assets/images/close-b.png" alt="close" @click="close" />
    </div>
    <div class="add-member-content">
      <div class="content-avatar">
        <Picture
          :baseUrl="avatar"
          defaultImg="home"
          useThumbnail="medium"
          org="avatar"
        />
        <div class="content-avatar-text">
          <p class="content-avatar-text-name">
            {{ userStore.userInfo.homeName }}
          </p>
          <p class="content-avatar-text-invite">
            <span>我创建的</span>
          </p>
        </div>
      </div>
      <div class="add-member-content-text">
        <template v-if="inviteUrl">
          <p>{{ inviteUrl }}</p>
          <p>组织管理系统邀请您成为[{{ userInfo.homeName }}]的[子账号]</p>
          <p>【邀请码：{{ inviteCode }}】</p>
        </template>
      </div>
    </div>
    <div class="add-member-footer">
      <Button
        class="copy-btn"
        type="primary"
        :disabled="!inviteUrl"
        @click="copyLink"
      >
        复制
      </Button>
    </div>
  </Popup>
</template>

<style lang="scss" scoped>
.add-member-title {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 54px;
  font-size: 14px;
  font-weight: 500;
  position: relative;
  > img {
    width: 24px;
    height: 24px;
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
  }
  .title-text {
    color: #0d0d0d;
  }
}
.add-member-content {
  .content-avatar {
    display: flex;
    padding: 12px 20px;
    align-items: center;
    .content-avatar-text {
      line-height: 1;
    }
    .content-avatar-text-name {
      font-size: 14px;
      margin-bottom: 8px;
      color: #0d0d0d;
    }
    .content-avatar-text-invite {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--minor-text-color);
    }
    > img {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      object-fit: cover;
      margin-right: 12px;
    }
  }
  .add-member-content-text {
    padding: 20px 20px 36px 20px;
    font-size: 14px;
    word-break: break-all;
    white-space: pre-wrap;
    text-align: center;
    min-height: 125px;
  }
}
.add-member-footer {
  height: 102px;
  padding-top: 16px;
  padding-bottom: 34px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: center;
  .copy-btn {
    width: 132px;
    height: 36px;
    font-size: 14px;
  }
}
</style>
