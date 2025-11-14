<script setup lang="ts" name="AddMember">
import { useI18n } from "@/hooks/useI18n";
import { Button } from "vant";
import { useCopy } from "@/hooks/useCopy";

const { t } = useI18n();
const props = withDefaults(
  defineProps<{
    inviteLink?: string;
    inviteDesc?: string;
    tips?: string;
    typ?: number; // 1 好友 2 家人 3 管家 4 职员
    homeTxt?: string;
    jobTxt?: string;
  }>(),
  {
    inviteLink: "",
    // tips: t('base.selectHomeTxt')
    tips: "请先选择家~",
    inviteDesc: "",
    homeTxt: "",
    jobTxt: "",
    typ: 0,
  }
);
const judMiniApp = () => {
  if ((window as any).chat) {
    return true;
  } else {
    return false;
  }
};
// const curPageLink = window.location.origin
const curPageLink = "";
const { onCopy } = useCopy();
const copyLink = () => {
  // const txt = props.typ===1?'邀请您使用【管家系统】':t('base.inviteTxt', { role: props.typ===2?'子账户':props.typ===3?'管理员':'成员' })
  let txt = "";
  if (props.typ === 1) {
    txt =
      "邀请您使用【管家系统】" +
      props.inviteLink +
      `【邀请码】：${getShareCode(props.inviteLink)}`;
  } else {
    txt = `${props.inviteLink} 家庭管理系统邀请您成为「${props.homeTxt}」的「${props.typ === 2 ? "子账户" : props.typ === 3 ? "管理员" : props.jobTxt}」【邀请码】：${getShareCode(props.inviteLink)}`;
  }
  onCopy({
    txt,
    tip: t("base.copyLinkTipTxt"),
  });
  console.log('-----judMiniApp()-----', judMiniApp())
  console.log('-----(window as any).chat-----', (window as any).chat)
  console.log('-----props.inviteLink-----', props.inviteLink)
  if (judMiniApp()) {
    // (window as any).mini_app_web_msg.postMessage(
    //   JSON.stringify({
    //     methodName: "onSharedLink",
    //     methodParam: {
    //       title: txt,
    //       url: props.inviteLink,
    //     },
    //   })
    // );
    (window as any).chat.sharedLink({
      url: props.inviteLink,
      bannerPic: 'https://aisearch.cdn.bcebos.com/homepage/dashboard/ai_picture_create/28.png',
      description: txt  //小程序封面图
    })
  }
};
const getShareCode = (str: string) => {
  const url = new URL(str);
  const params = new URLSearchParams(url.search);
  const shareCode = params.get("shareCode");
  return shareCode;
};
</script>
<template>
  <div
    class="add-member-container hk-flex hk-flex-col hk-flex-jbetween"
    :class="
      typ === 2 || typ === 3
        ? 'one-screen-mt'
        : typ === 4
          ? 'two-screen-mt'
          : 'no-screen-mt'
    "
  >
    <slot></slot>
    <div class="add-member-t">
      <div class="add-member-empty" v-if="!inviteLink">
        <template v-if="!inviteDesc">
          <img
            class="ame-icon"
            src="@/assets/images/add-member-empty.png"
            alt=""
            loading="lazy"
          />
          <div class="ame-label">{{ tips }}</div>
        </template>
        <template v-else>
          <div class="ame-link-content ame-desc-content">{{ inviteDesc }}</div>
        </template>
      </div>
      <div class="ame-link-content" v-else>
        <!-- <div v-if="typ===1">邀请您使用【管家系统】</div>
        <div v-else>{{ t('base.inviteTxt', { role: typ===2?'子账户':typ===3?'管理员':'成员' }) }}</div>
        <div>{{ curPageLink + inviteLink }}</div> -->
        <div v-if="typ === 1">邀请您使用【管家系统】</div>
        <div>{{ curPageLink + inviteLink }}</div>
        <div v-if="typ !== 1">
          家庭管理系统邀请您成为「{{ homeTxt }}」的「{{
            typ === 2 ? "子账户" : typ === 3 ? "管理员" : jobTxt
          }}」
        </div>
        <div>【邀请码】：{{ getShareCode(inviteLink) }}</div>
      </div>
    </div>
    <div class="add-member-b">
      <Button
        class="adm-copy-btn hk-flex"
        type="primary"
        :disabled="!!!inviteLink"
        @click="copyLink"
      >
        <SvgIcon iconClass="copy-link-icon" size="20" color="#fff" />
        <span class="copy-link-txt">{{ t("base.copuLinkTxt") }}</span>
      </Button>
      <!-- <div class="adm-copy-desc">{{ t('base.addMemberDesc', {type: typ===1?'好友':typ===2?'子账户':typ===3?'管理员':'成员'}) }}</div> -->
    </div>
  </div>
</template>
<style lang="scss">
.add-member-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 0 0 57px;
  .add-member-empty {
    margin-top: 0;
    margin-bottom: 37px;
  }
  .ame-link-content {
    margin-top: 49px;
  }
  .add-member-b {
    margin-top: 0;
  }
  // &.no-screen-mt{
  //   .add-member-empty{
  //     margin-top: 70px;
  //   }
  //   .ame-link-content{
  //     margin-top: 114px;
  //   }
  //   .add-member-b{
  //     margin-top: 125px;
  //   }
  // }
  // &.one-screen-mt{
  //   .add-member-empty{
  //     margin-top: 62px;
  //   }
  //   .ame-link-content{
  //     margin-top: 102px;
  //   }
  //   .add-member-b{
  //     margin-top: 68px;
  //   }
  // }
  // &.two-screen-mt{
  //   .add-member-empty{
  //     margin-top: 16px;
  //   }
  //   .ame-link-content{
  //     margin-top: 60px;
  //   }
  //   .add-member-b{
  //     margin-top: 68px;
  //   }
  // }
  .add-member-empty,
  .ame-link-content {
    // min-height: 133px;
    min-height: 100px;
  }
  .add-member-empty {
    .ame-icon {
      width: 120px;
      height: 120px;
      display: block;
      margin: 0 auto;
    }
    .ame-label {
      width: 100%;
      text-align: center;
      font-size: 13px;
      color: #0d0d0d;
      font-weight: 500;
    }
  }
  .ame-link-content {
    font-size: 13px;
    line-height: 22px;
    color: #0d0d0d;
    padding: 0 22px;
    &.ame-desc-content {
      text-align: center;
      padding: 0 90px;
    }
    div {
      word-break: break-all;
      text-align: center;
    }
  }
  .add-member-b {
    // margin-top: 125px;
    text-align: center;
    .adm-copy-btn {
      width: 168px;
      height: 36px;
      margin-top: 10px;
      .van-button__text {
        display: flex;
        display: -webkit-flex;
        align-items: center;
      }
      .copy-link-txt {
        margin-left: 5px;
      }
    }
    .adm-copy-desc {
      margin-top: 16px;
      font-size: 13px;
      color: #595959;
      line-height: 1.1;
    }
  }
}
</style>
