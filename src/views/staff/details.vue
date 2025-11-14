<script setup lang="ts" name="staffDetails">
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { reactive, ref, onMounted, inject } from "vue";
import { Switch } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { memberInfo } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import dayjs from "dayjs";
import { usePageRoute } from "@/hooks/usePageRoute";
import { removeMember, updateMember } from "@/api/set";
// import { usePromise } from "@/hooks/usePromise";
// import ImprestSheet from "@/components/imprestSheet.vue";
import { useUserStore } from "@/stores/modules/user";
import { usePageLoading } from "@/hooks/usePageLoading";

const { pageLoading, endPageLoading } = usePageLoading();
const { t } = useI18n();
const route = useRoute();
const { id, homeId, newsStatus } = route.query;
const userStore = useUserStore();
// const switchLoading = ref(false);
const switchCarLoading = ref(false);
const switchClockLoading = ref(false);
const pageType = ref<any>("");
const loading = ref<boolean>(true);
const userStatus = ref<number>(2);
const { hkMessage } = useHkToast();
// const { auth, isStaff, isHk } = usePromise();
const { pushName, comeback, pageErrComeBack } = usePageRoute();
const confirmPopRef = ref<any>(null);
const previewImgRef = ref<any>(null);
const imprestSheetRef = ref<any>(null);
const formData = reactive({
  nickname: "",
  avatar: "",
  homeName: "",
  birthday: "",
  contactInformation: "",
  identifyMsgId: "",
  duties: "",
  country: "",
  joinTime: 0,
  countryId: 0,
  currency: "",
  memberId: 0,
  identifyType: 0,
  schedulePermission: false,
  carPermission: false,
  clockInNotify: false,
});
const getMemberInfo = (cb?: any) => {
  memberInfo({ identifyId: +(id as string), homeId: +(homeId as any) })
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.homeName = res.data.homeName;
        formData.birthday = res.data.birthday;
        formData.contactInformation = res.data.contactInformation;
        formData.identifyMsgId = res.data.identifyMsgId;
        formData.country = res.data.country;
        formData.duties = res.data.duties;
        formData.joinTime = res.data.joinTime;
        formData.countryId = res.data.countryId;
        formData.currency = res.data.currency;
        formData.memberId = res.data.identifyId;
        formData.identifyType = res.data.identifyType;
        formData.schedulePermission = res.data.schedulePermission;
        formData.carPermission = res.data.carPermission;
        formData.clockInNotify = res.data.clockInNotify;
        userStatus.value = res.data.status;
      } else {
        pageErrComeBack(res.code);
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
      cb && cb();
    });
};
const delMember = () => {
  confirmPopRef.value.taggleDialog(true);
};
const confirmDel = () => {
  removeMember({
    identifyId: +(id as string),
    homeId: +(homeId as string),
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("离职成功");
      comeback();
    } else {
      hkMessage(res.msg);
    }
  });
};
const toEditInfo = () => {
  pushName("StaffEdit", { id, homeId });
};
const toEditInfoStaff = () => {
  pushName("StaffEdit", { id, homeId, tp: "staff" });
};
const showImprestSheet = () => {
  imprestSheetRef.value.taggleSheetVisible(true);
};
const toImprest = (data: any) => {
  pushName("ImpOperation", {
    id,
    homeId,
    currency: formData.currency,
    doType: data.value,
  });
};
const showPreviewImage = () => {
  if (!formData.avatar) {
    return;
  }
  previewImgRef.value.taggleModal();
};

// const handleScheduleSwitch = (val: boolean) => {
//   updateMember({
//     identifyId: +(id as string),
//     schedulePermission: val,
//   }).then((res) => {
//     if (res.code !== 0) {
//       formData.schedulePermission = !val;
//       hkMessage(res.msg);
//     }
//   });
// };

const handleCarSwitch = (val: boolean) => {
  updateMember({
    identifyId: +(id as string),
    carPermission: val,
  }).then((res) => {
    if (res.code !== 0) {
      formData.carPermission = !val;
      hkMessage(res.msg);
    }
  });
};
const handleClockInNotifySwitch = (val: boolean) => {
  updateMember({
    identifyId: +(id as string),
    clockInNotify: val,
  }).then((res) => {
    if (res.code !== 0) {
      formData.clockInNotify = !val;
      hkMessage(res.msg);
    }
  });
};

onMounted(() => {
  getMemberInfo(endPageLoading);
  pageType.value = route.query.tp || "other";
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit
        :title="
          pageType === 'staff'
            ? '个人资料'
            : pageType === 'other'
              ? t('base.staffInfoTxt')
              : ''
        "
      >
      </HeaderTit>
    </template>
    <div class="add-home-box hk-flex hk-flex-col container-setPx">
      <div class="add-home-form">
        <BaseInfoItem class="pd-img" label="照片">
          <Picture
            class="bi-info-img"
            :baseUrl="formData.avatar"
            @click="showPreviewImage"
            defaultImg="user"
            useThumbnail="small"
            org="avatar"
          />
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.nameTxt')">
          <div class="staff-details-info">
            <SubstringTxt :txtVal="formData.nickname" :subNum="12" />
          </div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.jopTxt')">
          <div class="staff-details-info">
            {{
              formData.duties || (formData.identifyType === 3 ? "管理员" : "")
            }}
          </div>
        </BaseInfoItem>
        <!-- <BaseInfoItem :label="t('base.belongHomeTxt')">
          <div class="staff-details-info">{{ formData.homeName }}</div>
        </BaseInfoItem> -->
        <!-- <BaseInfoItem :label="t('base.nationTxt')">
          <div class="staff-details-info">{{ formData.country }}</div>
        </BaseInfoItem> -->
        <!-- <BaseInfoItem :label="t('base.idCard')">
          <div class="staff-details-info">{{ formData.identifyMsgId }}</div>
        </BaseInfoItem> -->
        <BaseInfoItem :label="t('base.birthdayTxt')">
          <div class="staff-details-info">{{ formData.birthday }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.telNotxt')">
          <div class="staff-details-info" v-if="formData.contactInformation">
            {{ formData.contactInformation }}
          </div>
          <template v-else>
            <div
              class="staff-details-info to-banding-tel"
              v-if="formData.memberId === userStore.userInfo.identifyId"
              @click="pushName('BindingTel')"
            >
              {{ loading ? "" : "绑定手机" }}
            </div>
            <div class="staff-details-info" v-else>
              {{ loading ? "" : "未绑定" }}
            </div>
          </template>
        </BaseInfoItem>
        <BaseInfoItem label="状态" v-if="userStatus === 2">
          <div class="staff-details-info pydtl-color-err">已离职</div>
        </BaseInfoItem>
        <template v-else>
          <BaseInfoItem :label="t('base.entryTime')">
            <div class="staff-details-info">
              {{ dayjs(formData.joinTime * 1000).format("YYYY-MM-DD HH:mm") }}
            </div>
          </BaseInfoItem>
          <!-- <BaseInfoItem label="日程管理" v-if="formData.identifyType === 4">
            <Switch
              v-model="formData.schedulePermission"
              :loading="switchLoading"
              size="20"
              @change="handleScheduleSwitch"
            />
          </BaseInfoItem> -->
          <BaseInfoItem label="打卡提醒" v-if="formData.identifyType === 4">
            <Switch
              v-model="formData.clockInNotify"
              :loading="switchClockLoading"
              size="20"
              @change="handleClockInNotifySwitch"
            />
          </BaseInfoItem>
          <BaseInfoItem label="车辆管理" v-if="formData.identifyType === 4">
            <Switch
              v-model="formData.carPermission"
              :loading="switchCarLoading"
              size="20"
              @change="handleCarSwitch"
            />
          </BaseInfoItem>
        </template>
        <!-- <BaseInfoItem
          v-if="pageType && pageType === 'other' && userStatus !== 2"
          :label="t('base.staffQuitTxt')"
          :isHaveRArrow="true"
          @onHandle="delMember"
        >
        </BaseInfoItem> -->
      </div>
      <div class="footer-aux-btmbox"></div>
      <div
        class="footer-btn-box"
        v-if="pageType === 'other' && userStatus !== 2"
      >
        <BaseHandleBtn
          :firBtnTxt="'离职'"
          :secBtnTxt="'编辑'"
          @onFirBtnHandle="delMember"
          @onSecBtnHandle="toEditInfo"
        />
      </div>
      <!-- <div class="footer-btn-box" v-if="pageType === 'staff'">
        <BaseHandleBtn
          firBtnTxt="修改密码"
          secBtnTxt="编辑资料"
          @onFirBtnHandle="pushName('UpdatePwd')"
          @onSecBtnHandle="toEditInfoStaff"
        />
      </div> -->
    </div>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="staff-details-dialog-box"
      :customFooter="true"
      @onConfirm="confirmDel"
    >
      <div class="staff-details-dialog">
        <div class="pd-dialog-content">
          {{ t("base.confirmDelStaff") }}
          <p>提示：请勿忘记线下收回备用金</p>
        </div>
      </div>
    </ConfrimPopAgain>
    <!-- <ImprestSheet ref="imprestSheetRef" @onChange="toImprest" /> -->
    <PreviewImage
      ref="previewImgRef"
      :imageList="[baseImgUrl + formData.avatar]"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberDetails.scss";
.to-banding-tel {
  color: $mian-style-color;
}
.staff-details-info {
  &.pydtl-color-err {
    color: #e03121;
  }
}
</style>
