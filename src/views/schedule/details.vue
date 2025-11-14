<script setup lang="ts">
import dayjs from "dayjs";
import { Button, TextEllipsis } from "vant";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { reactive, ref, onMounted, inject, computed } from "vue";
import { useI18n } from "@/hooks/useI18n";
import BaseItem from "@/components/BaseItem.vue";
// import ReportItem from "@/components/ReportItem.vue";
import ReportItem from "@/views/report/components/item.vue";
import { Popup } from "@/components/Popup";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import {
  ScheduleLevelMap,
  ScheduleTimeMap,
  ScheduleLevelColorMap,
  ScheduleStatusMap,
  ScheduleStatusEnum,
  ScheduleRepeatTimeEnum,
  ScheduleRepeatTimeList,
  WEEK_LIST,
} from "@/global/scheduleConfig";
import {
  getScheduleDetailApi,
  deleteScheduleApi,
  doScheduleStatusApi,
  setScheduleReadApi,
  getSchedulePayListApi,
} from "@/api/schedule";
import { usePromise } from "@/hooks/usePromise";
import { usePageLoading } from "@/hooks/usePageLoading";
import { getTimezoneOffset } from "@/utils/localTimeZone";
import { FormatPriceNum } from "@/utils";

let timeLocation = "";
try {
  timeLocation = Intl.DateTimeFormat().resolvedOptions().timeZone;
} catch (error) {
  timeLocation = "Asia/Tokyo";
}
const { pageLoading, endPageLoading } = usePageLoading();
const { userStore, isSupperStockholder } = usePromise();
const { t } = useI18n();
const route = useRoute();
const loading = ref<boolean>(true);
const { hkMessage } = useHkToast();
const { pushName, comeback, replacePath, getRoute, pageErrComeBack } =
  usePageRoute();
const confirmPopRef = ref<any>(null);
const confirmFinishPopRef = ref<any>(null);
const previewDataImgRef = ref<any>(null);
const confirmLoading = ref<boolean>(false);
const confirmFinishLoading = ref<boolean>(false);
const payList = ref<any[]>([]);
const payPopupShow = ref<boolean>(false);
const isDel = ref(false);
const currUserId = computed(() => {
  return userStore.userInfo.identifyId;
});
const {
  query: { intoHomeId, id, date: roteDate = "", isShowPay },
} = getRoute();
let date = 0;
const formData = reactive({
  createId: 0,
  name: "",
  remark: "",
  startTime: "",
  endTime: "",
  level: "",
  levelId: 0,
  createName: "",
  amount: 0,
  currency: "",
  payNum: 0,
  remindArr: [] as any[],
  linkArr: [] as any[],
  status: 0 as ScheduleStatusEnum,
  modifyStatusIdentifyName: "",
  repeat: 0 as ScheduleRepeatTimeEnum,
  tagId: 0,
  tagName: "不关联",
  pics: [] as string[],
});
const getInfo = (cb?: any) => {
  getScheduleDetailApi({
    id: +(id as string),
    homeId: intoHomeId,
    date: date,
    loc: timeLocation,
    isShowPay: !!isShowPay,
  })
    .then((res) => {
      if (res.code === 0) {
        formData.name = res.data.title;
        formData.startTime = dayjs(res.data.startTime * 1000).format(
          "YYYY-MM-DD HH:mm"
        );
        formData.endTime = dayjs(res.data.endTime * 1000).format(
          "YYYY-MM-DD HH:mm"
        );
        formData.level =
          ScheduleLevelMap.find((item) => item.value === res.data.level)
            ?.text || "";
        formData.levelId = res.data.level;
        formData.remindArr = res.data.notifyTime.map((item: any) => {
          return {
            value: item,
            text: ScheduleTimeMap.find((timeItem) => timeItem.value === item)
              ?.text,
          };
        });
        formData.linkArr = res.data.relationList.map((item) => {
          return {
            value: item.identifyId,
            text: item.name,
          };
        });
        formData.remark = res.data.remark;
        formData.createName = res.data.creatorName;
        formData.createId = res.data.creatorIdentifyId;
        formData.status = res.data.status;
        formData.modifyStatusIdentifyName = res.data.modifyStatusIdentifyName;
        formData.repeat = res.data.repeatTyp;
        formData.amount = res.data.amount;
        formData.currency = res.data.currency;
        formData.payNum = res.data.payNum;
        if (res.data.labelId) {
          formData.tagId = res.data.labelId;
          formData.tagName = res.data.label;
        }
        // 未读设置为已读
        if (!res.data.isRead) {
          setScheduleReadApi({
            id: +(id as string),
          });
        }
        if (res.data.pics) {
          formData.pics = res.data.pics;
        }
      } else if (res.code === 70001) {
        isDel.value = true;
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
  confirmLoading.value = true;
  deleteScheduleApi({ id: +(id as string) })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("删除成功");
        confirmPopRef.value.taggleDialog(false);
        if (window.history.length <= 1) {
          getInfo();
        }
        // if (isShowPay) {
        //   comeback();
        // } else {
        //   pushName("Schedule");
        // }
        comeback();
      } else {
        hkMessage(res.msg);
        if (window.history.length <= 1) {
          replacePath("/home");
        }
      }
    })
    .finally(() => {
      confirmLoading.value = false;
    });
};
const toEditInfo = () => {
  const query: any = {
    id,
  };
  if (date) {
    query.date = date;
  }
  pushName("ScheduleEdit", query);
};

const getPayList = () => {
  getSchedulePayListApi({
    scheduleId: +(id as string),
  })
    .then((res) => {
      if (res.code === 0) {
        payList.value = res.data.list.map((item) => ({
          id: item.id,
          title: item.title,
          amount: item.payMoney,
          currency: item.currency,
          status: item.status,
          by: item.identifyName,
          company: item.homeName,
          time: item.applicationTime,
          icon: item.icon,
          type: item.typ,
        }));
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {});
};

const finishSchedule = () => {
  confirmFinishPopRef.value.taggleDialog(true);
};

const confirmFinish = () => {
  confirmFinishLoading.value = true;
  doScheduleStatusApi({
    id: +(id as string),
    date: date,
    loc: timeLocation,
    status:
      formData.status === ScheduleStatusEnum.FINISHED
        ? ScheduleStatusEnum.UNFINISHED
        : ScheduleStatusEnum.FINISHED,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage(
          formData.status === ScheduleStatusEnum.FINISHED
            ? "回退成功"
            : "标记完成成功"
        );
        confirmFinishLoading.value = false;
        getInfo();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmFinishLoading.value = false;
      confirmFinishPopRef.value.taggleDialog(false);
    });
};
const statusInfo = computed(() => {
  return {
    ...ScheduleStatusMap[formData.status],
    tips:
      formData.status === ScheduleStatusEnum.FINISHED
        ? "确定回退成未完成？"
        : "确定该日程已完成？",
  };
});

const canEdit = computed(() => {
  return formData.linkArr.some((item) => item.value === currUserId.value);
});

const handlePayClick = (item: any) => {
  sessionStorage.setItem(
    "scheduleDetailCache",
    JSON.stringify({
      payPopupShow: payPopupShow.value,
    })
  );
  pushName("StfRecordDetails", {
    id: item.id,
    tp: 1,
  });
};

const initCache = () => {
  const cache = sessionStorage.getItem("scheduleDetailCache");
  if (cache) {
    const data = JSON.parse(cache);
    payPopupShow.value = data.payPopupShow;
    sessionStorage.removeItem("scheduleDetailCache");
  }
};

const showPreviewDataImage = (num: number) => {
  previewDataImgRef.value.taggleModal(num);
};

onMounted(() => {
  let _date = +(roteDate as string);
  if (!isNaN(_date)) {
    date = _date;
  } else {
    date = 0;
  }
  initCache();
  getInfo(endPageLoading);
  getPayList();
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    :containerClass="{
      'header-aux-box-gray': isDel,
    }"
  >
    <template #header>
      <HeaderTit title="日程详情" />
    </template>
    <div v-if="!isDel" class="schedule-edit-box hk-flex hk-flex-col">
      <div class="chedule-edit-form">
        <BaseItem label="事项" iconName="icon-pay-org">
          {{ formData.name }}
        </BaseItem>
        <BaseItem label="重复" iconName="icon-repeat">
          {{
            ScheduleRepeatTimeList.find(
              (item) => item.value === formData.repeat
            )?.text
          }}
        </BaseItem>
        <BaseItem label="开始" iconName="icon-pay-time">
          {{ formData.startTime }} ({{ getTimezoneOffset() }}) ({{
            WEEK_LIST[dayjs(formData.startTime).day()]
          }})
        </BaseItem>
        <BaseItem label="结束" iconName="icon-end-time">
          {{ formData.endTime }} ({{ getTimezoneOffset() }}) ({{
            WEEK_LIST[dayjs(formData.endTime).day()]
          }})
        </BaseItem>
        <BaseItem label="等级" iconName="icon-level">
          <div>
            <template v-if="formData.level">
              <span
                :style="{
                  color:
                    ScheduleLevelColorMap[
                      formData.levelId as keyof typeof ScheduleLevelColorMap
                    ],
                }"
              >
                {{ formData.level }}
              </span>
            </template>
          </div>
        </BaseItem>
        <BaseItem
          label="创建"
          iconName="icon-pay-human"
          :val-data="{
            type: 'text',
            value: formData.createName,
          }"
        />
        <BaseItem
          v-if="formData.repeat === ScheduleRepeatTimeEnum.ONCE"
          label="标签"
          iconName="icon-link"
        >
          <div class="hk-one-line">
            {{ formData.tagName }}
          </div>
        </BaseItem>
        <BaseItem label="提醒" iconName="icon-remind">
          {{ formData.remindArr?.map((item) => item.text).join(",") }}
        </BaseItem>
        <BaseItem label="人员" iconName="icon-pay-human">
          {{ formData.linkArr.map((item) => item.text).join(",") }}
        </BaseItem>
        <BaseItem
          v-if="
            formData.repeat === ScheduleRepeatTimeEnum.ONCE && formData.amount
          "
          label="支出"
          iconName="icon-level"
          @onHandle="payPopupShow = true"
        >
          <span class="schedule-pay-num" @click="payPopupShow = true">
            {{ FormatPriceNum(formData.amount, true) }}
            {{ formData.currency }}（共{{ formData.payNum }}笔）<SvgIcon
              iconClass="time-select-r"
              size="14"
            />
          </span>
        </BaseItem>
        <BaseItem
          v-if="formData.repeat === ScheduleRepeatTimeEnum.ONCE || date"
          class="schedule-status-item"
          label="状态"
          iconName="icon-level"
        >
          <span
            :style="{
              color: statusInfo.color,
            }"
          >
            {{ statusInfo.text }}
          </span>

          <Button
            class="schedule-finish-btn"
            type="primary"
            @click="finishSchedule"
          >
            {{ statusInfo.buttonText }}
          </Button>
        </BaseItem>
        <BaseItem
          v-if="formData.status === ScheduleStatusEnum.FINISHED"
          label="操作"
          iconName="icon-pay-human"
          :val-data="{
            type: 'text',
            value: formData.modifyStatusIdentifyName,
          }"
        />
        <BaseItem label="备注" iconName="icon-pay-desc">
          <TextEllipsis
            :content="formData.remark"
            rows="3"
            expand-text="展开"
            collapse-text=" 收起"
          />
        </BaseItem>
        <div v-if="formData.pics.length" class="mpicture-info-item">
          <!-- <div class="mpicture-info-item"> -->
          <ItemIconLabel label="照片" iconName="icon-pay-picture" />
          <div class="mpicture-info-img hk-flex">
            <img
              v-for="(item, index) in formData.pics"
              loading="lazy"
              :key="index"
              :src="baseImgUrl + item + `&spec=large&org=record`"
              @click="showPreviewDataImage(index)"
            />
          </div>
        </div>
      </div>
      <template v-if="currUserId === formData.createId || canEdit">
        <div class="footer-aux-btmbox"></div>
        <div class="footer-btn-box">
          <BaseHandleBtn
            :firBtnTxt="'移除'"
            :secBtnTxt="'编辑'"
            @onFirBtnHandle="delMember"
            @onSecBtnHandle="toEditInfo"
          />
        </div>
      </template>
    </div>
    <div v-else>
      <HkEmpty tips="该日程已取消" />
    </div>
    <!-- 日程选择 -->
    <Popup
      v-if="isShowPay"
      :show="payPopupShow"
      title="查看支出"
      @close="payPopupShow = false"
      contentClass="pay-schedule-popup-content"
      maxHeight="85vh"
    >
      <ReportItem
        v-for="item in payList"
        :key="item.id"
        :data="item"
        :type="1"
        @click="handlePayClick(item)"
      />
    </Popup>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="tips-dialog-box"
      :customFooter="true"
      :loading="confirmLoading"
      @onConfirm="confirmDel"
    >
      <div class="tips-details-dialog">
        <div
          v-if="formData.repeat === ScheduleRepeatTimeEnum.ONCE"
          class="tips-dialog-content"
        >
          确定移除该日程？
        </div>
        <template v-else>
          <div class="tips-dialog-content">确定移除该重复日程？</div>
          <div class="tips-dialog-content-tips">
            提示：移除将清空关联重复日程。
          </div>
        </template>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="confirmFinishPopRef"
      popClass="tips-dialog-box"
      :customFooter="true"
      :loading="confirmFinishLoading"
      @onConfirm="confirmFinish"
    >
      <div class="tips-details-dialog">
        <div class="tips-dialog-content">{{ statusInfo.tips }}</div>
      </div>
    </ConfrimPopAgain>
    <PreviewImage
      ref="previewDataImgRef"
      :imageList="formData.pics.map((item: string) => baseImgUrl + item)"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "./edit.scss";
</style>
