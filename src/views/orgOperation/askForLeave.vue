<script lang="ts" setup>
import { ref, reactive, onMounted, computed, watchEffect } from "vue";
import { formatPrice } from "@/utils/formatterUtils";
import { useFeeType } from "@/hooks/useFeeType";
import { Field, RadioGroup, Radio } from "vant";
import { askForLeaveTp, askForLeaveTpMap } from "@/global/pageConfig";
import { addLeaveApi, leaveListAPi } from "@/api/leave";
import { dealToServeTime, FormatTime } from "@/utils";
import dayjs from "dayjs";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { PopupSelect } from "@/components/Popup";
import { useOrgOperation } from "@/views/orgOperation";
import BaseItem from "@/components/BaseItem.vue";
import FeeTypePop from "@/components/FeeTypePop.vue";
import PayPriceInput from "@/components/PayPriceInput.vue";
import { HourRange } from "@/components/TimeSelect";
import ReportItem from "@/components/ReportItem.vue";

const props = withDefaults(
  defineProps<{
    userInfo: any;
  }>(),
  {
    userInfo: () => ({}),
  }
);

const startTimeSelectRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const hoursSelectRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const formData = reactive({
  money: "",
  startTime: "",
  endTime: "" as any,
  askForLeaveDate: "",
  leaveTxt: "",
  leaveId: "",
  consigner: "",
  consignerId: "",
  desc: "",
  curTime: new Date().getTime(),
});

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
});

const { setOrgOperationCache } = useOrgOperation();

const showTimeTxt = computed(() => {
  if (formData.startTime && formData.endTime) {
    if (doType.value === 1) {
      const date1 = dayjs(`${formData.startTime}`);
      const date2 = dayjs(`${formData.endTime}`);
      const daysDiff = date2.diff(date1, "day") + 1;
      return daysDiff + "天";
    } else {
      return (
        Number(formData.endTime[1].split(":")[0]) -
        Number(formData.endTime[0].split(":")[0]) +
        "时"
      );
    }
  } else {
    return "0";
  }
});

const btnDisable = computed(() => {
  return (
    !!formData.startTime &&
    !!formData.endTime &&
    !!formData.leaveTxt &&
    !!formData.consignerId
  );
});
const leaveData = [{ list: askForLeaveTp }];
const doType = ref<number>(1); // 1 天 2 小时
const downRefreshRef = ref<any>(null);
const saveLoading = ref<boolean>(false);
const { hkMessage } = useHkToast();
const { comeback, pushName } = usePageRoute();
const dataList = ref<any>([]);
// 支出分类
const {
  feeTypePopRef,
  consignerPopRef,
  consignerData,
  showFeeTypeModal,
  showConsignerModal,
  getGroupManager,
} = useFeeType();

const showTimeSelect = (tp: number) => {
  if (tp === 1) {
    startTimeSelectRef.value.taggleVisible();
  } else if (tp === 2) {
    endTimeSelectRef.value.taggleVisible();
  } else if (tp === 3) {
    dateSelectRef.value.taggleVisible();
  } else {
    hoursSelectRef.value.taggleVisible();
  }
};
const compareDates = (startTime: string, endTime: string) => {
  const d1 = dayjs(startTime);
  const d2 = dayjs(endTime);

  if (!d1.isValid() || !d2.isValid()) {
    hkMessage("无效的日期格式");
  }
  const diff = d2.diff(d1, "day");
  if (diff < 0) {
    return false;
  }
  return true;
};
const changeStartVal = (date: string[]) => {
  if (formData.endTime) {
    if (!compareDates(`${date[0]}-${date[1]}-${date[2]}`, formData.endTime)) {
      hkMessage("开始时间不能大于结束时间");
      return;
    }
  }
  formData.startTime = `${date[0]}-${date[1]}-${date[2]}`;
};
const changeEndVal = (date: string[]) => {
  if (formData.startTime) {
    if (!compareDates(formData.startTime, `${date[0]}-${date[1]}-${date[2]}`)) {
      hkMessage("开始时间不能大于结束时间");
      return;
    }
  }
  formData.endTime = `${date[0]}-${date[1]}-${date[2]}`;
};
const changeDateVal = (date: string[]) => {
  formData.startTime = `${date[0]}-${date[1]}-${date[2]}`;
};
const changHoursVal = (data: any) => {
  console.log("------changHoursVal-----", data);
  if (Number(data[1]) < Number(data[0])) {
    hkMessage("开始时间不能大于结束时间");
    return;
  }
  if (Number(data[1]) === Number(data[0])) {
    hkMessage("请假时间必须大于0");
    return;
  }
  formData.endTime = data.map((item: any) => `${item}:00`);
};
const clearTimeData = () => {
  formData.startTime = "";
  formData.endTime = "";
};
const selectTime = async (time: string) => {
  formData.curTime = new Date(time).getTime();
  pagination.page = 1;
  getList();
};
// 选择委托人
const changeConsigner = (val: any) => {
  formData.consigner = val.text;
  formData.consignerId = val.value;
};
// 分类
const changeSelect = (val: any) => {
  formData.leaveTxt = val.text;
  formData.leaveId = val.value;
};

const changeDo = (key: number) => {
  doType.value = key;
};

const initData = () => {
  formData.startTime = "";
  formData.endTime = "";
  formData.askForLeaveDate = "";
  formData.leaveTxt = "";
  formData.leaveId = "";
  formData.consigner = "";
  formData.consignerId = "";
  formData.desc = "";
};

const submit = () => {
  const params: any = {
    typ: doType.value === 1 ? 1 : 0,
    clientId: formData.consignerId,
    leaveTyp: formData.leaveId,
    remark: formData.desc,
  };
  if (doType.value === 1) {
    params.startTime = dealToServeTime(formData.startTime + " 00:00:00");
    params.endTime = dealToServeTime(formData.endTime + " 23:59:59");
  } else {
    params.startTime = dealToServeTime(
      `${formData.startTime} ${formData.endTime[0]}`
    );
    params.endTime = dealToServeTime(
      `${formData.startTime} ${formData.endTime[1]}`
    );
  }
  saveLoading.value = true;
  addLeaveApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("提交请假申请成功");
        getList();
        initData();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
// watchEffect(()=>{
//   if(doType.value===1){

//   }
// })

const getList = () => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    selectTime: Math.floor(pagination.curTime / 1000),
    typ: 0,
  };
  leaveListAPi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          ...item,
          title: (askForLeaveTpMap as any)[item.leaveTyp] + "申请",
          state: item.status,
          clockTime: item.typ === 1 ? item.days : item.hour,
          by: item.name,
          status: item.status,
          time: item.applicationTime,
        }));
        if (params.page === 1) {
          dataList.value = arr;
        } else {
          dataList.value.push(...arr);
        }
        pagination.total = res.data.total;
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
    });
};

const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};

const gotoPage = (data: any) => {
  setOrgOperationCache({ type: 2 });
  pushName("ImpLeaveDetails", {
    id: data.id,
    tp: 1,
  });
};

onMounted(() => {
  getGroupManager(props.userInfo.homeId, 1);
  getList();
});
</script>

<template>
  <div class="ask-for-leave">
    <div class="aforl-form-box">
      <PayPriceInput color="blue">
        <div class="form-item-pay">{{ showTimeTxt }}</div>
      </PayPriceInput>
      <div class="aforl-form-aux-box"></div>
      <!-- 请假类型 -->
      <BaseItem label="请假类型" iconName="icon-pay-time">
        <RadioGroup
          v-model="doType"
          @change="clearTimeData"
          class="hk-radio-box"
          direction="horizontal"
          shape="dot"
        >
          <Radio :name="1">天</Radio>
          <Radio :name="2">小时</Radio>
        </RadioGroup>
      </BaseItem>
      <template v-if="doType === 1">
        <!-- 开始时间 -->
        <BaseItem
          label="开始时间"
          iconName="icon-pay-time"
          :isHaveRArrow="true"
          @onHandle="showTimeSelect(1)"
        >
          <div @click.stop="showTimeSelect(1)">{{ formData.startTime }}</div>
        </BaseItem>
        <!-- 结束时间 -->
        <BaseItem
          label="结束时间"
          iconName="icon-pay-time"
          :isHaveRArrow="true"
          @onHandle="showTimeSelect(2)"
        >
          <div @click.stop="showTimeSelect(2)">{{ formData.endTime }}</div>
        </BaseItem>
      </template>
      <template v-else>
        <!-- 请假日期 -->
        <BaseItem
          label="请假日期"
          iconName="icon-pay-time"
          :isHaveRArrow="true"
          @onHandle="showTimeSelect(3)"
        >
          <div @click.stop="showTimeSelect(3)">{{ formData.startTime }}</div>
        </BaseItem>
        <!-- 请假时间 -->
        <BaseItem
          label="请假时间"
          iconName="icon-pay-time"
          :isHaveRArrow="true"
          @onHandle="showTimeSelect(4)"
        >
          <div @click.stop="showTimeSelect(4)">
            {{ formData.endTime ? formData.endTime?.join?.(" - ") : "" }}
          </div>
        </BaseItem>
      </template>
      <!-- 费用类型 -->
      <BaseItem
        label="分类"
        iconName="icon-pay-class"
        :isHaveRArrow="true"
        @onHandle="showFeeTypeModal"
      >
        <div @click.stop="showFeeTypeModal">{{ formData.leaveTxt }}</div>
      </BaseItem>
      <!-- 审核 -->
      <BaseItem
        label="审核"
        iconName="icon-pay-human"
        :isHaveRArrow="true"
        @onHandle="showConsignerModal(true)"
      >
        <div @click.stop="showConsignerModal(true)">
          {{ formData.consigner }}
        </div>
      </BaseItem>
      <BaseItem label="事由" iconName="icon-pay-desc">
        <Field v-model="formData.desc" placeholder="请输入" maxlength="100" />
      </BaseItem>
    </div>
    <div class="aforl-apply-div">
      <BtmSingleBtn
        :loading="saveLoading"
        :disable="btnDisable"
        handleTxt="申请"
        @onHandle="submit"
      />
    </div>
    <div class="aforl-ls-screen hk-flex hk-items-center hk-jbetween">
      <div class="aforl-ls-screen-l">申请记录</div>
      <MonthSelect
        @onTimeChange="selectTime"
        :value="pagination.curTime"
        :dateType="2"
        iconColor="#0D0D0D"
      />
    </div>
    <div class="aforl-list-box b-portion-Refresh-box">
      <DownRefresh
        ref="downRefreshRef"
        :dataList="dataList"
        :pagination="pagination"
        @onRefresh="refreshList"
        @onLoad="loadMoreData"
      >
        <template #default="{ data }">
          <ReportItem :data="data" :type="3" @click="gotoPage(data)">
            <span>
              {{ data.typ === 1 ? `${data.days}天` : `${data.hour}时` }}
            </span>
          </ReportItem>
        </template>
      </DownRefresh>
    </div>
    <DateSelect
      ref="startTimeSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="changeStartVal"
    />
    <DateSelect
      ref="endTimeSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="changeEndVal"
    />
    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="changeDateVal"
    />
    <HourRange ref="hoursSelectRef" @onChangeVal="changHoursVal" />
    <!-- 分类 -->
    <PopupSelect
      ref="feeTypePopRef"
      type="list"
      :categoryOptions="leaveData"
      :screenVal="{ text: '', value: formData.leaveId ? +formData.leaveId : 0 }"
      @update:screenVal="changeSelect"
      :show-btn="false"
    >
    </PopupSelect>
    <!-- 主管 -->
    <PopupSelect
      ref="consignerPopRef"
      type="list"
      :categoryOptions="consignerData"
      :screenVal="{
        text: '',
        value: formData.consignerId ? +formData.consignerId : 0,
      }"
      @update:screenVal="changeConsigner"
      default-img="user"
      :show-btn="false"
    >
      <template #popupBtn><div></div></template>
    </PopupSelect>
  </div>
</template>

<style lang="scss">
.ask-for-leave {
  .aforl-form-box {
    padding: 36px 0 0 $form-item-pl;
  }
  .aforl-form-aux-box {
    height: 20px;
  }
  .aforl-apply-div {
    padding-top: 36px;
    padding-bottom: 40px;
  }
  .aforl-ls-screen {
    padding: 0 14px 10px;
    .aforl-ls-screen-l {
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      color: #0d0d0d;
    }
  }
  .aforl-list-box {
    padding-left: 14px;
  }
  .month-select-box {
    .month-select-value {
      color: #0d0d0d;
      font-size: 13px;
    }
  }
}
</style>
