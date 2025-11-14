<script lang="ts" setup>
import { ref } from "vue";
import { Popup, Button } from "vant";
import { baseUrl } from "@/api/config";
import { getShare } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { useCopy } from "@/hooks/useCopy";
const { onCopy } = useCopy();

const props = withDefaults(
  defineProps<{
    /** 身份类型 1、股东(加入集团成为股东) 2、创始人股东（不加入集团，让自己拥有创建权限） 4 成员（加入集团成为成员 */
    type?: 1 | 2 | 4;
    title?: string;
  }>(),
  {
    type: 1,
    title: "分享系统",
  }
);
const { hkMessage } = useHkToast();
const show = ref(false);
const close = () => {
  show.value = false;
  inviteCode.value = "";
  inviteUrl.value = "";
};
const inviteCode = ref("");
const inviteUrl = ref("");
const taggleVisible = (val: boolean) => {
  show.value = val;
  if (val) {
    getShare({
      identifyType: props.type,
    }).then((res) => {
      if (res.code === 0) {
        inviteUrl.value = res.data.shareCode;
        const url = new URL(res.data.shareCode);
        inviteCode.value = url.searchParams.get("shareCode") || "";
      } else {
        hkMessage(res.msg);
      }
    });
  }
};

const judMiniApp = () => {
  if ((window as any).chat) {
    return true;
  } else {
    return false;
  }
};

const copyLink = () => {
  const txt = `${inviteUrl.value} \n邀请您使用组织管理系统 \n【邀请码：${inviteCode.value}】`
  onCopy({
    txt,
    tip: "复制成功",
  });
  console.log('-----judMiniApp()-----', judMiniApp())
  console.log('-----(window as any).chat-----', (window as any).chat)
  console.log('-----props.inviteLink-----', inviteUrl.value)
  if (judMiniApp()) {
    // (window as any).mini_app_web_msg.postMessage(
    //   JSON.stringify({
    //     methodName: "onSharedLink",
    //     methodParam: {
    //       title: txt,
    //       url: inviteUrl.value
    //     },
    //   })
    // );
    (window as any).chat.sharedLink({
      url: inviteUrl.value,
      bannerPic: 'https://aisearch.cdn.bcebos.com/homepage/dashboard/ai_picture_create/28.png',
      description: txt  //小程序封面图
    })
  }
};

defineExpose({
  taggleVisible,
});
</script>

<template>
  <Popup v-model:show="show" position="bottom" @close="close">
    <div class="title">
      <div class="title-text">{{ title }}</div>

      <img src="@/assets/images/close-b.png" alt="close" @click="close" />
    </div>
    <div class="content">
      <img src="@/assets/images/default-home-avatar.png" />
      <div class="content-text">
        <p>{{ inviteUrl }}</p>
        <p>邀请您使用组织管理系统</p>
        <p>【邀请码：{{ inviteCode }}】</p>
      </div>
    </div>
    <div class="footer">
      <Button class="copy-btn" type="primary" @click="copyLink"> 复制 </Button>
    </div>
  </Popup>
</template>

<style lang="scss" scoped>
.title {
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
.content {
  margin: 40px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  > img {
    width: 40px;
    height: 40px;
    margin-bottom: 17px;
    border-radius: 6px;
  }
  .content-text {
    padding: 0 20px;
    font-size: 14px;
    word-break: break-all;
    white-space: pre-wrap;
    text-align: center;
  }
}
.footer {
  height: 82px;
  padding-bottom: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  .copy-btn {
    width: 132px;
    height: 36px;
    font-size: 14px;
  }
}
</style>
