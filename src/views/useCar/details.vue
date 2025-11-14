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
import {
  updateApplyApi,
  applyDeleteApi,
  applyCancelStfApi,
} from "@/api/imprest";
import { useUserStore } from "@/stores/modules/user";
import { applyDetailsApi } from "@/api/home";
import { simpleMemberLsApi } from "@/api/set";
import { getImprestState, dealToServeTime, FormatTime } from "@/utils";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { usePageLoading } from "@/hooks/usePageLoading";
import ConsignerHistory from "@/components/ConsignerHistory.vue";

const { t } = useI18n();
const route = useRoute();
const { id } = route.query;
const confirmPopRef = ref<any>(null);
const startTimeSelectRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const feeTypePopRef = ref<any>(null);
const actionsOption = ref<any>([]);
const userStore = useUserStore();
const { comeback, pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const isEdit = ref<boolean>(false);
const aplCancelLogin = ref<boolean>(false);
const aplCancelPopRef = ref<any>(null);
const aplCancelRemark = ref<string>("");
const formData = reactive({
  nickname: userStore.userInfo.nickname,
  homeName: userStore.userInfo.homeName,
  client: "",
  address: "",
  applicationId: 0,
  startTime: "",
  endTime: "",
  status: 0,
  useCarTime: 0,
  auditIdentifyName: "",
  clientId: 0,
  desc: "",
});
const { pageLoading, endPageLoading } = usePageLoading({});
const changeSelect = (val: any[]) => {
  formData.client = val?.[0].text;
  formData.clientId = val?.[0].value;
};
const btnDisable = computed(() => {
  return !!formData.nickname;
});
const isShowDesc = computed(() => {
  if (isEdit.value) {
    return true;
  } else {
    if (formData.desc) {
      return true;
    } else {
      return false;
    }
  }
});

const getUseCarInfo = (cb?: any) => {
  applyDetailsApi({ applicationId: id as any })
    .then((res) => {
      if (res.code === 0) {
        formData.client = res.data.client;
        formData.clientId = res.data.clientId;
        formData.address = res.data.address;
        formData.applicationId = res.data.applicationId;
        formData.startTime = res.data.startTime
          ? dayjs(res.data.startTime * 1000).format("YYYY-MM-DD HH:mm")
          : "";
        formData.endTime = res.data.endTime
          ? dayjs(res.data.endTime * 1000).format("YYYY-MM-DD HH:mm")
          : "";
        formData.status = res.data.status;
        formData.useCarTime = res.data.useCarTime;
        formData.auditIdentifyName = res.data.auditIdentifyName;
        formData.desc = res.data.remark;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      cb && cb();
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
const delHandle = () => {
  confirmPopRef.value.taggleDialog(true);
};
const taggleAction = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const toUpdata = () => {
  isEdit.value = true;
};
const changeClient = (val: string) => {
  formData.client = val;
};
const confirmSave = () => {
  const params: any = {
    homeId: userStore.userInfo.homeId,
    client: formData.client,
    applicationId: id,
    startTime: dealToServeTime(formData.startTime),
    endTime: dealToServeTime(formData.endTime),
    address: formData.address,
    remark: formData.desc,
  };
  updateApplyApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("修改成功");
        getUseCarInfo();
        isEdit.value = false;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const confirmApplyDel = (state: number) => {
  applyDeleteApi({
    applicationId: id as any,
    homeId: userStore.userInfo.homeId,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("删除成功");
        confirmPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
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
const toSecModify = () => {
  // pushName('PayStfDetailsMd', { id })
  aplCancelPopRef.value.taggleDialog(true);
};

const confirmAplCancel = () => {
  aplCancelLogin.value = true;
  applyCancelStfApi({
    applicationId: id as any,
    modifyResult: aplCancelRemark.value,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("申请作废成功");
        aplCancelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      aplCancelLogin.value = false;
    });
};

onMounted(async () => {
  getMemberList();
  getUseCarInfo(endPageLoading);
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="isEdit ? '修改打卡' : '打卡详情'"></HeaderTit>
    </template>
    <template #default>
      <div class="updata-staff-box hk-flex hk-flex-col container-setPx">
        <div class="updata-staff-form">
          <BaseInfoItem :label="t('base.nameTxt')">
            <div :class="{ 'info-no-input': isEdit }">
              {{ formData.nickname }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem
            label="打卡时长"
            v-if="formData.status && formData.status !== 1"
          >
            <div>{{ FormatTime(formData.useCarTime) }}</div>
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.belongHomeTxt')">
            <div :class="{ 'info-no-input': isEdit }">
              {{ formData.homeName }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem label="委派人" v-if="!isEdit">
            <div>{{ formData.client }}</div>
          </BaseInfoItem>
          <ConsignerHistory
            v-else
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
          <BaseInfoItem label="审核人" v-if="formData.status !== 1">
            <div>{{ formData.auditIdentifyName }}</div>
          </BaseInfoItem>

          <BaseInfoItem
            label="打卡时间"
            :isHaveRArrow="isEdit"
            :isRequire="isEdit"
            @onHandle="isEdit ? showTimeSelect(1) : () => {}"
          >
            <div @click.stop="isEdit ? showTimeSelect(1) : () => {}">
              {{ formData.startTime }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem
            label="结束时间"
            :isHaveRArrow="isEdit"
            :isRequire="isEdit"
            @onHandle="isEdit ? showTimeSelect(2) : () => {}"
          >
            <div @click.stop="isEdit ? showTimeSelect(2) : () => {}">
              {{ formData.endTime }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem
            v-if="[1, 2, 6, 7].includes(formData.status)"
            label="状态"
            :isStatusItem="true"
            :statusValue="
              formData.status === 1
                ? 'wait'
                : formData.status === 2
                  ? 'pass'
                  : formData.status === 7
                    ? 'secApply'
                    : 'zuofei'
            "
          />
          <div class="pydtl-info-item" v-if="isShowDesc">
            <template v-if="!isEdit">
              <div class="pydtl-info-title">{{ t("base.descTxt") }}</div>
              <div class="pydtl-info-desc">{{ formData.desc }}</div>
            </template>
            <template v-if="isEdit">
              <div class="form-textarea-box">
                <div
                  class="hk-flex hk-jbetween hk-items-center form-textarea-t"
                >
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
            </template>
          </div>
        </div>

        <div class="footer-aux-btmbox"></div>
        <template v-if="formData.status === 1">
          <div class="footer-btn-box" v-if="!isEdit">
            <BaseHandleBtn
              firBtnTxt="删除记录"
              secBtnTxt="修改记录"
              @onFirBtnHandle="delHandle"
              @onSecBtnHandle="toUpdata"
            />
          </div>
          <div class="footer-btn-box" v-if="isEdit">
            <BtmSingleBtn
              :disable="btnDisable"
              handleTxt="保存修改"
              @onHandle="confirmSave"
            />
          </div>
        </template>
        <div class="footer-btn-box" v-if="formData.status === 2">
          <BtmSingleBtn
            class="zuofei-btn"
            :disable="true"
            handleTxt="申请作废"
            @onHandle="toSecModify"
          />
        </div>
      </div>

      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="staff-edit-dialog-box"
        :customFooter="true"
        @onConfirm="confirmApplyDel"
      >
        <div class="staff-edit-dialog">
          <div class="pd-dialog-content">确定删除该条记录</div>
        </div>
      </ConfrimPopAgain>
      <FeeTypePop
        ref="feeTypePopRef"
        title="选择委派人"
        :data="actionsOption"
        @onChange="changeSelect"
      />
      <TimeSelect ref="startTimeSelectRef" @onChangeVal="changeStartVal" />
      <TimeSelect ref="endTimeSelectRef" @onChangeVal="changeEndVal" />
      <ConfrimPopAgain
        ref="aplCancelPopRef"
        popClass="pay-details-reject-dialog"
        :loading="aplCancelLogin"
        @onConfirm="confirmAplCancel"
      >
        <div class="pd-reject-box">
          <div class="pd-reject-header">申请作废原因</div>
          <div class="pd-reject-content">
            <Field
              class="pd-pz-field"
              rows="4"
              placeholder="描述:"
              v-model="aplCancelRemark"
              type="textarea"
              maxlength="100"
            />
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
</style>
