<script lang="ts" setup>
import { ref } from "vue";
import dayjs from "dayjs";
import { Button, SwipeCell } from "vant";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useHkToast } from "@/hooks/useHkToast";
import { ScheduleStatusEnum } from "@/global/scheduleConfig";
import { doScheduleStatusApi } from "@/api/schedule";
import { getCurrentTimezone } from "@/utils/localTimeZone";
import ScheduleItem from "@/views/schedule/scheduleItem.vue";
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const props = withDefaults(
  defineProps<{
    list: any[];
  }>(),
  {
    list: () => [],
  }
);

let timeLocation = getCurrentTimezone();
const confirmFinishPopRef = ref<any>(null);
const finishItem = ref<any>(null);
const finishConfirmTips = ref("");
const confirmFinishLoading = ref<boolean>(false);

const emit = defineEmits(["refreshList"]);

// 完成/回退日程
const finishSchedule = (data: any) => {
  finishItem.value = data;
  confirmFinishPopRef.value.taggleDialog(true);
  finishConfirmTips.value =
    data.status === ScheduleStatusEnum.FINISHED
      ? "确定回退成未完成？"
      : "确定该日程已完成？";
};

// 确认完成/回退日程
const confirmFinish = () => {
  confirmFinishLoading.value = true;
  doScheduleStatusApi({
    id: finishItem.value.id,
    date: dayjs(finishItem.value.startTime).unix(),
    loc: timeLocation,
    status:
      finishItem.value.status === ScheduleStatusEnum.FINISHED
        ? ScheduleStatusEnum.UNFINISHED
        : ScheduleStatusEnum.FINISHED,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage(
          finishItem.value.status === ScheduleStatusEnum.FINISHED
            ? "回退成功"
            : "标记完成成功"
        );
        confirmFinishLoading.value = false;
        emit("refreshList");
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmFinishLoading.value = false;
      confirmFinishPopRef.value.taggleDialog(false);
    });
};
</script>

<template>
  <SwipeCell v-for="item in list" :key="item.id + item.startTime">
    <ScheduleItem
      :data="item"
      :show-day="item.lastDay"
      @click="
        pushName('ScheduleDetail', {
          id: item.id,
          date: item.repeatTyp ? item.startTime / 1000 : null,
        })
      "
    />
    <template #right>
      <div class="hk-flex schedule-finish-button-wrap">
        <!-- 在ios会存在1px的线，所以需要加一个1px的背景 -->
        <div class="fix-1px-bg" />
        <Button
          square
          :text="
            item.status === ScheduleStatusEnum.FINISHED ? '回退' : '标记完成'
          "
          type="primary"
          class="schedule-finish-button"
          @click="finishSchedule(item)"
        />
      </div>
    </template>
  </SwipeCell>

  <ConfrimPopAgain
    ref="confirmFinishPopRef"
    popClass="tips-dialog-box"
    :customFooter="true"
    :loading="confirmFinishLoading"
    @onConfirm="confirmFinish"
  >
    <div class="tips-details-dialog">
      <div class="tips-dialog-content">{{ finishConfirmTips }}</div>
    </div>
  </ConfrimPopAgain>
</template>

<style lang="scss" scoped>
.schedule-finish-button-wrap {
  height: 100%;
}
.schedule-finish-button {
  width: 90px;
  height: 100%;
  font-size: 13px;
}
.fix-1px-bg {
  width: 1px;
  height: 100%;
}
</style>
