<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed } from "vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader, Button } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useHkToast } from "@/hooks/useHkToast";
import dayjs from "dayjs";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useCarInfoApi, useCarEndApi, useCarStartApi } from "@/api/imprest";
import { useUserStore } from "@/stores/modules/user";
import { dealToServeTime } from "@/utils";
import { simpleMemberLsApi } from "@/api/set";
import FeeTypePop from "@/components/FeeTypePop.vue";
import ConsignerHistory from "@/components/ConsignerHistory.vue";

const { t } = useI18n();
const route = useRoute();
const confirmPopRef = ref<any>(null);
const startTimeSelectRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const feeTypePopRef = ref<any>(null);
const consignerHistoryRef = ref<any>(null);
const userStore = useUserStore();
const { comeback, goback } = usePageRoute();
const { hkMessage } = useHkToast();
const actionShow = ref<boolean>(false);
const actionsOption = ref<any>([]);
const formData = reactive({
  nickname: userStore.userInfo.nickname,
  homeName: userStore.userInfo.homeName,
  client: "",
  address: "",
  applicationId: 0,
  startTime: "",
  endTime: "",
  useCarStatus: 0,
  clientId: 0,
  desc: "",
});
const btnDisable = computed(() => {
  return !!formData.startTime;
});

const changeSelect = (val: any[]) => {
  formData.client = val?.[0].text;
  formData.clientId = val?.[0].value;
};
const changeClient = (val: string) => {
  formData.client = val;
};
const taggleAction = () => {
  feeTypePopRef.value.taggleVisible(true);
};

const getMemberList = () => {
  return new Promise((resolve, reject) => {
    simpleMemberLsApi({
      homeId: userStore.userInfo.homeId,
    }).then((res) => {
      if (res.code === 0) {
        const arr = res.data.list
          .filter((item) => item.identifyId !== userStore.userInfo.identifyId)
          .map((item) => ({
            text: item.nickname,
            value: item.identifyId,
          }));
        actionsOption.value = arr;
        resolve(true);
      } else {
        reject();
      }
    });
  });
};
const getUseCarInfo = () => {
  useCarInfoApi({ homeId: userStore.userInfo.homeId })
    .then((res) => {
      if (res.code === 0) {
        formData.client = res.data.client;
        formData.clientId = res.data.clientId;
        formData.address = res.data.address;
        formData.applicationId = res.data.applicationId;
        formData.startTime = res.data.startTime
          ? dayjs(res.data.startTime * 1000).format("YYYY-MM-DD HH:mm")
          : startTimeSelectRef.value.getCurrTime();
        formData.endTime = res.data.endTime
          ? dayjs(res.data.endTime * 1000).format("YYYY-MM-DD HH:mm")
          : endTimeSelectRef.value.getCurrTime();
        formData.useCarStatus = res.data.useCarStatus;
        formData.desc = res.data.remark || "";
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const showTimeSelect = (tp: number) => {
  if (tp === 1) {
    startTimeSelectRef.value.taggleVisible();
  } else {
    endTimeSelectRef.value.taggleVisible();
  }
};
const changeStartVal = (date: string[], time: string[]) => {
  formData.startTime = `${date[0]}-${date[1]}-${date[2]} ${time[0]}:${time[1]}`;
};
const changeEndVal = (date: string[], time: string[]) => {
  formData.endTime = `${date[0]}-${date[1]}-${date[2]} ${time[0]}:${time[1]}`;
};
const doCarStart = () => {
  useCarStartApi({
    homeId: userStore.userInfo.homeId,
    startTime: dealToServeTime(formData.startTime),
    // clientId: formData.clientId,
    client: formData.client,
    address: formData.address,
    remark: formData.desc,
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("打卡成功");
      // getUseCarInfo()
      comeback();
    } else {
      hkMessage(res.msg);
    }
  });
};
const doCarEnd = () => {
  if (!formData.endTime) {
    hkMessage("结束打卡时间未填");
    return;
  }
  useCarEndApi({
    homeId: userStore.userInfo.homeId,
    startTime: dealToServeTime(formData.startTime),
    client: formData.client,
    address: formData.address,
    remark: formData.desc,
    endTime: dealToServeTime(formData.endTime),
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("结束打卡成功");
      // getUseCarInfo()
      comeback();
    } else {
      hkMessage(res.msg);
    }
  });
};
// const confirmDel = () => {}
onMounted(async () => {
  getMemberList();
  getUseCarInfo();
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit
        :title="
          formData.useCarStatus === 1
            ? '打卡'
            : formData.useCarStatus === 2
              ? '结束打卡'
              : ''
        "
      >
      </HeaderTit>
    </template>
    <div class="updata-staff-box hk-flex hk-flex-col container-setPx">
      <div class="updata-staff-form">
        <!-- <BaseInfoItem :label="t('base.nameTxt')">
          <div class="info-no-input">{{ formData.nickname }}</div>
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.belongHomeTxt')">
          <div class="info-no-input">{{ formData.homeName }}</div>
        </BaseInfoItem> -->
        <!-- <BaseInfoItem label="委派人" :isHaveRArrow="true" @onHandle="taggleAction">
          <div @click.stop="taggleAction">{{ formData.client }}</div>
        </BaseInfoItem> -->
        <ConsignerHistory
          ref="consignerHistoryRef"
          :label="t('base.consignerTxt')"
          :searchVal="formData.client"
          @onSelectClient="changeClient"
        >
          <Field
            v-model="formData.client"
            autocomplete="off"
            placeholder="请输入"
            maxlength="30"
          />
        </ConsignerHistory>
        <!-- <BaseInfoItem label="目的地">
          <Field v-model="formData.address" :placeholder="t('base.pleaseInputTxt')" />
        </BaseInfoItem> -->
        <BaseInfoItem
          label="打卡时间"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="showTimeSelect(1)"
        >
          <div @click.stop="showTimeSelect(1)">{{ formData.startTime }}</div>
        </BaseInfoItem>
        <BaseInfoItem
          v-if="formData.useCarStatus === 2"
          label="结束时间"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="showTimeSelect(2)"
        >
          <div @click.stop="showTimeSelect(2)">{{ formData.endTime }}</div>
        </BaseInfoItem>
        <!-- 备注 -->
        <div class="form-textarea-box">
          <div class="hk-flex hk-jbetween hk-items-center form-textarea-t">
            <div class="form-textarea-tl">{{ t("base.descTxt") }}</div>
            <div class="form-textarea-tr">
              <span>{{ formData.desc.length }}</span
              >/200
            </div>
          </div>
          <div class="form-textarea-b">
            <Field
              class="form-textarea"
              :maxlength="200"
              rows="6"
              v-model="formData.desc"
              :placeholder="t('base.descTxt') + ':'"
              type="textarea"
            />
          </div>
        </div>
        <div class="deal-car-btnbox hk-flex">
          <BtmSingleBtn
            class="deal-car-btn"
            :disable="btnDisable"
            :handleTxt="formData.useCarStatus === 1 ? '打卡' : '结束打卡'"
            @onHandle="formData.useCarStatus === 1 ? doCarStart() : doCarEnd()"
          />
          <!-- <BtmSingleBtn 
            class="deal-car-btn" 
            :disable="formData.useCarStatus===2" 
            handleTxt="结束打卡" 
            @onHandle="doCarEnd" 
          /> -->
        </div>
      </div>
      <!-- <BtmSingleBtn class="btm-handle-btn-box" :disable="btnDisable" :handleTxt="t('base.btn.save')" @onHandle="confirmSave" /> -->
    </div>
    <!-- <ConfrimPopAgain ref="confirmPopRef" popClass="staff-edit-dialog-box" :customFooter="true" @onConfirm="confirmDel">
      <div class="staff-edit-dialog">
        <div class="pd-dialog-content">{{ t('base.confirmDelStaff') }}</div>
      </div>
    </ConfrimPopAgain> -->
    <FeeTypePop
      ref="feeTypePopRef"
      title="选择委派人"
      :data="actionsOption"
      @onChange="changeSelect"
    />
    <TimeSelect ref="startTimeSelectRef" @onChangeVal="changeStartVal" />
    <TimeSelect ref="endTimeSelectRef" @onChangeVal="changeEndVal" />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
@use "@/assets/css/pay.scss";
.deal-car-btnbox {
  margin-top: 56px;
}
</style>
