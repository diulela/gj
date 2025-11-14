<script lang="ts" setup>
import { ref, computed, reactive, onMounted } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { usePageRoute } from "@/hooks/usePageRoute";
import HeaderTit from "@/layout/HeaderTit.vue";
import { usePageLoading } from "@/hooks/usePageLoading";
import { LogoutBtn } from "@/components/LogoutBtn";
import { useUserStore } from "@/stores/modules/user";
import { stringSubstring } from "@/utils";
import { usePromise } from "@/hooks/usePromise";
import InvitePopup from "./components/invitePopup.vue";
import { Picture } from "@/components/Picture";
import SafeIcon from "@/assets/images/manage-icon-acc-safe.png";
import ExportIcon from "@/assets/images/manage-icon-export.png";
import Jobcon from "@/assets/images/manage-icon-job.png";
import LogIcon from "@/assets/images/manage-icon-log.png";
import ShareIcon from "@/assets/images/manage-icon-share.png";
import ClsIcon from "@/assets/images/manage-pay-cls.png";
import ChildAccountIcon from "@/assets/images/child-account-icon.png";
import { ImAdapter } from "@/utils/im-adapter";

const VERSION = import.meta.env.VITE_VERSION;

const abortControllerRef = ref<AbortController>();
const { t } = useI18n();
const { pushName, route } = usePageRoute();
const isQlApp = ref<boolean>(false);
const { isStaff, auth } = usePromise();
const userStore = useUserStore();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: () => {
    abortControllerRef.value = new AbortController();
    userStore.setUserIdent(abortControllerRef.value);
  },
  deactivatedAction: () => {
    abortControllerRef.value?.abort();
  },
});
const invitePopup = ref<any>(null);
const avatar = computed(() => {
  return userStore.userInfo.avatar;
});

const homeName = computed(() => {
  return userStore.userInfo.homeName;
});

const homeId = computed(() => {
  return userStore.userInfo.homeId;
});

const cardList = computed(() =>
  [
    {
      title: "职务管理",
      icon: Jobcon,
      desc: "添加删除各种工作职务",
      routeName: "PosManage",
      permissionls: [1, 2, 3],
    },
    {
      title: "消费分类",
      icon: ClsIcon,
      desc: "添加删除各种消费分类",
      routeName: "CostManage",
      permissionls: [1, 2, 3],
    },
    {
      title: "账号安全",
      icon: SafeIcon,
      desc: "管理账户安全相关",
      routeName: "AccountCenter",
      permissionls: "all",
    },
    // {
    //   title: "子账号",
    //   icon: ChildAccountIcon,
    //   desc: "添加删除子账号",
    //   routeName: "ChildAccount",
    //   permissionls: [1],
    // },
    {
      title: "操作日志",
      icon: LogIcon,
      desc: "查看人员操作记录",
      routeName: "Logs",
      permissionls: [1],
    },
    // {
    //   title: "系统分享",
    //   icon: ShareIcon,
    //   desc: "分享系统给您好友",
    //   routeName: "Share",
    //   permissionls: [1],
    // },
  ].filter((item) => {
    if (item.permissionls) {
      if (Array.isArray(item.permissionls)) {
        return item.permissionls.includes(auth.value);
      }
    }
    return true;
  })
);

const handleClick = (item: any) => {
  if (item.routeName === "Share") {
    invitePopup.value.taggleVisible(true);
    return;
  }

  pushName(item.routeName);
};

const handleClickHome = () => {
  if (isStaff.value) {
    return;
  }
  pushName("HomeEditDetails", { id: homeId.value });
};

const duties = computed(() => {
  switch (auth.value) {
    case 1:
      return "业主";
    case 2:
      return "子账号";
    case 3:
      return "管理员";
    default:
      return userStore.userInfo.duties || "暂无职务";
  }
});

onMounted(() => {
  endPageLoading();
  userStore.setUserIdent();
  isQlApp.value = ImAdapter.inApp();
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading" showContentBg>
    <template #header>
      <HeaderTit
        :haveLiftEle="false"
        :center-title="true"
        :title="t('base.footer.setup')"
      >
      </HeaderTit>
    </template>
    <template #default>
      <div class="user-center-main">
        <div class="user-center-main-box">
          <div
            class="user-center-main-box-left"
            @click="
              pushName('UserInfo', {
                id: userStore.userInfo.identifyId,
                homeId: userStore.userInfo.homeId,
              })
            "
          >
            <div class="user-center-main-box-left-avatar">
              <Picture
                :base-url="avatar"
                defaultImg="user"
                useThumbnail="small"
                org="avatar"
              />
            </div>
            <div class="user-center-main-box-left-name">
              <div class="user-center-main-box-left-name-edit">
                {{ stringSubstring(userStore.userInfo.nickname, 8) }}
                <img src="@/assets/images/user-center-edit.png" alt="" />
              </div>
              <div class="user-center-main-box-left-name-duties">
                {{ duties }}
              </div>
            </div>
          </div>
          <div class="user-center-main-box-right" @click="handleClickHome">
            <div>当前组织</div>
            <div>
              <p class="hk-one-line">{{ homeName }}</p>
              <img v-if="!isStaff" src="@/assets/images/home-setting.png" />
            </div>
          </div>
        </div>
        <div class="user-center-main-box-list">
          <template v-for="item in cardList" :key="item.title">
            <div
              class="user-center-main-box-list-item"
              @click="handleClick(item)"
            >
              <div class="user-center-main-box-list-item-title">
                <img :src="item.icon" alt="" />
                <span>{{ item.title }}</span>
              </div>
              <div class="user-center-main-box-list-item-desc">
                {{ item.desc }}
              </div>
            </div>
          </template>
        </div>

        <div v-if="!isQlApp" class="user-center-main-box-list-item-logout">
          <LogoutBtn>
            <div class="user-center-main-box-list-item-logout-btn">
              退出登录
            </div>
          </LogoutBtn>
        </div>
      </div>
      <div class="user-center-main-version">版本号：v{{ VERSION }}</div>
      <InvitePopup ref="invitePopup" />
    </template>
  </MainContainer>
</template>
<style lang="scss" scoped>
.user-center-header-title {
  font-size: 14px;
  padding-right: 24px;
  font-weight: 500;
}
.user-center-main {
  position: relative;
  padding: 16px 8px;
  // min-height: calc(100vh - 130px);
  display: flex;
  flex-direction: column;
}
.user-center-main-box {
  position: relative;
  padding-left: 24px;
  padding-right: 12px;
  height: 76px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-image: url("@/assets/images/setup-center-bg.jpg");
  background-size: 100% 100%;
}
.user-center-main-box-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.user-center-main-box-left-avatar {
  width: 32px;
  height: 32px;
  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }
}
.user-center-main-box-left-name {
  line-height: 1;
}
.user-center-main-box-left-name-edit {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
  img {
    width: 16px;
    height: 16px;
  }
}
.user-center-main-box-left-name-duties {
  padding-top: 6px;
  font-size: 12px;
  color: #8c8c8c;
}
.user-center-main-box-right div {
  line-height: 1;
  &:first-child {
    font-size: 12px;
    color: #8c8c8c;
    margin-bottom: 6px;
  }
  &:last-child {
    font-size: 14px;
    font-weight: 500;
    width: 106px;
    display: flex;
    align-items: center;
    > img {
      margin-left: 4px;
      width: 16px;
      height: 16px;
    }
  }
}
.user-center-main-box-list {
  padding-top: 8px;
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
}
.user-center-main-box-list-item {
  width: calc((100% - 9px) / 2);
  border-radius: 6px;
  background: #ffffff;
  padding: 16px 14px;
}
.user-center-main-box-list-item-title {
  display: flex;
  align-items: center;
  gap: 4px;
  img {
    width: 16px;
    height: 16px;
  }
  span {
    font-size: 13px;
    font-weight: 500;
  }
}
.user-center-main-box-list-item-desc {
  padding-top: 6px;
  font-size: 10px;
  line-height: 1;
  color: #999999;
}
@media (min-width: 750px) {
  .user-center-main-box-list-item-logout {
    left: 50% !important;
    transform: translateX(-50%);
    max-width: $main-max-w;
  }
}
.user-center-main-version {
  position: fixed;
  bottom: 105px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 10px;
  color: #9e9e9e;
}
.user-center-main-box-list-item-logout {
  position: fixed;
  bottom: 136px;
  left: 0;
  right: 0;
  padding: 11px 8px;
  div {
    width: 100%;
  }
  .user-center-main-box-list-item-logout-btn {
    :global(.logout-btn-dev) {
      width: 100%;
    }
    padding: 16px 14px;
    border-radius: 6px;
    font-size: 14px;
    line-height: 1;
    color: #f68181;
    text-align: center;
    background: #ffffff;
  }
}
</style>
