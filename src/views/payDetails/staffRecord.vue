<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import { formatPrice, formatPriceToCommaStyle, commaStyleToNumber } from "@/utils/formatterUtils";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader, TextEllipsis } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { updateApplyApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestState, statusToNum } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePayDetails } from "@/hooks/usePayDetails";
import { FormatPriceNum } from "@/utils/index";
import { useUserStore } from "@/stores/modules/user";
import dayjs from "dayjs";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useGlobalData } from "@/hooks/useGlobalData";
import PayPriceInput from "@/components/PayPriceInput.vue";
import BaseItem from "@/components/BaseItem.vue";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import { ExpenseStatus, UserIdentity } from "@/enum/configEnum";
import { usePromise } from "@/hooks/usePromise";
import HandleOther from "./components/HandleOther.vue";
import HandleMySelf from "./components/HandleMySelf.vue";
import { PopupSelect, Popup } from "@/components/Popup";
import ConsignerHistory from "@/components/ConsignerHistory.vue";
import ScheduleItem from "@/views/schedule/scheduleItem.vue";
import { baseImgUrl } from "@/api/config";

const { comeback, pushName } = usePageRoute();
const { isHk, isStaff, isAdmin, carPermission } = usePromise();
const route = useRoute();
// const isapp = ImAdapter.inApp();
const isapp = false;
let { id } = route.query;
const { hkMessage } = useHkToast();
const { getPopCostType } = useGlobalData();
const userStore = useUserStore();
const optionsData = ref<any[]>([]);
const saveLoading = ref<boolean>(false);
// 日程选择器
const schedulePopupShow = ref<any>(false);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const {
  applyInfo,
  fileList,
  controlStatus,
  carNoPopRef,
  carTimeSelectRef,
  noPermission,
  carNoOptions,
  scheduleOptions,
  isStaffMySelf,
  fetchScheduleLoading,
  carKmformatter,
  getApplyDetails,
  showCarNoModal,
  showCarTimeSelect,
  changeCarTimeVal,
  changeCarSelect,
  updataCurrId,
  changeCostTp,
  getScheduleLs,
  getCarNoLs
} = usePayDetails();

const isEdit = ref<boolean>(false);
const feeTypePopRef = ref<any>(null);
const timeSelectRef = ref<any>(null);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);
const previewImgRef = ref<any>(null);
const homeId = computed(() => userStore.userInfo.homeId || 0);

const { t } = useI18n();
const { pageLoading, endPageLoading } = usePageLoading({});
const showTimeSelect = (tp: number) => {
  timeSelectRef.value.taggleVisible();
};

const isCarType = computed(() => controlStatus.type === 1);
const isScheduleType = computed(() => controlStatus.type === 2);
const btnDisable = computed(() => {
  let baseStatus = fileIsRight.value;
  if (isCarType.value) {
    baseStatus = baseStatus && !!applyInfo.carNoId;
  } else {
    baseStatus = !!applyInfo.price.value && commaStyleToNumber(applyInfo.price.value) > 0;
  }
  if (isScheduleType.value) {
    baseStatus = baseStatus && !!applyInfo.scheduleId;
  }
  if ([1, 2, 3].includes(controlStatus.carSecTp)) {
    baseStatus = baseStatus && !!applyInfo.wbCarTime;
  }
  // if (isStaff.value) {
  //   baseStatus = baseStatus && !!applyInfo.client.value;
  // }
  return baseStatus;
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
const updateApply = (params: any) => {
  saveLoading.value = true;
  updateApplyApi(params)
    .then((res) => {
      if (res.code === 0) {
        getApplyDetails({
          successFun: () => {
            isEdit.value = false;
            saveLoading.value = false;
            hkMessage("修改成功");
          },
          doFun: () => {
           saveLoading.value = false;
          }
        });
      } else {
        hkMessage(res.msg);
        saveLoading.value = false;
      }
    })
    .catch((err) => {
      saveLoading.value = false;
      hkMessage(err);
    })
};
const confirmSave = () => {
  const params: any = {
    homeId: userStore.userInfo.homeId,
    client: applyInfo.client.value,
    applicationId: id,
    expenseDetailId: applyInfo.expenseDetailId,
    scheduleId: applyInfo.scheduleId,
  };
  params.expenseTypeId = applyInfo.expenseTypeId;
  params.amount = applyInfo.price.value ? commaStyleToNumber(applyInfo.price.value) : 0;
  params.payTime = Math.floor(new Date(applyInfo.payTime as any).getTime());
  params.remark = applyInfo.desc;
  // console.log("====", applyInfo, controlStatus);
  if (isCarType.value) {
    params.carId = applyInfo.carNoId;
    if (controlStatus.carSecTp !== 4) {
      params.carTime = applyInfo.wbCarTime;
    }
    if (controlStatus.carSecTp === 3) {
      params.carKilometers = applyInfo.carKm || 0;
    }
  }
  params.photos = uploadImgRef.value?.getValues();
  updateApply(params);
};
const toEdit = () => {
  isEdit.value = true;
};
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const changeTimeVal = (date: string[], time: string[]) => {
  applyInfo.payTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
  if (isScheduleType.value) {
    getScheduleLs(applyInfo.payTime * 1000);
  }
};

const changFileList = (data: any) => {
  fileList.value = data;
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};
const showPreviewImage = (num: number) => {
  previewImgRef.value.taggleModal(num);
};

// 选择委托人
const changeClient = (val: string) => {
  applyInfo.client.value = val;
};

// 选择日程
const showScheduleSelect = () => {
  if (isEdit.value) {
    schedulePopupShow.value = true;
  }
};
// 确认选择日程
const handleClickSchedule = (item: any) => {
  applyInfo.scheduleId = item.value;
  applyInfo.scheduleTitle = item.text;
  schedulePopupShow.value = false;
};

const initDetails = () => {
  getApplyDetails({
    doFun: () => {
      endPageLoading();
      parseCache();
    },
    // successFun: (data: any)=>{
    //   getSecClassily(data.homeId, data.expenseTypeId)
    //   getCarNoLs(data.homeId)
    // }
  });
};

// AI识别
let identifyNum: number = 0;
const delFile = (data: any) => {
  let money = applyInfo.price.value ? commaStyleToNumber(applyInfo.price.value) : 0;
  money = money - (data?.price || 0);
  applyInfo.price.value = money < 0 ? 0 : money;
  // identifyNum -= (data?.resNum || 0);
  // if(data.timeId){
  //   const idx = descArr.value.findIndex(item => item.key === data.timeId)
  //   if(idx > -1){
  //     descArr.value.splice(idx, 1)
  //   }
  // }
};
const aiRecoSuccess = (data: {
  url: string;
  res: { remark: string; price: number }[];
}) => {
  const totalPrice = data.res.reduce(
    (sum, { price }) => sum + (Number(price) || 0),
    0
  );
  const timeId = Date.now();
  uploadImgRef.value?.addImgFile([
    {
      url: baseImgUrl + data.url,
      baseUrl: data.url,
      price: totalPrice,
      resNum: data.res.length,
      timeId,
    },
  ]);
  const money = applyInfo.price.value ? commaStyleToNumber(applyInfo.price.value) : 0;
  applyInfo.price.value = money + totalPrice;
  let desc = "";
  data.res.forEach((item) => {
    identifyNum += 1;
    desc += `票据${identifyNum}： 商店：${item.remark}，金额：${FormatPriceNum(item.price)}；\n`;
  });
  applyInfo.desc = applyInfo.desc
    ? applyInfo.desc + "\n" + desc
    : applyInfo.desc + desc;
  changeIsLength(true);
};

const preTime = () => {
  applyInfo.payTime = dayjs(applyInfo.payTime * 1000)
    .add(-1, "day")
    .unix();
  getScheduleLs(applyInfo.payTime * 1000);
};

const disabledNextTime = computed(() => {
  return !dayjs(applyInfo.payTime * 1000).isBefore(
    dayjs().format("YYYY-MM-DD")
  );
});

const nextTime = () => {
  if (disabledNextTime.value) {
    return;
  }
  applyInfo.payTime = dayjs(applyInfo.payTime * 1000)
    .add(1, "day")
    .unix();
  getScheduleLs(applyInfo.payTime * 1000);
};

watch(
  () => route.query.id,
  async (newId, oldId) => {
    if (newId !== oldId) {
      id = newId;
      updataCurrId(newId);
      initDetails();
    }
  }
);

const handleAddFeeType = () => {
  handleCache({
    categoryPopupShow: true,
    isEdit: true,
  });
  pushName("CostManage");
};

const handleAddCarType = () => {
  handleCache({
    carNoPopupShow: true,
    isEdit: true,
  });
  pushName("CarManage");
};

const handleCache = (
  data: {
    categoryPopupShow?: boolean;
    isEdit?: boolean;
    carNoPopupShow?: boolean;
  } = {}
) => {
  const pathArr: string[] = uploadImgRef.value?.getValues();
  sessionStorage.setItem(
    "payOrgOperation",
    JSON.stringify({
      formData: applyInfo,
      categoryPopupShow: !!data.categoryPopupShow,
      carNoPopupShow: !!data.carNoPopupShow,
      fileList: pathArr,
      isEdit: !!data.isEdit,
      controlStatus
    })
  );
};

const parseCache = () => {
  const cacheData = JSON.parse(
    sessionStorage.getItem("payOrgOperation") || "{}"
  );
  if (cacheData) {
    if (cacheData.isEdit) {
      isEdit.value = true;
    }
    Object.assign(applyInfo, cacheData.formData);
    if (cacheData.fileList && cacheData.fileList.length) {
      const _fileList = cacheData.fileList.map((item: string) => ({
        url: baseImgUrl + item,
        baseUrl: item,
      }))
     
      fileList.value = _fileList
      fileIsRight.value = true
    }
    if (cacheData.categoryPopupShow) {
      showFeeTypeModal();
    }
    if (cacheData.carNoPopupShow) {
      getCarNoLs(homeId.value);
      showCarNoModal();
    }
    if (cacheData.controlStatus) {
      Object.assign(controlStatus, cacheData.controlStatus)
    }
    sessionStorage.removeItem("payOrgOperation");
  }
};

onMounted(async () => {
  initDetails();
  optionsData.value = await getPopCostType(homeId.value);
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderEle :title="isEdit ? '编辑支出' : '支出记录'" />
    </template>
    <template #default>
      <div class="pay-details-box" v-if="!noPermission">
        <PayPriceInput :color="applyInfo.status === ExpenseStatus.VOIDED ? 'red' : 'green'" :HasBtn="isEdit"
          @onAiRecoSuccess="aiRecoSuccess">
          <Field v-if="isEdit" class="form-item-pay" v-model="applyInfo.price.value"
            :formatter="formatPriceToCommaStyle" placeholder="0.00" type="number" />
          <div class="form-item-pay" :class="{
            'state-nullify': applyInfo.status === ExpenseStatus.CANCEL,
          }" v-else>
            {{ FormatPriceNum(applyInfo.price.value, true) }}
          </div>
        </PayPriceInput>
        <div class="price-form-aux-box"></div>
        <!-- 支出 -->
        <BaseItem label="支出" iconName="icon-pay-human">
          <div>{{ applyInfo.name.value }}</div>
        </BaseItem>
        <!-- 费用类型 -->
        <BaseItem label="分类" iconName="icon-pay-class" :isHaveRArrow="isEdit"
          @onHandle="isEdit ? showFeeTypeModal() : () => { }">
          <div @click.stop="isEdit ? showFeeTypeModal() : () => { }">
            {{
              applyInfo.feeType.value +
              (applyInfo.secFeeType.value
                ? ` - ${applyInfo.secFeeType.value}`
                : "")
            }}
          </div>
        </BaseItem>
        <!-- 主体 -->
        <BaseItem label="组织" iconName="icon-pay-org">
          <div>{{ applyInfo.homeName.value }}</div>
        </BaseItem>
        <!-- 委托 -->
        <!-- <BaseItem
          v-if="
            ![UserIdentity.SUPER_ADMIN, UserIdentity.ADMIN].includes(
              applyInfo.identifyType
            )
          "
          label="委托"
          iconName="icon-pay-human"
        >
          <Field
            v-model="applyInfo.consigner"
            autocomplete="off"
            placeholder="请输入"
          />
        </BaseItem> -->
        <ConsignerHistory v-if="isStaff || applyInfo.identifyType === 4" label="委托" @onSelectClient="changeClient">
          <Field v-if="isEdit" v-model="applyInfo.client.value" autocomplete="off" placeholder="请输入(选填)" maxlength="30" />
          <div v-else>
            {{ applyInfo.client.value }}
          </div>
        </ConsignerHistory>

        <!-- 车牌号 -->
        <BaseItem v-if="isCarType" iconName="icon-pay-car" label="车牌号" :isHaveRArrow="isEdit"
          @onHandle="isEdit ? showCarNoModal() : () => { }">
          <div @click.stop="isEdit ? showCarNoModal() : () => { }">
            {{ applyInfo.carNo }}
          </div>
        </BaseItem>
        <!-- 车辆维保时间 -->
        <BaseItem v-if="[1, 2, 3].includes(applyInfo.expenseDetailId)" iconName="icon-pay-time" :label="applyInfo.expenseDetailId === 1
            ? '保险到期时间'
            : applyInfo.expenseDetailId === 2
              ? '国检到期时间'
              : '下次保养时间'
          " :isHaveRArrow="isEdit" :isRequire="isEdit" @onHandle="isEdit ? showCarTimeSelect() : () => { }">
          <div @click.stop="isEdit ? showCarTimeSelect() : () => { }">
            {{
              applyInfo.wbCarTime
                ? dayjs(applyInfo.wbCarTime * 1000).format("YYYY-MM-DD")
                : ""
            }}
          </div>
        </BaseItem>
        <!-- 车辆维保公里数 -->
        <BaseItem iconName="icon-pay-desc" v-if="[3].includes(applyInfo.expenseDetailId)" label="下次保养里程(KM)">
          <div v-if="!isEdit">
            {{ applyInfo.carKm }}
          </div>
          <Field v-else v-model="applyInfo.carKm" placeholder="请输入" type="number" :formatter="carKmformatter">
          </Field>
        </BaseItem>
        <BaseItem label="时间" iconName="icon-pay-time" :isHaveRArrow="isEdit" :isRequire="isEdit"
          @onHandle="isEdit ? showTimeSelect(1) : () => { }">
          <div @click.stop="isEdit ? showTimeSelect(1) : () => { }">
            {{ dayjs(applyInfo.payTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </BaseItem>
        <!-- 日程选择 -->
        <BaseItem v-if="isScheduleType" iconName="icon-pay-link" label="日程" :isHaveRArrow="isEdit" :isRequire="isEdit"
          @onHandle="showScheduleSelect">
          <div @click.stop="showScheduleSelect">
            {{ applyInfo.scheduleTitle }}
          </div>
        </BaseItem>

        <!-- <BaseItem v-if="applyInfo.status!==1" :label="t('base.reviewerTxt')">
          <div>{{ applyInfo.auditIdentifyName }}</div>
        </BaseItem> -->
        <BaseItem v-if="!isEdit" iconName="icon-pay-status" label="状态">
          <div :style="{ color: statusToNum[applyInfo.status]?.color }">
            {{ statusToNum[applyInfo.status]?.label }}
          </div>
        </BaseItem>
        <!-- 操作 -->
        <BaseItem v-if="applyInfo.status !== ExpenseStatus.PENDING && !isEdit"
          :label="applyInfo.status === ExpenseStatus.VOIDED ? '操作' : '审核'" iconName="icon-pay-human">
          <div>{{ applyInfo.auditIdentifyName }}</div>
        </BaseItem>
        <template v-if="!isEdit">
          <!-- 审核不通过原因 -->
          <BaseItem label="原因" labelFixed="start" iconName="reject-reson" v-if="
            applyInfo.status === ExpenseStatus.EXPENDED && applyInfo.reason
          ">
            <TextEllipsis :content="applyInfo.reason" rows="3" expand-text="展开" collapse-text="收起" />
          </BaseItem>
          <!-- 申请作废原因 -->
          <BaseItem label="原因" labelFixed="start" iconName="reject-reson" v-if="
            applyInfo.status === ExpenseStatus.APPLYTOCANCEL &&
            applyInfo.modifyResult
          ">
            <TextEllipsis :content="applyInfo.modifyResult" rows="3" expand-text="展开" collapse-text=" 收起" />
          </BaseItem>
        </template>
        <!-- 备注 -->
        <BaseItem label="备注" labelFixed="start" class="custom-ellipsis-item-class" iconName="icon-pay-desc"
          v-if="isShowDesc">
          <Field v-if="isEdit" type="textarea" :rows="1" :autosize="{ minHeight: 16 }" class="staff-record-desc"
            v-model="applyInfo.desc" placeholder="请输入(选填)" maxlength="100" />
          <TextEllipsis v-else :content="applyInfo.desc" rows="3">
            <template #action="{ expanded }">
              <span class="text-ellipsis-visibilty-action" :data-content="expanded ? '收起' : '展开'">
                {{ expanded ? "收起" : "展开" }}
              </span>
            </template>
          </TextEllipsis>
        </BaseItem>

        <div v-if="!isEdit" class="mpicture-info-item">
          <ItemIconLabel label="照片" iconName="icon-pay-picture" />
          <div class="mpicture-info-img hk-flex">
            <img loading="lazy" v-for="(item, index) in applyInfo.photo" :key="index" :src="item + '&spec=large&org=record'" @click="showPreviewImage(index)" />
          </div>
        </div>
        <div v-else class="form-upload-img-box">
          <ItemIconLabel label="照片(必填)" iconName="icon-pay-picture" />
          <div class="form-upload-img pay-dtl-mt-16">
            <UploadImg ref="uploadImgRef" :maxCount="6" :fileValues="fileList" @onChangeIsLength="changeIsLength" />
          </div>
        </div>
        <div class="footer-aux-btmbox"></div>
        <template v-if="!isEdit">
          <!-- 老板可执行的操作 -->
          <HandleOther v-if="isAdmin" :applyInfo="applyInfo" @onUpdataApplyInfo="getApplyDetails"
            @onComeBack="comeback" />

          <!-- 管家可以执行的操作 -->
          <template v-if="isHk">
            <HandleMySelf v-if="isStaffMySelf" :applyInfo="applyInfo" @onComeBack="comeback" @onChangeEdit="toEdit"
              @onUpdataApplyInfo="getApplyDetails" />
            <HandleOther v-else :applyInfo="applyInfo" @onUpdataApplyInfo="getApplyDetails" @onComeBack="comeback" />
          </template>

          <!-- 员工可以执行的操作 -->
          <template v-if="isStaff">
            <HandleMySelf :applyInfo="applyInfo" @onComeBack="comeback" @onChangeEdit="toEdit"
              @onUpdataApplyInfo="getApplyDetails" />
          </template>
        </template>
        <div class="footer-btn-box" v-else>
          <BtmSingleBtn :disable="btnDisable" :loading="saveLoading" handleTxt="保存" @onHandle="confirmSave" />
        </div>
      </div>

      <div v-else>
        <HkEmpty tips="无查看权限" />
      </div>
      <DateSelect ref="carTimeSelectRef" :maxLimit="new Date(currentYear + 10, 12, 31)"
        @onChangeVal="changeCarTimeVal" />
      <TimeSelect ref="timeSelectRef" @onChangeVal="changeTimeVal" />
      <!-- <FeeTypePop
        ref="feeTypePopRef"
        :title="t('base.selectFeeTpTxt')"
        :data="optionsData"
        @onChange="changeSelect"
      /> -->
      <PreviewImage ref="previewImgRef" :imageList="applyInfo.photo" />
      <!-- <FeeTypePop
        ref="feeSecTypePopRef"
        title="分类明细"
        :data="optionsSecData"
        @onChange="changeSecSelect"
      /> -->

      <!-- 分类选择 -->
      <PopupSelect ref="feeTypePopRef" type="category" :categoryOptions="optionsData" :screenVal="{
        text: '',
        value: applyInfo.expenseDetailId
          ? +applyInfo.expenseDetailId
          : applyInfo.expenseTypeId
            ? +applyInfo.expenseTypeId
            : 0,
      }" @update:screenVal="changeCostTp" title="选择分类" :show-btn="false">
        <template v-if="!isStaff" #title>
          <div class="add-feetype-title-box">
            <div class="add-feetype-box" @click="handleAddFeeType">
              <img src="@/assets/images/handle-add-icon.png" alt="right" />
              <p>新增</p>
            </div>
            选择分类
            <div />
          </div>
        </template>
      </PopupSelect>

      <!-- 车牌 -->
      <PopupSelect ref="carNoPopRef" type="list" :categoryOptions="carNoOptions" :screenVal="{
        text: '',
        value: applyInfo.carNoId ? +applyInfo.carNoId : 0,
      }" @update:screenVal="changeCarSelect" title="选择车牌" default-img="car" :show-btn="false">
        <template #customIcon>
          <img src="@/assets/images/ask-for-leave.png" alt=""></img>
        </template>
        <template v-if="carPermission" #title>
          <div class="add-feetype-title-box">
            <div class="add-feetype-box" @click="handleAddCarType">
              <img src="@/assets/images/handle-add-icon.png" alt="right" />
              <p>新增</p>
            </div>
            选择车牌
            <div />
          </div>
        </template>
      </PopupSelect>
      <!-- 日程选择 -->
      <Popup :show="schedulePopupShow" @close="schedulePopupShow = false" contentClass="pay-schedule-popup-content"
        height="75vh">
        <template #title>
          <div class="custom-popup-title">
            <SvgIcon size="16" iconClass="time-select-l" @click="preTime" />
            <div class="pay-schedule-popup-time">
              {{ dayjs(applyInfo.payTime * 1000).format("YYYY-MM-DD") }}
            </div>
            <SvgIcon :class="{
              disabled: disabledNextTime,
            }" size="16" iconClass="time-select-r" @click="nextTime" />
          </div>
        </template>
        <ScheduleItem v-for="item in scheduleOptions" :key="item.id" :data="item" @click="handleClickSchedule(item)"
          :show-badge="false" />
        <div v-show="scheduleOptions.length === 0" class="empty-box">
          <img src="@/assets/images/empty.png" alt="empty" />
          <div>暂无可关联日程</div>
        </div>
        <div v-show="fetchScheduleLoading" class="loading-box">
          <img src="@/assets/images/page-loading.gif" alt="loading" />
        </div>
      </Popup>
      <!-- <FeeTypePop
        ref="carNoPopRef"
        title="车牌号"
        :data="carNoOptions"
        @onChange="changeCarSelect"
      /> -->
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
@use "@/assets/css/payDetails.scss";

.pay-details-box {
  .price-form-aux-box {
    height: 20px;
  }

  .pay-dtl-mt-16 {
    margin-top: 16px;
  }

  .details-link-txt {
    font-size: 14px;
    line-height: 14px;
    color: #6794f4;
  }
}

.zuofei-info-desc {
  max-width: 234px;
  font-size: 14px;
  color: #fff;
  font-weight: 400;
  line-height: 20px;
  padding: 12px;
}

.zuofei-info-value {
  white-space: nowrap;

  span {
    margin-left: 4px;
  }
}

.zuofei-info-icon {
  width: 14px;
  height: 14px;
  margin-left: 4px;
  display: block;
}

.updata-staff-box {
  .van-field {
    &.staff-record-desc {
      .van-field__control {
        text-align: left;
      }
    }
  }
}

.custom-ellipsis-item-class {
  .bi-value {
    position: relative;
  }

  .van-text-ellipsis__action {
    color: transparent;

    .text-ellipsis-visibilty-action::after {
      content: attr(data-content);
      color: var(--van-text-ellipsis-action-color);
      position: absolute;
      bottom: 0;
      right: 0;
    }
  }
}

.custom-popup-title {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-left: 24px;

  .disabled {
    color: #c2c2c2;
  }
}

.pay-schedule-popup-time {
  width: 100px;
  text-align: center;
}

.pay-schedule-popup-content {
  position: relative;

  .loading-box {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;

    >img {
      width: 50px;
      height: 50px;
    }
  }

  .empty-box {
    position: absolute;
    top: 40%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 10px;
    margin-bottom: 20px;

    img {
      width: 100px;
    }

    div {
      font-size: 14px;
      font-weight: 500;
    }
  }
}

.add-feetype-title-box {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 26px;
  font-size: 14px;
  font-weight: 500;
  gap: 10px;

  .add-feetype-box {
    display: flex;
    gap: 5px;
    justify-content: center;
    align-items: center;
    color: #fcb056;

    >img {
      width: 18px;
      height: 18px;
    }
  }
}
</style>
