<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { Field, showToast } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { checkCreateIdApi, setGroupPermissionApi } from "@/api/login";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useUserStore } from "@/stores/modules/user";
import { useShareCodeLocal } from "@/utils/manageLocal";
import HeaderTit from "@/layout/HeaderTit.vue";

const { t } = useI18n();
const userStore = useUserStore();
const { pushName, getRoute, comeback } = usePageRoute();
const { getShareCode, removerShareCode, setShareCode } = useShareCodeLocal();
const route = getRoute();
const value = ref("");
const fieldActive = ref<boolean>(false);
const inviteValue = ref<any[]>(["", "", "", "", "", ""]);
const title = computed(() => {
  switch (route.query.type) {
    case "1":
      return "新建组织";
    case "2":
      return "加入组织";
    default:
      return "输入邀请码";
  }
});
const isTakeTurns = computed(() => {
  return (idx: number) => {
    console.log("-----idx----", idx);
    if (idx === 0) {
      if (inviteValue.value[idx]) {
        if (inviteValue.value[idx + 1]) {
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    } else {
      if (inviteValue.value[idx]) {
        if (inviteValue.value[idx + 1]) {
          return true;
        } else {
          return false;
        }
      } else {
        if (inviteValue.value[idx - 1]) {
          return false;
        } else {
          return true;
        }
      }
    }
  };
});
const showCursor = computed(() => {
  return (idx: number) => {
    if (fieldActive.value) {
      return value.value.length + 1 === idx;
    } else {
      return false;
    }
  };
});
const fieldFocus = () => {
  fieldActive.value = true;
};
const fieldBlur = () => {
  fieldActive.value = false;
};
const message = (msg: string) => {
  showToast({
    message: msg,
    position: "top",
  });
};
const handleSet = () => {
  checkCreateIdApi({ shareCode: value.value, source: route.query.type==='2'?'join':'create' }).then(async (res) => {
    if (res.code === 0) {
      if (res.data.identifyType === 0 || route.query.type === "2") {
        setShareCode(value.value);
        pushName("AgreeInvite");
      } else {
        await userStore.setUserIdent();
        removerShareCode();
        pushName("SetInfo");
      }
    } else {
      if(res.code === 20005 && !res.msg){
        pushName("Home");
      }else{
        message(res.msg);
      }
    }
  });
};

const handleSetCreatePer = () => {
  setGroupPermissionApi({ shareCode: value.value }).then(async (res) => {
    if (res.code === 0) {
      pushName("AddOrganize", {
        type: 1,
      });
    } else {
      message(res.msg);
    }
  });
};

const confirmSetInvite = () => {
  switch (route.query.type) {
    case "1":
      // 设置有创建集团权限
      handleSetCreatePer();
      break;
    case "2":
    default:
      handleSet();
      break;
  }
};

const updateItem = (idx: number, e: any) => {
  console.log(e.target.value);
  inviteValue.value[idx] = e.target.value;
};
const changeItem = (e: any) => {
  console.log("---changeItem----", e.target.value);
};
onMounted(() => {
  const shareCode = getShareCode();
  if (shareCode) {
    value.value = shareCode;
  }
});
const handleComeBack = () => {
  if (userStore.userInfo.identifyId === 0) {
    userStore.$reset();
    pushName("Login");
  } else {
    comeback();
  }
};
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="title" customBack @onComeBack="handleComeBack" />
    </template>
    <div class="add-manage-box set-invite-link-box hk-flex hk-pt-52">
      <div class="add-manage-txt">请填写邀请码</div>
      <div class="add-manage-input hk-flex hk-items-center hk-jbetween">
        <Field
          v-model="value"
          class="invite-val-fd"
          @focus="fieldFocus"
          @blur="fieldBlur"
          :maxlength="6"
          :formatter="(value) => value.replace(/[^a-zA-Z0-9]/g, '')"
          type="password"
        />
        <div
          class="invite-val-inp hk-flex hk-items-center hk-jcenter"
          v-for="item in 6"
          :key="item"
          :value="item"
        >
          <div
            class="hk-password-input__cursor"
            v-show="showCursor(item)"
          ></div>
          <span v-show="value[item - 1]">{{ value[item - 1] }}</span>
        </div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :disable="!(value.length < 6)"
          handleTxt="确定"
          @onHandle="confirmSetInvite"
        />
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/addManage.scss";
.set-invite-link-box {
  &.add-manage-box {
    padding: 0 20px;
  }
}
.stinvlk-tit-box {
  // position: fixed;
  // top: 0;
  // left: 0;
  // right: 0;
  // z-index: 99;
  height: 60px;
  background-color: $mian-style-color;

  .stinvlk-tit-content {
    position: relative;
    padding: 0 14px;
    height: 100%;

    .stinvlk-tit-title {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      line-height: 1.1;
      font-size: 14px;
      font-weight: 500;
      color: #fff;
    }
  }
}
.add-manage-txt {
  font-size: 16px;
  line-height: 1;
  color: #0d0d0d;
  margin-top: 102px;
}
.add-manage-input {
  margin-top: 28px;
  width: 100%;
  position: relative;
  input {
    &::-webkit-input-placeholder {
      /* Edge */
      font-size: 13px;
      color: #bfbfbf;
    }
    &::-ms-input-placeholder {
      /* Internet Explorer 10-11 */
      font-size: 13px;
      color: #bfbfbf;
    }
    &::placeholder {
      font-size: 13px;
      color: #bfbfbf;
    }
  }
  .van-field__control {
    height: 46px;
  }
}
.invite-val-fd {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  right: 0;
  z-index: 1;
  background-color: transparent;
  padding: 0;
  &.van-field {
    background: transparent;
    &::after {
      display: none;
    }
  }
  .van-field__control {
    height: 50px;
    color: transparent;
    caret-color: transparent;
    &::selection{
      background-color: transparent;
    }
  }
}
.invite-val-inp {
  width: 44px;
  height: 56px;
  border-radius: 6px;
  font-size: 16px;
  color: #0d0d0d;
  background: #f5f5f5;
  text-align: center;
}
.hk-password-input__cursor {
  width: 1px;
  height: 16px;
  background: #fcb056;
  animation: 1s hk-cursor-flicker infinite;
}

@keyframes hk-cursor-flicker {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
