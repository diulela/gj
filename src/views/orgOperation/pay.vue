<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { Field, Loading } from "vant";
import { formatPriceToCommaStyle, commaStyleToNumber } from "@/utils/formatterUtils";
import { FormatPriceNum } from "@/utils";
import { useFeeType } from "@/hooks/useFeeType";
import BaseItem from "@/components/BaseItem.vue";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { dealToServeTime } from "@/utils";
import { addPayRecordApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import PayPriceInput from "@/components/PayPriceInput.vue";
import { PopupSelect, Popup } from "@/components/Popup";
import { baseImgUrl } from "@/api/config";
import { usePromise } from "@/hooks/usePromise";
import OrgLabel from "@/components/orgLabel.vue";
import ConsignerHistory from "@/components/ConsignerHistory.vue";
import ScheduleItem from "@/views/schedule/scheduleItem.vue";
import dayjs from "dayjs";

const props = withDefaults(
  defineProps<{
    userInfo: any;
  }>(),
  {
    userInfo: () => ({}),
  }
);

const { hkMessage } = useHkToast();
const { comeback, pushName } = usePageRoute();
const { isStaff, carPermission } = usePromise();

const formData = reactive({
  payMoney: "",
  formatPayMoney: "",
  gasType: "",
  gasSecType: "",
  gasId: "",
  gasSecId: "",
  consigner: "",
  payTime: dayjs().format("YYYY-MM-DD HH:mm"),
  desc: "",

  carNo: "",
  carNoId: "",
  carTime: "",
  carKm: "",

  scheduleId: 0,
  scheduleTitle: "",
});

const descArr = ref<{ key: number; value: string }[]>([])

const controlStatus = reactive({
  type: 0, // 控制费用类型 0 普通类型 1 车辆维保 2 日程
  carSecTp: 0, // 车辆维保二级分类控制 1 保险 2 国检 3 保养 4 维修
});
const isCarType = computed(() => controlStatus.type === 1);
const isScheduleType = computed(() => controlStatus.type === 2);

const saveLoading = ref<boolean>(false);
const btnDisable = computed(() => {
  let baseStatus =
    !!formData.gasType &&
    !!formData.payTime &&
    fileIsRight.value;
  if (isCarType.value) {
    baseStatus = baseStatus && !!formData.carNoId && !!formData.gasSecId;
  } else {
    baseStatus = baseStatus && !!formData.payMoney &&
      commaStyleToNumber(formData.payMoney) > 0
  }
  if (isScheduleType.value) {
    baseStatus = baseStatus && !!formData.scheduleId;
  }
  if ([1, 2, 3].includes(controlStatus.carSecTp)) {
    baseStatus = baseStatus && !!formData.carTime;
  }
  // if (isStaff.value) {
  //   baseStatus = baseStatus && !!formData.consigner;
  // }
  return baseStatus;
});
const carKmformatter = (value: string) => {
  const res = value.replace(/[^0-9.,]/g, "")
  let [num, unit] = res.split(".")
  if (num.length > 9) {
    num = num.slice(0, 9)
  }
  if (unit?.length > 2) {
    num = num.slice(0, 2)
  }
  return num + (unit ? "." + unit : "")
};
const consignerHistoryRef = ref<any>(null);
// 时间选择器
const carTimeSelectRef = ref<any>(null);
// 日程选择器
const schedulePopupShow = ref<any>(false);
const timeSelectRef = ref<any>(null);
const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const currentMonth = currentDate.getMonth();
const currentDay = currentDate.getDate();
const currentHours = currentDate.getHours();
const currentMinutes = currentDate.getMinutes();
// 图片
const uploadImgRef = ref<any>(null);
const fileList = ref<any[]>([]);
const fileIsRight = ref<boolean>(false);

// 支出分类
const {
  feeTypePopRef,
  carNoRef,
  optionsData,
  carNoOptions,
  scheduleOptions,
  fetchScheduleLoading,
  showFeeTypeModal,
  getCarNoLs,
  showCarNoModal,
  getScheduleLs,
} = useFeeType();

const showTimeSelect = () => {
  timeSelectRef.value.taggleVisible();
};
const showCarTimeSelect = () => {
  carTimeSelectRef.value.taggleVisible();
};
const changeTimeVal = (date: string[], time: string[]) => {
  formData.payTime = `${date[0]}-${date[1]}-${date[2]} ${time[0]}:${time[1]}`;
  if (isScheduleType.value) {
    getScheduleLs(formData.payTime);
  }
};
const changeCarTimeVal = (date: string[]) => {
  formData.carTime = `${date[0]}-${date[1]}-${date[2]}`;
};

const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};

const showScheduleSelect = () => {
  schedulePopupShow.value = true;
};

const handleClickSchedule = (item: any) => {
  formData.scheduleId = item.value;
  formData.scheduleTitle = item.text;
  schedulePopupShow.value = false;
}

// AI识别
let identifyNum: number = 0;
const delFile = (data: any) => {
  let money = formData.payMoney ? commaStyleToNumber(formData.payMoney) : 0;
  money = money - (data?.price || 0);
  formData.payMoney = money < 0 ? "0" : money + "";
  // identifyNum -= (data?.resNum || 0);
  // if(data.timeId){
  //   const idx = descArr.value.findIndex(item => item.key === data.timeId)
  //   if(idx > -1){
  //     descArr.value.splice(idx, 1)
  //   }
  // }
};
const aiRecoSuccess = (data: { url: string; res: { remark: string; price: number }[] }) => {
  const totalPrice = data.res.reduce((sum, { price }) => sum + (Number(price) || 0), 0);
  const timeId = Date.now()
  uploadImgRef.value?.addImgFile([
    {
      url: baseImgUrl + data.url,
      baseUrl: data.url,
      price: totalPrice,
      resNum: data.res.length,
      timeId
    },
  ]);
  const money = formData.payMoney ? commaStyleToNumber(formData.payMoney) : 0;
  formData.payMoney = money + totalPrice + "";
  let desc = ''
  data.res.forEach(item => {
    identifyNum += 1;
    desc += `票据${identifyNum}： 商店：${item.remark}，金额：${FormatPriceNum(item.price)}；\n`;
  })
  formData.desc = formData.desc ? formData.desc + '\n' + desc : formData.desc + desc;
  changeIsLength(true);
};

// 选择分类
const changeCostTp = (val: any) => {
  console.log("-----changeCostTp-----", val);
  if (val.fValue) {
    formData.gasType = val.fText;
    formData.gasId = val.fValue;
    formData.gasSecType = val.text;
    formData.gasSecId = val.value;
  } else {
    formData.gasType = val.text;
    formData.gasId = val.value;
    formData.gasSecType = "";
    formData.gasSecId = "";
  }
  // 车辆部分相关操作
  formData.carNo = "";
  formData.carNoId = "";
  formData.carTime = "";
  formData.carKm = "";
  controlStatus.carSecTp = 0;
  // 日程关联相关操作
  formData.scheduleId = 0;
  formData.scheduleTitle = "";

  controlStatus.type = val.fTyp;
  if (val.fTyp === 1) {
    controlStatus.carSecTp = val.value;
    getCarNoLs();
  } else if (val.typ === 2) {
    controlStatus.type = val.typ;
    getScheduleLs(formData.payTime);
  }
};
// 选择委托人
const changeClient = (val: string) => {
  formData.consigner = val;
};
// 选择车牌
const changeCarNo = (val: any) => {
  formData.carNo = val.text;
  formData.carNoId = val.value;
};
// 提交支出
const confirmSave = () => {
  const arr: any[] = [];
  saveLoading.value = true;
  const pathArr: string[] = uploadImgRef.value?.getValues();
  addPayRecord(pathArr);
};

const addPayRecord = (pathArr: string[]) => {
  const params: any = {
    amount: commaStyleToNumber(formData.payMoney),
    expenseTypeId: +formData.gasId,
    remark: formData.desc,
    payTime: dealToServeTime(formData.payTime),
    expenseDetailId: formData.gasSecId || 0,
    photos: pathArr,
    scheduleId: formData.scheduleId || 0,
  };
  // const descAll = descArr.value.map((item, index)=>`照片${index+1}\n${item.value}\n`).join('')
  // params.remark = formData.desc ? formData.desc + '\n' + descAll : descAll
  if (controlStatus.type === 1) {
    params.carId = formData.carNoId;
    if (controlStatus.carSecTp !== 4) {
      params.carTime = Math.floor(new Date(formData.carTime).getTime() / 1000);
    }
    if (controlStatus.carSecTp === 3) {
      params.carKilometers = formData.carKm;
    }
  }
  if (isStaff.value) {
    params.client = formData.consigner;
  }
  addPayRecordApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("支出成功");
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const preTime = () => {
  formData.payTime = dayjs(formData.payTime).add(-1, 'day').format('YYYY-MM-DD HH:mm')
  getScheduleLs(formData.payTime);
}
const disabledNextTime = computed(() => {
  return !dayjs(formData.payTime).isBefore(
    dayjs().format("YYYY-MM-DD")
  );
});
const nextTime = () => {
  if (disabledNextTime.value) {
    return;
  }
  formData.payTime = dayjs(formData.payTime).add(1, 'day').format('YYYY-MM-DD HH:mm')
  getScheduleLs(formData.payTime);
}

const handleCache = (data: {
  categoryPopupShow?: boolean;
  isEdit?: boolean;
  carNoPopupShow?: boolean;
} = {}) => {
  const pathArr: string[] = uploadImgRef.value?.getValues();
  sessionStorage.setItem('payOrgOperation', JSON.stringify({
    formData,
    categoryPopupShow: !!data.categoryPopupShow,
    carNoPopupShow: !!data.carNoPopupShow,
    fileList: pathArr,
    controlStatus
  }))
}

const parseCache = () => {
  const cacheData = JSON.parse(sessionStorage.getItem('payOrgOperation') || '{}')
  if (cacheData) {
    Object.assign(formData, cacheData.formData)
    if (cacheData.fileList && cacheData.fileList.length) {
      const _fileList = cacheData.fileList.map((item: string) => ({
        url: baseImgUrl + item,
        baseUrl: item,
      }))
      fileList.value = _fileList
      fileIsRight.value = true
    }
    if (cacheData.categoryPopupShow) {
      showFeeTypeModal()
    }
    if (cacheData.carNoPopupShow) {
      getCarNoLs()
      showCarNoModal()
    }
    if (cacheData.controlStatus) {
      Object.assign(controlStatus, cacheData.controlStatus)
    }
    sessionStorage.removeItem('payOrgOperation')
  }
}

const handleAddFeeType = () => {
  handleCache({
    categoryPopupShow: true,
  });
  pushName('CostManage')
}
const handleAddCarType = () => {
  handleCache({
    carNoPopupShow: true,
  });
  pushName("CarManage");
};

const typeName = computed(() => {
  return formData.gasType + (formData.gasSecType ? ` - ${formData.gasSecType}` : "")
})

onMounted(() => {
  parseCache()
});
</script>

<template>
  <div class="org-oper-pay-box">
    <PayPriceInput color="green" :HasBtn="true" @onAiRecoSuccess="aiRecoSuccess">
      <Field class="form-item-pay" v-model="formData.payMoney" :formatter="formatPriceToCommaStyle" type="number"
        placeholder="0.00" />
    </PayPriceInput>
    <div class="org-oper-aux-box"></div>
    <!-- 费用类型 -->
    <BaseItem label="分类" iconName="icon-pay-class" :isHaveRArrow="true" @onHandle="showFeeTypeModal">
      <div @click.stop="showFeeTypeModal" :class="{'base-info-disabled-text': !typeName}">
        <template v-if="typeName">
          {{ typeName }}
        </template>
        <template v-else >
          请选择
        </template>
      </div>
    </BaseItem>
    <!-- 主体 -->
    <BaseItem label="组织" iconName="icon-pay-org">
      <div class="hk-one-line">
        {{ userInfo.homeName }}
      </div>
    </BaseItem>
    <!-- 委托 -->
    <ConsignerHistory v-if="isStaff" ref="consignerHistoryRef" label="委托" :searchVal="formData.consigner"
      @onSelectClient="changeClient">
      <Field v-model="formData.consigner" autocomplete="off" placeholder="请输入(选填)" maxlength="30" />
    </ConsignerHistory>
    <!-- 车牌号 -->
    <BaseItem v-if="isCarType" iconName="icon-pay-desc" label="车牌号" :isHaveRArrow="true" :isRequire="true"
      @onHandle="showCarNoModal">
      <div @click.stop="showCarNoModal">{{ formData.carNo }}</div>
    </BaseItem>
    <!-- 保险到期时间/国检到期时间/下次保养时间 -->
    <BaseItem v-if="[1, 2, 3].includes(controlStatus.carSecTp)" iconName="icon-pay-time" :label="controlStatus.carSecTp === 1
      ? '保险到期时间'
      : controlStatus.carSecTp === 2
        ? '国检到期时间'
        : '下次保养时间'
      " :isHaveRArrow="true" :isRequire="true" @onHandle="showCarTimeSelect">
      <div @click.stop="showCarTimeSelect">{{ formData.carTime }}</div>
    </BaseItem>
    <BaseItem iconName="icon-pay-desc" label="下次保养里程(KM)" v-if="controlStatus.carSecTp === 3">
      <Field v-model="formData.carKm" placeholder="请输入" :formatter="carKmformatter"></Field>
    </BaseItem>

    <!-- 支出时间 -->
    <BaseItem label="时间" iconName="icon-pay-time" :isHaveRArrow="true" @onHandle="showTimeSelect">
      <div @click.stop="showTimeSelect">{{ formData.payTime }}</div>
    </BaseItem>
    <!-- 日程选择 -->
    <BaseItem v-if="isScheduleType" iconName="icon-pay-link" label="日程" :isHaveRArrow="true"
      @onHandle="showScheduleSelect">
      <div @click.stop="showScheduleSelect">{{ formData.scheduleTitle }}</div>
    </BaseItem>
    <!-- 备注 -->
    <BaseItem label="备注" iconName="icon-pay-desc" labelFixed="start">
      <Field type="textarea" :rows="1" :autosize="{ minHeight: 16 }" v-model="formData.desc" placeholder="请输入(选填)"
        input-align="left" maxlength="200"/>
    </BaseItem>
    <BaseItem :label="`照片${index + 1}`" iconName="icon-pay-desc" labelFixed="start" v-for="(item, index) in descArr"
      :key="item.key">
      <Field type="textarea" :rows="1" :autosize="{ minHeight: 16 }" v-model="item.value" placeholder="请输入(选填)"
        input-align="left" maxlength="200"/>
    </BaseItem>
    <div class="form-upload-img-box">
      <ItemIconLabel label="照片(必填)" iconName="icon-pay-picture" />
      <div class="form-upload-img">
        <UploadImg ref="uploadImgRef" :fileValues="fileList" :maxCount="6" @onChangeIsLength="changeIsLength"
          @onDelFile="delFile" />
      </div>
    </div>
    <div class="footer-aux-btmbox"></div>
    <div class="footer-btn-box hk-flex">
      <BtmSingleBtn :loading="saveLoading" :disable="btnDisable" handleTxt="支出" @onHandle="confirmSave" />
    </div>
    <TimeSelect ref="timeSelectRef" :maxLimit="new Date(currentYear, currentMonth, currentDay)"
      :maxTimeLimit="[currentHours, currentMinutes]" @onChangeVal="changeTimeVal" />
    <DateSelect ref="carTimeSelectRef" :maxLimit="new Date(2037, 11, 31)" @onChangeVal="changeCarTimeVal" />
    <!-- 分类选择 -->
    <PopupSelect ref="feeTypePopRef" type="category" :categoryOptions="optionsData" title="选择分类" :screenVal="{
      text: '',
      value: formData.gasSecId
        ? +formData.gasSecId
        : formData.gasId
          ? +formData.gasId
          : 0,
    }" @update:screenVal="changeCostTp" :show-btn="false">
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
    <PopupSelect ref="carNoRef" type="list" :categoryOptions="carNoOptions" title="选择车牌" :screenVal="{
      text: '',
      value: formData.carNoId ? +formData.carNoId : 0,
    }" @update:screenVal="changeCarNo" default-img="car" :show-btn="false">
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
            {{ dayjs(formData.payTime).format('YYYY-MM-DD') }}
          </div>
          <SvgIcon :class="{
            'base-info-disabled-text': disabledNextTime,
          }" size="16" iconClass="time-select-r" @click="nextTime" />
        </div>
      </template>
      <ScheduleItem v-for="item in scheduleOptions" :key="item.id" :data="item" @click="handleClickSchedule(item)"
        :showBadge="false" />
      <div v-show="scheduleOptions.length === 0" class="empty-box">
        <img src="@/assets/images/empty.png" alt="empty" />
        <div>暂无可关联日程</div>
      </div>
      <div v-show="fetchScheduleLoading" class="loading-box">
        <img src="@/assets/images/page-loading.gif" alt="loading" />
      </div>
    </Popup>
  </div>
</template>

<style lang="scss">
.org-oper-pay-box {
  padding: 28px 0 0 $form-item-pl;

  .org-oper-aux-box {
    height: 13px;
  }

  .form-upload-img {
    margin-top: 20px;
  }

  .btm-single-btn {
    width: 138px;
  }
  .base-info-disabled-text {
    font-size: 13px;
    color: #c2c2c2;
  }
}

.custom-popup-title {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-left: 24px;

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
    gap: 4px;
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
