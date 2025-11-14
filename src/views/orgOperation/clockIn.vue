<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import dayjs from "dayjs";
import { useCarInfoApi, useCarEndApi, useCarStartApi } from "@/api/imprest";
import { surplusResource } from "@/api/home";
import { ClockInStatus } from "@/enum/configEnum";
import { useHkToast } from "@/hooks/useHkToast";
import { dealToServeTime } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import { FormatTime } from "@/utils";
import BaseItem from "@/components/BaseItem.vue";

const props = withDefaults(
  defineProps<{
    userInfo: any;
  }>(),
  {
    userInfo: () => ({}),
  }
);

const { hkMessage } = useHkToast();
const { comeback } = usePageRoute();

const formData = reactive({
  startTime: "",
  endTime: "",
  organize: "",
});
const clockInData = ref<any>(null);
const startTimeSelectRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const cinStatus = ref<number>(0);
const loading = ref<boolean>(false);
const isClockIn = computed(() => cinStatus.value === ClockInStatus.CLOCKIN);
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

const getUseCarInfo = (cb?: () => void) => {
  surplusResource({ homeId: props.userInfo.homeId })
    .then((res) => {
      if (res.code === 0) {
        formData.startTime = res.data.startTime
          ? dayjs(res.data.startTime * 1000).format("YYYY-MM-DD HH:mm")
          : startTimeSelectRef.value?.getCurrTime();
        formData.endTime = res.data.endTime
          ? dayjs(res.data.endTime * 1000).format("YYYY-MM-DD HH:mm")
          : endTimeSelectRef.value?.getCurrTime();
        cinStatus.value = res.data.useCarStatus;
        clockInData.value = res.data;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      cb?.();
    });
};

const showWorkTime = computed(() => {
  if (formData.startTime && formData.endTime) {
    return (
      (new Date(formData.endTime).getTime() -
        new Date(formData.startTime).getTime()) /
      1000
    );
  } else {
    return "";
  }
});

const doCarStart = () => {
  loading.value = true;
  useCarStartApi({
    homeId: props.userInfo.homeId,
    startTime: dealToServeTime(formData.startTime),
  })
    .then((res) => {
      if (res.code === 0) {
        getUseCarInfo(() => {
          hkMessage("打卡成功");
          loading.value = false;
        });
      } else {
        hkMessage(res.msg);
        loading.value = false;
      }
    })
    .catch((err) => {
      loading.value = false;
      hkMessage(err);
    });
};
const doCarEnd = () => {
  if (!formData.endTime) {
    hkMessage("结束打卡时间未填");
    return;
  }
  loading.value = true;
  useCarEndApi({
    homeId: props.userInfo.homeId,
    startTime: dealToServeTime(formData.startTime),
    endTime: dealToServeTime(formData.endTime),
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("结束打卡成功");
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
    });
};

onMounted(() => {
  getUseCarInfo();
});
</script>

<template>
  <div class="org-oper-cin-box">
    <div class="clock-in-box hk-flex hk-items-center hk-flex-col">
      <div
        class="clock-in-handle hk-flex hk-jcenter hk-items-center hk-flex-col"
        :class="
          cinStatus === ClockInStatus.CLOCKIN
            ? 'cin-end'
            : cinStatus === ClockInStatus.UNCLOCKIN
              ? 'cin-start'
              : 'cin-loading'
        "
        @click="
          () => {
            if (cinStatus === ClockInStatus.CLOCKIN && !loading) {
              doCarEnd();
            } else if (cinStatus === ClockInStatus.UNCLOCKIN && !loading) {
              doCarStart();
            }
          }
        "
      >
        <SvgIcon
          class="clock-in-icon"
          :iconClass="isClockIn ? 'clock-in-end' : 'clock-in-start'"
          color="#fff"
        />
        <!-- <div>{{ isClockIn ? "结束打卡" : "开始打卡" }}</div> -->
        <div v-if="cinStatus === ClockInStatus.CLOCKIN">
          结束打卡{{ loading ? "..." : "" }}
        </div>
        <div v-else-if="cinStatus === ClockInStatus.UNCLOCKIN">
          开始打卡{{ loading ? "..." : "" }}
        </div>
        <div v-else>加载中</div>
      </div>
      <div class="clock-in-timetxt" v-if="isClockIn">
        已工作: {{ FormatTime(showWorkTime) }}
      </div>
    </div>
    <div class="clock-in-info">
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
        v-if="isClockIn"
        iconName="icon-pay-time"
        label="结束时间"
        :isHaveRArrow="true"
        @onHandle="showTimeSelect(2)"
      >
        <div @click.stop="showTimeSelect(2)">{{ formData.endTime }}</div>
      </BaseItem>
      <!-- 组织 -->
      <BaseItem
        label="组织"
        iconName="icon-pay-org"
        :valData="{ type: 'text', value: userInfo.homeName }"
      />
    </div>
    <TimeSelect ref="startTimeSelectRef" @onChangeVal="changeStartVal" />
    <TimeSelect ref="endTimeSelectRef" @onChangeVal="changeEndVal" />
  </div>
</template>

<style lang="scss">
.org-oper-cin-box {
  .clock-in-info {
    padding-left: $form-item-pl;
  }
  .clock-in-box {
    width: 100%;
    height: 207px;
  }
  .clock-in-handle {
    height: 108px;
    width: 108px;
    margin-top: 40px;
    box-shadow: 0px 8px 16px 0px rgba(0, 17, 38, 0.2);
    border-radius: 100%;
    &.cin-start {
      background-color: #6794f4;
    }
    &.cin-end {
      background-color: #f58933;
    }
    &.cin-loading {
      background-color: #d9d9d9;
    }
    .clock-in-icon {
      width: 28px !important;
      height: 28px !important;
    }
    div {
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      color: #ffffff;
      margin-top: 8px;
    }
  }
  .clock-in-timetxt {
    margin-top: 12px;
    text-align: center;
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    color: #0d0d0d;
  }
}
</style>
