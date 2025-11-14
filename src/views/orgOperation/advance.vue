<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, reactive, computed, onMounted } from "vue";
import { Field, Loading } from "vant";
import { applyStaffLsApi, applyImprestApi } from "@/api/imprest";
import { useUserStore } from "@/stores/modules/user";
import { useHkToast } from "@/hooks/useHkToast";
import {
  formatPriceToCommaStyle,
  commaStyleToNumber,
} from "@/utils/formatterUtils";
import { useFeeType } from "@/hooks/useFeeType";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useOrgOperation } from "@/views/orgOperation";
import BaseItem from "@/components/BaseItem.vue";
import PayPriceInput from "@/components/PayPriceInput.vue";
import { PopupSelect } from "@/components/Popup";
import ReportItem from "@/components/ReportItem.vue";

const props = withDefaults(
  defineProps<{
    userInfo: any;
  }>(),
  {
    userInfo: () => ({}),
  }
);

const listLoading = ref(false);
const formData = reactive({
  money: "",
  desc: "",
  consignerId: "",
  consigner: "",
  curTime: new Date().getTime(),
});
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
});
const saveLoading = ref<boolean>(false);
const downRefreshRef = ref<any>(null);
const btnDisable = computed(() => {
  return !!formData.money && commaStyleToNumber(formData.money) > 0;
});
const userStore = useUserStore();
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const { setOrgOperationCache } = useOrgOperation();

// 支出分类
const {
  consignerPopRef,
  consignerData,
  shareholderList,
  getGroupManager,
  showConsignerModal,
} = useFeeType();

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
// 申请备用金提交
const submit = () => {
  saveLoading.value = true;
  applyImprestApi({
    homeId: userStore.userInfo.homeId,
    amount: commaStyleToNumber(formData.money),
    clientId: +formData.consignerId,
    remark: formData.desc,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("申请已提交");
        formData.desc = "";
        formData.money = "";
        changeConsigner({
          text: "",
          value: "",
        });
        userStore.setUserIdent();
        getList();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const dataList = ref<any>([]);
const getList = (cb?: any) => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    // selectTime: Math.floor(pagination.curTime / 1000),
    // selectTimeTyp: 2,
    homeId: userStore.userInfo.homeId,
    identifyId: userStore.userInfo.identifyId,
    startTime: dayjs(formData.curTime).startOf("month").unix(),
    endTime: dayjs(formData.curTime).endOf("month").unix(),
  };
  applyStaffLsApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item: any) => ({
          title: "申请备用金",
          status: item.status,
          pic: item.identifyAvatar,
          job: "",
          time: item.applicationTime,
          company: item.homeName,
          id: item.applicationId,
          homeId: item.homeId,
          amount: item.amount,
          currency: item.currency,
          by: item.identifyName,
          icon: item.icon,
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
      console.log("-------1111----");
      cb?.();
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
  setOrgOperationCache({ type: 3 });
  pushName("StaffImpDetails", {
    id: data.id,
    tp: 1,
    applyTp: data.typ,
  });
};
let timer = setTimeout(() => {
  listLoading.value = true;
  clearTimeout(timer);
}, 100);
onMounted(() => {
  getGroupManager(props.userInfo.homeId, 1);
  getList(() => {
    // 响应时间超过100ms显示loading，
    // 否则不显示loading
    listLoading.value = false;
    clearTimeout(timer);
  });
  userStore.putSurplusRes();
});
</script>

<template>
  <div class="org-oper-advce-box">
    <div class="advce-form-box">
      <PayPriceInput color="red">
        <Field
          class="form-item-pay"
          v-model="formData.money"
          :formatter="formatPriceToCommaStyle"
          type="number"
          placeholder="0.00"
        />
      </PayPriceInput>
      <div class="advce-form-aux-box"></div>
      <BaseItem label="现有备用金" iconName="icon-pay-advce">
        <div>
          {{ userStore.surplusRes.amount || 0 }}
          {{ userStore.surplusRes.currency || "CNY" }}
        </div>
      </BaseItem>
      <!-- 付款人 -->
      <!-- <BaseItem
        label="付款人"
        iconName="icon-pay-human"
        :isHaveRArrow="true"
        @onHandle="showConsignerModal(userInfo.homeId)"
      >
        <div @click.stop="showConsignerModal(userInfo.homeId)">
          {{ formData.consigner }}
        </div>
      </BaseItem> -->
      <BaseItem label="组织" iconName="icon-pay-org">
        <div class="hk-one-line">
          {{ userInfo.homeName }}
        </div>
      </BaseItem>
      <BaseItem label="备注" iconName="icon-pay-desc" labelFixed="start">
        <Field
          type="textarea"
          :rows="1"
          :autosize="{ minHeight: 16 }"
          v-model="formData.desc"
          placeholder="请输入(选填)"
          maxlength="100"
        />
      </BaseItem>
      <div class="advce-apply-div">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="btnDisable"
          handleTxt="申请"
          @onHandle="submit"
        />
      </div>
    </div>
    <div class="advce-ls-screen hk-flex hk-items-center hk-jbetween">
      <div class="advce-ls-screen-l">申请记录</div>
      <MonthSelect
        @onTimeChange="selectTime"
        :value="formData.curTime"
        :dateType="2"
        iconColor="#0D0D0D"
      />
    </div>
    <div class="advce-list-box b-portion-Refresh-box">
      <DownRefresh
        ref="downRefreshRef"
        :dataList="dataList"
        :pagination="pagination"
        @onRefresh="refreshList"
        @onLoad="loadMoreData"
        min-height="25vh"
        :loading="listLoading"
      >
        <template #default="{ data }">
          <ReportItem :data="data" :type="4" @click="gotoPage(data)" />
        </template>
      </DownRefresh>
    </div>
    <!-- 委托 -->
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
    </PopupSelect>
  </div>
</template>

<style lang="scss">
.org-oper-advce-box {
  .advce-form-box {
    padding: 36px 0 0 $form-item-pl;
  }
  .advce-form-aux-box {
    height: 13px;
  }
  .advce-apply-div {
    padding-top: 38px;
    padding-bottom: 71px;
  }
  .advce-ls-screen {
    padding: 0 14px 10px;
    .advce-ls-screen-l {
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      color: #0d0d0d;
    }
  }
  .month-select-box {
    .month-select-value {
      color: #0d0d0d;
      font-size: 13px;
    }
  }
  .hk-refresh-empty {
    padding-top: 10px;
  }
}
</style>
