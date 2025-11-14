<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { updateApplyApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestState } from "@/utils";
import { useConfigStore } from "@/stores/modules/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePayDetails } from "@/hooks/usePayDetails";
import { FormatPriceNum } from "@/utils/index";
import { useUserStore } from "@/stores/modules/user";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { materialUpload } from "@/api/upload";
import dayjs from "dayjs";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";
import { simpleMemberLsApi } from "@/api/set";
import { useGlobalData } from "@/hooks/useGlobalData";
import ConsignerHistory from "@/components/ConsignerHistory.vue";

const { comeback } = usePageRoute();
const route = useRoute();
// const isapp = ImAdapter.inApp();
const isapp = false;
const { id } = route.query;
const { hkMessage } = useHkToast();
const { getCostType } = useGlobalData();
const userStore = useUserStore();
const saveLoading = ref<boolean>(false);
const configStore = useConfigStore();
const optionsData = ref<any[]>([]);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const {
  applyInfo,
  fileList,
  feeSecTypePopRef,
  carNoPopRef,
  optionsSecData,
  carNoOptions,
  carTimeSelectRef,
  controlStatus,
  carKmformatter,
  getApplyDetails,
  getSecClassily,
  getCarNoLs,
  showFeeSecTypeModal,
  changeSelect,
  changeSecSelect,
  changeCarSelect,
  showCarNoModal,
  changeCarTimeVal,
  showCarTimeSelect,
} = usePayDetails();
const isEdit = ref<boolean>(false);
const startTimeSelectRef = ref<any>(null);
const feeTypePopRef = ref<any>(null);
const wprTypePopRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const timeSelectRef = ref<any>(null);
const actionsOption = ref<any>([]);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const previewImgRef = ref<any>(null);
const isUseCar = computed(() => {
  return !(applyInfo.typ !== 2 && applyInfo.typ !== 3);
});
const btnDisable = computed(() => {
  let isDis = isUseCar.value
    ? true
    : !!applyInfo.price.value && fileIsRight.value;
  if (controlStatus.type === 1) {
    isDis = isDis && !!applyInfo.carNoId && !!applyInfo.wbCarTime;
  }
  return isDis;
});
const isShowDesc = computed(() => {
  if (isEdit.value) {
    return true;
  } else {
    if (applyInfo.desc) {
      return true;
    } else {
      return false;
    }
  }
});
const { t } = useI18n();

const showTimeSelect = (tp: number) => {
  if (tp === 1) {
    startTimeSelectRef.value.taggleVisible();
  } else if (tp === 2) {
    endTimeSelectRef.value.taggleVisible();
  } else {
    timeSelectRef.value.taggleVisible();
  }
};
const updateApply = (params: any) => {
  updateApplyApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("修改成功");
        getApplyDetails();
        isEdit.value = false;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const toUpdata = () => {
  if (isEdit.value) {
    const params: any = {
      homeId: userStore.userInfo.homeId,
      client: applyInfo.client.value,
      applicationId: id,
      remark: applyInfo.desc,
      expenseDetailId: applyInfo.expenseDetailId,
    };
    if (isUseCar.value) {
      params.startTime = Math.floor(
        new Date(applyInfo.startTime as any).getTime()
      );
      params.endTime = Math.floor(new Date(applyInfo.endTime as any).getTime());
      // params.address = applyInfo.address.value
      if (params.startTime > params.endTime) {
        hkMessage("打卡时间错误");
        return;
      }
      saveLoading.value = true;
      updateApply(params);
    } else {
      params.expenseTypeId = applyInfo.expenseTypeId;
      params.amount = applyInfo.price.value;
      params.payTime = Math.floor(new Date(applyInfo.payTime as any).getTime());
      if (controlStatus.type === 1) {
        params.carId = applyInfo.carNoId;
        if (controlStatus.carSecTp !== 4) {
          params.carTime = applyInfo.wbCarTime;
        }
        if (controlStatus.carSecTp === 3) {
          params.carKilometers = applyInfo.carKm;
        }
      }
      // const uploadImgArr = fileList.value.filter(item=>item.file)
      // const oldImgArr = fileList.value.filter(item=>!item.file)
      // const oldImgData = oldImgArr.map(item=>item.url.replace(baseImgUrl, ''))
      // const arr: any[] = []
      // saveLoading.value = true
      // uploadImgArr.forEach(item=>{
      //   const fileData = new FormData();
      //   fileData.append("file", item.file);
      //   arr.push(materialUpload(fileData))
      // })
      // Promise.all(arr).then(res=>{
      //   const pathArr: string[] = []
      //   res.forEach(item=>{
      //     pathArr.push(item.data.path)
      //   })
      //   params.photos = [...pathArr, ...oldImgData]
      //   updateApply(params)
      // }).catch(error=>{
      //   saveLoading.value = false
      //   hkMessage(error)
      // })
      params.photos = uploadImgRef.value?.getValues();
      updateApply(params);
    }
  } else {
    isEdit.value = true;
  }
};
const taggleAction = () => {
  wprTypePopRef.value.taggleVisible(true);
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
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const changeWprSelect = (val: any[]) => {
  applyInfo.client.value = val?.[0].text;
  applyInfo.clientId = val?.[0].value;
};

const changeStartVal = (date: string[], time: string[]) => {
  applyInfo.startTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};
const changeEndVal = (date: string[], time: string[]) => {
  applyInfo.endTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};
const changeTimeVal = (date: string[], time: string[]) => {
  applyInfo.payTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};
const changFileList = (data: any) => {
  fileList.value = data;
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};
const changeClient = (val: string) => {
  applyInfo.client.value = val;
};
const showPreviewImage = (num: number) => {
  previewImgRef.value.taggleModal(num);
};
const formatter = (value: string) => value.replace(/[^0-9.,]/g, "");
onMounted(async () => {
  getApplyDetails({
    successFun: (data: any) => {
      getSecClassily(data.homeId, data.expenseTypeId);
      getCarNoLs(data.homeId);
    },
  });
  getMemberList();
  optionsData.value = await getCostType(userStore.userInfo.homeId);
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderEle :title="isUseCar ? '结束打卡详情' : '支出详情'">
        <!-- <template #rightContent>
          <img 
          class="pay-details-state-img" 
            v-if="applyInfo.status===1||applyInfo.status===2" 
            :src="getImprestState(applyInfo.status===1?'wait':applyInfo.status===2?'pass':'reject')" 
            alt="" 
            srcset=""
          >
        </template> -->
      </HeaderEle>
    </template>
    <div class="updata-staff-box container-setPx">
      <BaseInfoItem :label="t('base.nameTxt')" :valData="applyInfo.name" />
      <BaseInfoItem
        v-if="!isUseCar"
        :label="t('base.payMoneyTxt')"
        :isRequire="isEdit"
      >
        <div class="hk-flex hk-items-center" v-if="isEdit">
          <Field
            class="form-item-price"
            v-model="applyInfo.price.value"
            :formatter="formatter"
            type="number"
            placeholder="0"
          />
          <span class="form-item-price-util">{{ applyInfo.currency }}</span>
        </div>
        <div v-else class="pydtl-val-item" style="font-weight: 500">
          {{ FormatPriceNum(applyInfo.price.value) }} {{ applyInfo.currency }}
        </div>
      </BaseInfoItem>
      <!-- 一级分类 -->
      <BaseInfoItem
        v-if="!isUseCar"
        :label="t('base.gasTypeTxt')"
        :isHaveRArrow="isEdit"
        @onHandle="isEdit ? showFeeTypeModal() : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showFeeTypeModal() : () => {}"
        >
          {{ applyInfo.feeType.value }}
        </div>
      </BaseInfoItem>
      <!-- 分类明细 -->
      <BaseInfoItem
        v-if="!isUseCar"
        label="分类明细"
        :isHaveRArrow="isEdit"
        @onHandle="isEdit ? showFeeSecTypeModal() : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showFeeSecTypeModal() : () => {}"
        >
          {{ applyInfo.secFeeType.value }}
        </div>
      </BaseInfoItem>
      <!-- 委派人 -->
      <BaseInfoItem :label="t('base.consignerTxt')" v-if="!isEdit">
        <div class="pydtl-val-item">{{ applyInfo.client.value || "无" }}</div>
      </BaseInfoItem>
      <ConsignerHistory
        v-else
        :label="t('base.consignerTxt')"
        :searchVal="applyInfo.client.value"
        @onSelectClient="changeClient"
      >
        <Field
          v-model="applyInfo.client.value"
          autocomplete="off"
          placeholder="请输入"
        />
      </ConsignerHistory>
      <!-- 所属家 -->
      <BaseInfoItem
        :label="t('base.belongHomeTxt')"
        :valData="applyInfo.homeName"
      />
      <!-- 车牌号 -->
      <BaseInfoItem
        v-if="!isUseCar && controlStatus.type === 1"
        label="车牌号"
        :isHaveRArrow="isEdit"
        @onHandle="isEdit ? showCarNoModal() : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showCarNoModal() : () => {}"
        >
          {{ applyInfo.carNo }}
        </div>
      </BaseInfoItem>
      <!-- 车辆维保时间 -->
      <BaseInfoItem
        v-if="
          [1, 2, 3].includes(applyInfo.expenseDetailId) &&
          controlStatus.type === 1
        "
        :label="
          applyInfo.expenseDetailId === 1
            ? '保险到期时间'
            : applyInfo.expenseDetailId === 2
              ? '国检到期时间'
              : '下次保养时间'
        "
        :isHaveRArrow="isEdit"
        :isRequire="isEdit"
        @onHandle="isEdit ? showCarTimeSelect() : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showCarTimeSelect() : () => {}"
        >
          {{
            applyInfo.wbCarTime
              ? dayjs(applyInfo.wbCarTime * 1000).format("YYYY-MM-DD")
              : ""
          }}
        </div>
      </BaseInfoItem>
      <!-- 车辆维保公里数 -->
      <BaseInfoItem
        v-if="
          [3].includes(applyInfo.expenseDetailId) && controlStatus.type === 1
        "
        label="下次保养里程"
      >
        <div class="pydtl-val-item" v-if="!isEdit">
          {{ applyInfo.carKm }}<span class="pydtl-val-item-km">KM</span>
        </div>
        <Field
          v-model="applyInfo.carKm"
          placeholder="请输入"
          :formatter="carKmformatter"
          v-else
        >
          <template #extra>
            <span class="mileage-fd-extra">KM</span>
          </template>
        </Field>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="!isUseCar"
        :label="t('base.payTimeTxt')"
        :isHaveRArrow="isEdit"
        :isRequire="isEdit"
        @onHandle="isEdit ? showTimeSelect(1) : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showTimeSelect(3) : () => {}"
        >
          {{ dayjs(applyInfo.payTime * 1000).format("YYYY-MM-DD HH:mm") }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="isUseCar"
        label="打卡时间"
        :isHaveRArrow="isEdit"
        :isRequire="isEdit"
        @onHandle="isEdit ? showTimeSelect(1) : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showTimeSelect(1) : () => {}"
        >
          {{ dayjs(applyInfo.startTime * 1000).format("YYYY-MM-DD HH:mm") }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="isUseCar"
        label="结束时间"
        :isHaveRArrow="isEdit"
        :isRequire="isEdit"
        @onHandle="isEdit ? showTimeSelect(2) : () => {}"
      >
        <div
          class="pydtl-val-item"
          @click.stop="isEdit ? showTimeSelect(2) : () => {}"
        >
          {{ dayjs(applyInfo.endTime * 1000).format("YYYY-MM-DD HH:mm") }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="applyInfo.status !== 1"
        :label="t('base.reviewerTxt')"
      >
        <div class="pydtl-val-item">{{ applyInfo.auditIdentifyName }}</div>
      </BaseInfoItem>
      <!-- <BaseInfoItem v-if="applyInfo.status===3||applyInfo.status===4" :label="t('base.statusTxt')">
        <div class="pydtl-val-item pydtl-color-err">{{ applyInfo.status===3?'驳回':'修改待审' }}</div>
      </BaseInfoItem> -->
      <BaseInfoItem
        v-if="[1, 2, 3, 4].includes(applyInfo.status)"
        label="状态"
        :isStatusItem="true"
        :statusValue="
          applyInfo.status === 1
            ? 'wait'
            : applyInfo.status === 2
              ? 'pass'
              : applyInfo.status === 3
                ? 'bohui'
                : 'stfWaitUpd'
        "
      />
      <div class="pydtl-info-item" v-if="isShowDesc">
        <template v-if="!isEdit">
          <div class="pydtl-info-title">{{ t("base.descTxt") }}</div>
          <div class="pydtl-info-desc">{{ applyInfo.desc }}</div>
        </template>
        <template v-else>
          <div class="form-textarea-box">
            <div class="hk-flex hk-jbetween hk-items-center form-textarea-t">
              <div class="form-textarea-tl">{{ t("base.descTxt") }}</div>
              <div class="form-textarea-tr">
                <span>{{ applyInfo.desc.length }}</span
                >/200
              </div>
            </div>
            <div class="form-textarea-b">
              <Field
                class="form-textarea"
                :maxlength="200"
                rows="6"
                v-model="applyInfo.desc"
                :placeholder="t('base.descTxt') + ':'"
                type="textarea"
              />
            </div>
          </div>
        </template>
      </div>
      <div class="pydtl-info-item">
        <div class="pydtl-info-title">驳回原因</div>
        <div class="pydtl-info-desc">{{ applyInfo.reason }}</div>
      </div>
      <div class="mpicture-info-item" v-if="!isUseCar">
        <template v-if="!isEdit">
          <div class="mpicture-info-title">照片</div>
          <div class="mpicture-info-img hk-flex">
            <img
              v-for="(item, index) in applyInfo.photo"
              loading="lazy"
              :key="index"
              :src="item"
              @click="showPreviewImage(index)"
            />
          </div>
        </template>
        <template v-else>
          <div class="form-upload-img-box">
            <div class="form-upload-img-tit">
              {{ t("base.pictrueTxt") }}<span>*</span>
            </div>
            <div class="form-upload-img" v-if="!isapp">
              <!-- <Uploader max-count="6" v-model="fileList">
                <template #preview-delete>
                  <div class="cus-preview-delete hk-flex">
                    <Icon name="cross" color="#fff" />
                  </div>
                </template>
                <UploadImgBox />
              </Uploader> -->
              <UploadImg
                ref="uploadImgRef"
                :maxCount="6"
                :fileValues="fileList"
                @onChangeIsLength="changeIsLength"
              />
            </div>
            <AppUploadImg
              ref="uploadImgRef"
              v-if="isapp"
              :value="fileList"
              :maxCount="6"
              @onChangeImg="changeIsLength"
            />
          </div>
        </template>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="isEdit ? btnDisable : true"
          :handleTxt="isEdit ? '保存' : '马上修改'"
          @onHandle="toUpdata"
        />
      </div>
    </div>
    <TimeSelect ref="startTimeSelectRef" @onChangeVal="changeStartVal" />
    <TimeSelect ref="endTimeSelectRef" @onChangeVal="changeEndVal" />
    <DateSelect
      ref="carTimeSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="changeCarTimeVal"
    />
    <TimeSelect ref="timeSelectRef" @onChangeVal="changeTimeVal" />
    <FeeTypePop
      ref="feeTypePopRef"
      :title="t('base.selectFeeTpTxt')"
      :data="optionsData"
      @onChange="changeSelect"
    />
    <FeeTypePop
      ref="wprTypePopRef"
      title="选择委派人"
      :data="actionsOption"
      @onChange="changeWprSelect"
    />
    <FeeTypePop
      ref="feeSecTypePopRef"
      title="分类明细"
      :data="optionsSecData"
      @onChange="changeSecSelect"
    />
    <FeeTypePop
      ref="carNoPopRef"
      title="车牌号"
      :data="carNoOptions"
      @onChange="changeCarSelect"
    />
    <PreviewImage ref="previewImgRef" :imageList="applyInfo.photo" />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
@use "@/assets/css/payDetails.scss";
</style>
