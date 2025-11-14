<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { Button } from "vant";
import { reactive, ref, onMounted, inject } from "vue";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
// import { memberInfo } from '@/api/home'
import { getUserInfo } from "@/api/login";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import dayjs from "dayjs";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useUserStore } from "@/stores/modules/user";
import { removeBossApi, removeBossCheckApi } from "@/api/set";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePromise } from "@/hooks/usePromise";
import { useConfigStore } from "@/stores/modules/config";

defineOptions({
  name: "PersonalInfo",
});
const { t } = useI18n();
const route = useRoute();
const { id, homeId } = route.query;
const { hkMessage } = useHkToast();
const { auth } = usePromise();
const configStore = useConfigStore();
const userStore = useUserStore();
const clearViewsCache: any = inject("doViewsCache");
const confirmPopRef = ref<any>(null);
const { pushName, comeback, replacePath } = usePageRoute();
// const endPageLoading = inject('endPageLoading')
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPage,
});
const previewImgRef = ref<any>(null);
const loading = ref<boolean>(true);
const formData = reactive({
  nickname: "",
  avatar: "",
  birthday: "",
  contactInformation: "",
  joinTime: 0,
});
const getMemberInfo = (cb?: any) => {
  getUserInfo()
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.birthday = res.data.birthday;
        formData.contactInformation = res.data.contactInformation;
        formData.joinTime = res.data.joinTime as any;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
      cb && cb();
    });
};

const toEditInfo = () => {
  pushName("PersonalInfoEdit", { id, homeId });
};

const showPreviewImage = () => {
  previewImgRef.value.taggleModal();
};
async function initPage() {
  getMemberInfo(endPageLoading);
}
const showLogOffAccount = () => {
  removeBossCheckApi()
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value.taggleDialog(true);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const logOffAccount = () => {
  removeBossApi().then(async (res) => {
    if (res.code === 0) {
      hkMessage("账号注销成功");
      clearViewsCache?.();
      await userStore.$reset();
      await configStore.$reset();
      sessionStorage.clear();
      localStorage.clear();
      userStore.updateUserInfo("homeSimple", []);
      confirmPopRef.value.taggleDialog(false);
      replacePath("/login");
    } else {
      hkMessage(res.msg);
    }
  });
};
onMounted(() => {
  getMemberInfo(endPageLoading);
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="个人资料">
        <!-- <template #rightContent v-if="auth === 1">
          <Button size="mini" class="staff-quit-btn" @click="showLogOffAccount">注销账号</Button>
        </template> -->
      </HeaderTit>
    </template>
    <template #default>
      <div class="add-home-box hk-flex hk-flex-col container-setPx">
        <div class="add-home-form">
          <BaseInfoItem class="pd-img" label="照片">
            <img
              loading="lazy"
              class="bi-info-img"
              :src="baseImgUrl + formData.avatar"
              @click="showPreviewImage"
            />
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.nameTxt')">
            <div class="staff-details-info">{{ formData.nickname }}</div>
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.telNotxt')">
            <div class="staff-details-info" v-if="formData.contactInformation">
              {{ formData.contactInformation }}
            </div>
            <div
              class="staff-details-info to-banding-tel"
              @click="pushName('BindingTel')"
              v-else
            >
              {{ loading ? "" : "绑定手机" }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.birthdayTxt')">
            <div class="staff-details-info">{{ formData.birthday }}</div>
          </BaseInfoItem>
          <BaseInfoItem label="注册时间">
            <div class="staff-details-info">
              {{ dayjs(formData.joinTime * 1000).format("YYYY-MM-DD HH:mm") }}
            </div>
          </BaseInfoItem>
          <!-- <BaseInfoItem v-if="auth === 1" label="注销账号" :isHaveRArrow="true" @onHandle="showLogOffAccount"></BaseInfoItem> -->
          <!-- <div class="staff-info-item">
            <div class="staff-info-title">{{ t('base.pictrueTxt') }}</div>
            <img class="staff-info-img"
              :src="baseImgUrl + formData.avatar" 
              @click="showPreviewImage" />
          </div> -->
        </div>
        <div class="footer-aux-btmbox"></div>
        <div class="footer-btn-box">
          <!-- <BaseHandleBtn 
            :firBtnTxt="userStore.userInfo.isSetPassword?'修改密码':'设置密码'" 
            secBtnTxt="编辑资料" 
            @onFirBtnHandle="userStore.userInfo.isSetPassword?pushName('UpdatePwd'):pushName('SetPwd', { type: 1 })" 
            @onSecBtnHandle="toEditInfo" 
          /> -->
          <BtmSingleBtn
            :disable="true"
            class="personal-info-sbtn"
            handleTxt="编辑资料"
            @onHandle="toEditInfo"
          />
        </div>
      </div>
      <PreviewImage
        ref="previewImgRef"
        :imageList="[baseImgUrl + formData.avatar]"
      />
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="staff-details-dialog-box"
        :customFooter="true"
        @onConfirm="logOffAccount"
      >
        <div class="staff-details-dialog">
          <div class="pd-dialog-content">
            确定注销账号?
            <!-- <p>提示：请先删除您的所有组织</p> -->
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberDetails.scss";
.to-banding-tel {
  color: $mian-style-color;
}
.staff-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}
.staff-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
    p {
      margin: 12px 0 0;
      font-size: 12px;
      color: #e03121;
      font-weight: 500;
    }
  }
}
</style>
