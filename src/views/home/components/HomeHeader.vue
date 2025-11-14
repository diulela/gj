<script lang="ts" setup>
import HomeAvatar from "@/assets/images/default-home-avatar.png";
import GroupSelect from "@/assets/images/group-select.png";
import { ref, onActivated, computed, onMounted, onDeactivated } from "vue";
import { Popup, Badge, Loading } from "vant";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { baseImgUrl } from "@/api/config";
import { useGlobalData } from "@/hooks/useGlobalData";
import { lastHomeIdApi } from "@/api/home";
import { useConfigStore } from "@/stores/modules/config";
import { ImAdapter } from "@/utils/im-adapter";
import { useHkToast } from "@/hooks/useHkToast";

const userStore = useUserStore();
const { pushName, replacePath, route } = usePageRoute();
const { hkMessage } = useHkToast();

const { setHomeId, getHomeId } = useGlobalData();
const props = withDefaults(
  defineProps<{
    topHeight?: number;
    badgeOffset?: [number, number];
    showAvatar?: boolean;
    abortController?: AbortController;
  }>(),
  {
    topHeight: 44,
    badgeOffset: () => [-20, 5],
    showAvatar: true,
  }
);

const bookHeaderEl = ref<HTMLElement>();
const homeScreenVal = ref<{
  text: string;
  value: number;
  [key: string]: any;
}>({
  text: userStore.userInfo?.homeName || "",
  value: userStore.userInfo?.homeId || 0,
});

const show = ref(false);
const headerHidden = ref(false);
const homeList = computed(() => userStore.homeSimple as any[]);
const selectLoading = ref(false);
const nextVal = ref<number>();
const isapp = ImAdapter.inApp();
const configStore = useConfigStore();
const auxBoxH = computed(() => configStore.systemHeight);

const homeAvatar = computed(() => {
  return baseImgUrl + userStore.userInfo.homeAvatar;
});

const emit = defineEmits<{
  (e: "changeHomeSelect", val: any): void;
}>();

const close = () => {
  if (selectLoading.value) {
    return;
  }
  show.value = false;
};
const selectItem = async (item: any) => {
  if (selectLoading.value) {
    return;
  }
  setHomeId(item.value);
  const curIdentifyType = userStore.userInfo.identifyType;
  userStore.putNotifyNum();
  nextVal.value = item.value;
  selectLoading.value = true;
  const res = await userStore.setUserIdent();
  selectLoading.value = false;
  if (!res) {
    setHomeId(homeScreenVal.value.value);
    hkMessage("网络异常，请稍后重试");
    return;
  }
  userStore.setHomeBackground(item.background);
  if (item.identifyType === 4 && curIdentifyType !== 4) {
    replacePath("StaffHome");
  } else if (item.identifyType !== 4 && curIdentifyType === 4) {
    replacePath("Home");
  } else {
    homeScreenVal.value = item;
    emit("changeHomeSelect", item);
  }

  lastHomeIdApi({
    homeId: userStore.userInfo.homeId,
  });
  show.value = false;
};

const newNum = computed(() => {
  return homeList.value
    .filter((i) => i.value !== homeScreenVal.value.value)
    .reduce((acc, curr) => acc + (curr.unReadNum || 0), 0);
});

const createHome = () => {
  if (selectLoading.value) {
    return;
  }
  if (userStore.userInfo.isCanCreateHome) {
    pushName("AddOrganize", {
      type: 1,
    });
  } else {
    pushName("SetInviteLink", {
      type: 1,
    });
  }
  // pushName("AddOrganize", {
  //   type: 1,
  // });
};
const joinHome = () => {
  if (selectLoading.value) {
    return;
  }
  pushName("SetInviteLink", {
    type: 2,
  });
};

// const changeHomeSelect = async (val: any) => {
//   const curId = getHomeId();
//   if (curId !== val.groupId) {
//     setHomeId(val.groupId);
//     await userStore.setUserIdent();
//     await userStore.putNotifyNum();
//     let jumpPath = "/home";
//     if (userStore.userInfo.identifyType === 4) {
//       jumpPath = "/staffIndex";
//     } else {
//       jumpPath = "/home";
//     }
//     replacePath(jumpPath);
//     if (route.path === jumpPath) {
//       emit("changeHomeSelect", val);
//     }
//     homeScreenVal.value = val;
//   }
// };

// 预加载图片
const preloadHomeAvatar = () => {
  userStore.homeSimple.forEach((i: any) => {
    if (i.avatar) {
      new Image().src = baseImgUrl + i.avatar + "&spec=medium&org=avatar";
    }
  });
  new Image().src = HomeAvatar;
  new Image().src = GroupSelect;
};

const initData = async () => {
  // 先赋值一遍，防止网络延迟导致的回显问题
  homeScreenVal.value = {
    text: userStore.userInfo.homeName,
    value: userStore.userInfo.homeId,
  };
  await userStore.setHomeSimpleLs(props.abortController);
  homeScreenVal.value = {
    text: userStore.userInfo.homeName,
    value: userStore.userInfo.homeId,
  };
  preloadHomeAvatar();
};

onMounted(async () => {
  initData();
});

onActivated(() => {
  if (headerHidden.value) {
    // fix: 延迟数据刷新，防止消息已读接口晚于数据刷新
    setTimeout(() => {
      initData();
    }, 100);
  }
  headerHidden.value = false;
});

onDeactivated(() => {
  headerHidden.value = true;
});
</script>

<template>
  <div class="home-header" />
  <Teleport to="#app">
    <div
      v-if="isapp"
      class="home-header-fixed home-header-app-top"
      :style="{ height: auxBoxH + 'px' }"
      :class="{
        'home-header-show': show,
        'home-header-hidden': headerHidden,
      }"
    />
    <div
      ref="bookHeaderEl"
      class="home-header home-header-fixed"
      :class="{
        'home-header-show': show,
        'home-header-hidden': headerHidden,
      }"
      :style="{
        top: isapp ? `${auxBoxH}px` : 0,
      }"
    >
      <Badge
        :content="newNum"
        :max="99"
        :offset="badgeOffset"
        :dot="newNum > 0"
        :show-zero="false"
        @click="
          () => {
            if (selectLoading) {
              return;
            }
            show = !show;
          }
        "
      >
        <div class="btn-select-box">
          <slot name="popupBtn">
            <Picture
              class="btn-select-avatar"
              :baseUrl="homeAvatar"
              :isPrefix="false"
              defaultImg="home"
              useThumbnail="small"
              org="avatar"
            />
            <div>
              <SubstringTxt
                :txtCls="['btn-select-value']"
                :txtVal="homeScreenVal.text || '请选择'"
                :subNum="8"
              />

              <span class="home-down-select-icon">
                <SvgIcon
                  iconClass="home-down-select-svg"
                  class="home-down-select-svg"
                  color="#0D0D0D"
                  :style="show ? { transform: 'rotate(180deg)' } : {}"
                />
              </span>
            </div>
          </slot>
        </div>
      </Badge>
    </div>
  </Teleport>
  <Popup
    :show="show"
    @close="close"
    position="top"
    teleport="#app"
    class="home-popup-content"
    :style="{
      zIndex: 999,
      paddingTop: topHeight + (isapp ? auxBoxH : 0) + 'px',
    }"
    :overlay-style="{ zIndex: 998 }"
  >
    <div class="popup-content">
      <div class="popup-header">
        <div class="popup-header-title">我的组织</div>
        <div class="popup-header-btn">
          <span @click="createHome">新建组织</span>
          <span @click="joinHome">加入组织</span>
        </div>
      </div>
      <div class="popup-list">
        <div
          class="popup-list-item"
          v-for="item in homeList"
          :key="item.value"
          @click="selectItem(item)"
        >
          <Badge :content="item.unReadNum" :max="99" :show-zero="false">
            <div class="popup-list-item-icon">
              <Picture
                :baseUrl="item.avatar"
                defaultImg="home"
                useThumbnail="medium"
                org="avatar"
              ></Picture>
            </div>
          </Badge>
          <div class="popup-list-item-title">
            <div>
              <div class="popup-list-item-title-name hk-one-line">
                {{ item.text }}
              </div>
              <div class="popup-list-item-title-info">
                <span v-if="item.isOwner"
                  >我创建的 共{{ item.memberNum }}个成员</span
                >
                <span v-else>我加入的</span>
              </div>
              <div
                v-if="item.isOwner"
                class="popup-list-item-title-handle hk-flex"
              >
                <div
                  @click.stop="pushName('HomeEditDetails', { id: item.homeId })"
                >
                  编辑组织
                </div>
              </div>
            </div>
            <div
              v-if="homeScreenVal.value === item.value && !selectLoading"
              class="popup-list-item-check"
            >
              <img :src="GroupSelect" alt="" />
            </div>
            <div
              v-if="item.value === nextVal && selectLoading"
              class="popup-list-item-check"
            >
              <Loading size="24" color="#6794f4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </Popup>
</template>
<style lang="scss" scoped>
.home-header {
  display: flex;
  height: 44px;
  padding: 10px 14px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background-color: #fff;
}
.home-header-app-top {
  background-color: #fff;
  top: 0;
}
.home-header-fixed {
  position: fixed;
  left: 0;
  right: 0;
  max-width: $main-max-w;
  width: 100%;
  z-index: 1000;
}
@media (min-width: 750px) {
  .home-header-fixed,
  .home-popup-content {
    left: 50%;
    margin-left: -375px;
  }
}
.home-header-show {
  background-color: #f7f7f7 !important;
}
.home-header-hidden {
  display: none;
}
.btn-select-box {
  display: flex;
  align-items: center;
  line-height: 1;

  .btn-select-avatar {
    width: 24px;
    height: 24px;
    display: block;
    object-fit: cover;
    -o-object-fit: cover;
    border-radius: 4px;
    margin-right: 8px;
  }
  > div {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .btn-select-value {
    font-size: 14px;
    line-height: 16px;
    font-weight: 500;
    color: #0d0d0d;
  }
  .home-down-select-icon {
    transform-origin: 50%;
    .home-down-select-svg {
      width: 16px !important;
      height: 16px !important;
    }
  }
}
.home-popup-content {
  border-radius: 0 0 12px 12px;
  background: #f7f7f7 !important;
}
.popup-content {
  padding-top: 20px;
}
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 14px 10px;
  font-size: 12px;
  line-height: 1;
  &-title {
    color: var(--minor-text-color);
  }
  &-btn {
    color: var(--text-btn-color);
    span {
      margin-left: 12px;
    }
  }
}
.popup-list {
  padding: 10px 8px 12px 8px;
  max-height: 60vh;
  overflow-y: auto;
  &-item {
    display: flex;
    align-items: center;
    padding: 12px;
    background-color: #fff;
    border-radius: 10px;
    margin-bottom: 8px;
    // box-shadow: 0px 1px 8px 0px rgba(0, 0, 0, 0.05);
    &:last-child {
      margin-bottom: 0px;
    }
    &-icon {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      overflow: hidden;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }
}
.popup-list-item-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-left: 12px;
  line-height: 1.1;
  &-name {
    font-size: 14px;
    margin-bottom: 5px;
    max-width: 190px;
    color: #0d0d0d;
  }
  &-info {
    color: var(--minor-text-color);
    font-size: 12px;
    margin-bottom: 5px;
    span {
      margin-right: 4px;
    }
  }
  &-handle {
    font-size: 12px;
    color: #6794f4;
    line-height: 1;
  }
}
.popup-list-item-check {
  width: 24px;
  height: 24px;
  img {
    width: 100%;
  }
}
.fallback-img {
  position: relative;
  &::after {
    content: "\e700";
    font-family: "vant-icon";
    font-size: 18px;
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    left: 0;
    top: 0;
    bottom: 0;
    right: 0;
    padding: 8px;
    background: #f8f9fa;
    color: var(--minor-text-color);
  }
}
</style>
