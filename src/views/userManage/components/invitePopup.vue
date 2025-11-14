<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { Popup, Button } from "vant";
import { baseImgUrl } from "@/api/config";
import { addDuties } from "@/api/set";
import { getShare, getSharePosition } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { useCopy } from "@/hooks/useCopy";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";
import { useGlobalData } from "@/hooks/useGlobalData";
import { UserIdentity } from "@/enum/configEnum";

import AddInputPopup from "@/components/Popup/src/AddInputPopup.vue";

const { isHk } = usePromise();
const userStore = useUserStore();
const { onCopy } = useCopy();
const { setJobType, getHomeId } = useGlobalData();

const userInfo = computed(() => {
  return userStore.userInfo;
});

const props = withDefaults(
  defineProps<{
    title?: string;
  }>(),
  {
    title: "邀请新成员",
  }
);
const { hkMessage } = useHkToast();
const show = ref(false);
const showIdentity = ref(false);
const addInputPopup = ref<InstanceType<typeof AddInputPopup>>();
const identity = ref<{
  name?: string;
  type?: number;
  id?: number;
  identifyType: UserIdentity;
}>({
  identifyType: UserIdentity.STAFF,
});

const avatar = computed(() => {
  return userStore.userInfo.homeAvatar;
});

const selectIdentity = ref<{
  name: string;
  type: number;
  num: number;
  identifyType: UserIdentity;
}>({
  name: "",
  type: 4,
  num: 0,
  identifyType: UserIdentity.STAFF,
});

const totalNum = computed(() => {
  return identityList.value.reduce((total, item) => {
    return total + item.num;
  }, 0);
});

const identityList = ref<
  { text: string; value: number; num: number; identifyType: UserIdentity }[]
>([]);

const close = () => {
  show.value = false;
  identity.value = { name: "", type: 0, identifyType: UserIdentity.STAFF };
  inviteCode.value = "";
  inviteUrl.value = "";
};
const inviteCode = ref("");
const inviteUrl = ref("");
const taggleVisible = (val: boolean) => {
  show.value = val;
  if (val) {
    getJobLs();
  }
};

const getShareCode = () => {
  const homeIds: any = getHomeId();
  getShare({
    dutiesId: identity.value.type as any,
    homeIds: [+homeIds],
    identifyType: identity.value.identifyType,
  }).then((res) => {
    if (res.code === 0) {
      inviteUrl.value = res.data.shareCode;
      const url = new URL(res.data.shareCode);
      inviteCode.value = url.searchParams.get("shareCode") || "";
    } else {
      hkMessage(res.msg);
      selectIdentity.value = {
        name: "",
        type: 0,
        num: 0,
        identifyType: UserIdentity.STAFF,
      };
      identity.value = { name: "", type: 0, identifyType: UserIdentity.STAFF };
    }
  });
};

const getJobLs = async () => {
  const res = await getSharePosition();
  if (res.code === 0) {
    // console.log("getJobLs ", res);
    let arr =
      res.data.list
        ?.map((item) => {
          return {
            text: item.title,
            value: item.id,
            num: item.num,
            identifyType: item.identifyType,
          };
        })
        .filter(
          (item) => !(item.identifyType == UserIdentity.MANAGER && item.num > 0)
        ) || [];

    identityList.value = arr;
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
  const txt = `${inviteUrl.value} \n组织管理系统邀请您成为[${userInfo.value.homeName}]的[${identity.value.name}] \n【邀请码：${inviteCode.value}】`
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

const closeIdentity = () => {
  showIdentity.value = false;
  selectIdentity.value = {
    name: "",
    type: 0,
    num: 0,
    identifyType: UserIdentity.STAFF,
  };
};

const showIdentityPopup = () => {
  showIdentity.value = true;
  const item = identityList.value.find(
    (item) => item.value === identity.value.type
  );
  selectIdentity.value = {
    name: identity.value.name || "",
    type: identity.value.type || 0,
    num: item?.num || 0,
    identifyType: item?.identifyType || UserIdentity.STAFF,
  };
};

const handleSelectIdentity = (item: {
  text: string;
  value: number;
  num: number;
  identifyType: number;
}) => {
  selectIdentity.value.name = item.text;
  selectIdentity.value.type = item.value;
  selectIdentity.value.num = item.num;
  selectIdentity.value.identifyType = item.identifyType;
};

const handleConfirm = () => {
  showIdentity.value = false;
  identity.value.type = selectIdentity.value.type;
  identity.value.name = selectIdentity.value.name;
  identity.value.identifyType = selectIdentity.value.identifyType;
  getShareCode();
};

const handleAddJob = () => {
  addInputPopup.value?.toggleVisible(true);
};

const handleAddJobSubmit = (job: string) => {
  addDuties({
    title: job,
    icon: "/static/upload/icons/a110.png",
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("添加成功");
      setJobType();
      getJobLs();
    } else {
      hkMessage(res.msg);
    }
  });
  addInputPopup.value?.toggleVisible(false);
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
            <template v-if="isHk">
              <span>邀请加入</span>
            </template>
            <template v-else>
              <span>我创建的</span>
            </template>
          </p>
        </div>
      </div>
      <div class="content-select-box">
        <p class="content-select-box-title">为成员指定职务</p>
        <div class="content-select-box-item" @click="showIdentityPopup">
          <div class="content-select-box-item-left">选择职务</div>
          <div class="content-select-box-item-right">
            <span>{{ identity.name }}</span>
            <img
              class="input-right-arrow"
              src="@/assets/images/right-arrow-icon.png"
            />
          </div>
        </div>
      </div>
      <div class="add-member-content-text">
        <template v-if="inviteUrl">
          <p>{{ inviteUrl }}</p>
          <p>
            组织管理系统邀请您成为[{{ userInfo.homeName }}]的[{{
              identity.name
            }}]
          </p>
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

  <Popup
    class="add-member-pop-box"
    v-model:show="showIdentity"
    position="bottom"
    :style="{ maxHeight: '81vh' }"
  >
    <div class="add-member-title">
      <div class="handle-add-job" @click="handleAddJob">
        <img src="@/assets/images/handle-add-icon.png" alt="right" />
        <p>新增</p>
      </div>
      <div class="title-text">选择职务</div>

      <img
        src="@/assets/images/close-b.png"
        alt="close"
        @click="closeIdentity"
      />
    </div>
    <div class="add-member-list">
      <div
        class="add-member-list-item"
        v-for="item in identityList"
        :key="item.value"
        @click="handleSelectIdentity(item)"
      >
        <p>
          {{ item.text }}
          <span class="add-member-num">(已有{{ item.num }})</span>
        </p>
        <img
          v-if="selectIdentity.type === item.value"
          class="select-item"
          src="@/assets/svg/company-select.svg"
          alt="right"
        />
      </div>
    </div>
    <div class="add-member-footer footer-identity">
      <Button
        class="copy-btn"
        type="primary"
        @click="handleConfirm"
        :disabled="!selectIdentity.type"
      >
        确定
      </Button>
    </div>
  </Popup>

  <AddInputPopup
    ref="addInputPopup"
    title="新增职务"
    placeholder="请输入"
    emptyMsg="请输入职务"
    :maxLength="10"
    @submit="handleAddJobSubmit"
  />
</template>

<style lang="scss" scoped>
.add-member-title {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 54px;
  font-size: 14px;
  font-weight: 500;
  position: relative;

  .handle-add-job {
    position: absolute;
    left: 20px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    gap: 4px;
    justify-content: center;
    align-items: center;
    font-size: 14px;
    color: #fcb056;
    > img {
      width: 18px;
      height: 18px;
    }
  }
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
  .content-select-box {
    margin: 16px 20px 20px;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid #ffd4b1;
    background-color: #fff6ee;
    .content-select-box-title {
      font-size: 12px;
      color: #595959;
      padding-bottom: 12px;
      border-bottom: 1px solid #ffd4b1;
    }
    .content-select-box-item {
      padding: 12px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .content-select-box-item-left {
      font-size: 14px;
      color: #0d0d0d;
    }
    .content-select-box-item-right {
      display: flex;
      align-items: center;
      > span {
        color: #696969;
        font-size: 14px;
      }
      .input-right-arrow {
        width: 16px;
        margin-left: 4px;
      }
    }
  }
  .add-member-content-text {
    padding: 0 20px;
    font-size: 14px;
    word-break: break-all;
    white-space: pre-wrap;
    text-align: center;
    padding-bottom: 36px;
    min-height: 125px;
  }
}
.add-member-list {
  flex: 1;
  overflow: auto;
  .add-member-list-item {
    padding: 0px 24px;
    height: 51px;
    border-bottom: 0.75px solid #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    color: #0d0d0d;
    > img {
      width: 24px;
      height: 24px;
    }
    .add-member-num {
      color: #fcb056;
    }
  }
}
.add-member-footer {
  flex-shrink: 0;
  height: 102px;
  padding-top: 16px;
  padding-bottom: 34px;
  border-top: $mian-style-border;
  display: flex;
  justify-content: center;
  .copy-btn {
    width: 132px;
    height: 36px;
    font-size: 14px;
  }
}
.footer-identity {
  border: none;
  box-shadow: 0px -1px 4px 0px rgba(0, 0, 0, 0.05);
}
</style>

<style lang="scss">
.add-member-pop-box {
  display: flex;
  flex-direction: column;
}
</style>
