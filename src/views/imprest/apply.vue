<script setup lang="ts">
import dayjs from "dayjs";
import { ref, reactive, onMounted, computed } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import ApplyItem from "./components/applyItem.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { applyStaffLsApi, applyImprestApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import BaseInfoItem from "@/components/BaseInfoItem.vue";

const { t } = useI18n();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const userStore = useUserStore();
const saveLoading = ref<boolean>(false);
const downRefreshRef = ref<any>(null);
const formData = reactive({
  money: "",
  desc: "",
});
const currencySymbol = ref<string>("");
const btnDisable = computed(() => {
  return !!formData.money && Number(formData.money) > 0;
});
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
});
const dataList = ref<any>([]);
const getList = () => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    selectTime: Math.floor(pagination.curTime / 1000),
    selectTimeTyp: 2,
    homeId: userStore.userInfo.homeId,
    identifyId: userStore.userInfo.identifyId,
    startTime: dayjs(pagination.curTime).startOf("month").unix(),
    endTime: dayjs(pagination.curTime).endOf("month").unix(),
  };
  applyStaffLsApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          title: "申请备用金",
          pic: item.identifyAvatar,
          job: "",
          time: item.applicationTime * 1000,
          homeName: item.homeName,
          id: item.applicationId,
          homeId: item.homeId,
          price: item.amount,
          currency: item.currency,
          state: item.status,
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

const selectTime = (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  getList();
};
const submit = () => {
  saveLoading.value = true;
  applyImprestApi({
    homeId: userStore.userInfo.homeId,
    amount: formData.money as any,
    remark: formData.desc,
  })
    .then((res) => {
      if (res.code === 0) {
        refreshList();
        hkMessage("申请已提交");
        formData.desc = "";
        formData.money = "";
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const formatter = (value: string) => {
  let res = value.replace(/[^0-9.,]/g, "");
  if (value.match(/\d+(\.\d{0,2})?/)) {
    res = (res as any).match(/\d+(\.\d{0,2})?/)[0];
  }
  return res;
};
onMounted(async () => {
  const surResData = await userStore.getSurplusRes;
  currencySymbol.value = surResData.currency;
  getList();
});
</script>

<template>
  <MainContainer>
    <template #header>
      <HeaderTit
        :title="t('base.footer.imprest', { pre: t('base.applyTxt') })"
      />
    </template>
    <div class="imprest-do-box imprest-apply-box hk-flex hk-flex-col hk-pt-52">
      <div class="pay-handle-box">
        <div class="pay-handle-from form-pt-8">
          <BaseInfoItem label="申请金额" :isRequire="true">
            <div class="hk-flex hk-items-center">
              <Field
                class="form-item-price"
                v-model="formData.money"
                :formatter="formatter"
                type="number"
                placeholder="0"
              />
              <span class="form-item-price-util">{{ currencySymbol }}</span>
            </div>
          </BaseInfoItem>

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
        </div>
        <BtmSingleBtn
          class="imp-do-btn"
          :loading="saveLoading"
          :disable="btnDisable"
          :handleTxt="t('base.applyTxt')"
          @onHandle="submit"
        />
      </div>
      <div class="imp-apply-lsbox">
        <div class="apply-record-header hk-flex hk-items-center hk-jbetween">
          <span class="apply-record-headerl">申请记录</span>
          <MonthSelect
            @onTimeChange="selectTime"
            :value="pagination.curTime"
            iconColor="#0D0D0D"
          />
        </div>
        <div class="imprest-apply-list">
          <DownRefresh
            ref="downRefreshRef"
            :dataList="dataList"
            :pagination="pagination"
            @onRefresh="refreshList"
            @onLoad="loadMoreData"
          >
            <template #default="{ data }">
              <ApplyItem
                :data="data"
                @click="pushName('StaffImpDetails', { id: data.id, applyTp: data.typ })"
              />
            </template>
          </DownRefresh>
        </div>
      </div>
    </div>
  </MainContainer>
</template>

<style lang="scss">
@use "@/assets/css/pay.scss";
.imprest-apply-box {
  .imprest-do-mt24 {
    margin-top: 24px;
  }
  &.imprest-do-box {
    .imprest-do-field {
      margin-top: 0;
    }
    .imp-do-btn {
      margin-top: 8px;
    }
  }
  .apply-record-header {
    width: 100%;
    margin-top: 20px;
    padding: 0 12px;
    .apply-record-headerl {
      font-size: 13px;
      color: #0d0d0d;
      font-weight: 500;
      line-height: 1;
    }
    .month-select-box {
      .month-select-value {
        color: #0d0d0d;
        font-size: 12px;
        line-height: 1;
      }
    }
  }
  .imprest-apply-list {
    margin-top: 20px;
    position: relative;
    .hk-van-refresh {
      min-height: 200px;
    }
    .hk-empty-box {
      position: absolute;
      top: 130px;
    }
  }
  .pay-handle-box {
    background-color: #fff;
    min-height: auto;
    padding: 0 20px 32px;
  }
  .imp-apply-lsbox {
    padding: 0 8px;
    border-radius: 8px 8px 0 0;
    margin-top: -8px;
    background-color: #f5f5f5;
  }
}
</style>
