<script lang="ts" setup>
import dayjs from "dayjs";
import { computed, onMounted, ref } from "vue";
import { FormatPriceNum } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import { payStatistics } from "@/api/home";

import TodayIcon from "@/assets/images/staff-pay-type-1.png";
import WeekIcon from "@/assets/images/staff-pay-type-2.png";
import MonthIcon from "@/assets/images/staff-pay-type-3.png";

const { pushName } = usePageRoute();

const list = ref<any[]>([]);

const dateMap = {
  0: {
    icon: TodayIcon,
    title: "今日",
  },
  1: {
    icon: WeekIcon,
    title: "本周",
  },
  2: {
    icon: MonthIcon,
    title: "本月",
  },
};
const initData = () => {
  list.value = [
    {
      title: "今日",
      icon: TodayIcon,
      value: 0,
      time: dayjs().format("YYYY年MM月DD日"),
      query: {
        startTime: dayjs().format("YYYY-MM-DD"),
        endTime: dayjs().format("YYYY-MM-DD"),
      },
    },
    {
      title: "本周",
      icon: WeekIcon,
      value: 0,
      time:
        dayjs().day(1).format("MM月DD日") +
        " - " +
        dayjs().day(7).format("MM月DD日"),
      query: {
        startTime: dayjs().day(1).format("YYYY-MM-DD"),
        endTime: dayjs().day(7).format("YYYY-MM-DD"),
      },
    },
    {
      title: "本月",
      icon: MonthIcon,
      value: 0,
      time:
        dayjs().startOf("month").format("MM月DD日") +
        " - " +
        dayjs().endOf("month").format("MM月DD日"),
      query: {},
    },
  ];
};

const getPayStatistics = async (abortController?: AbortController) => {
  const currentDay = dayjs().day();

  const res = await payStatistics(
    [
      {
        startTime: dayjs().startOf("day").unix(),
        endTime: dayjs().endOf("day").unix(),
      },
      {
        startTime:
          currentDay === 0
            ? dayjs().subtract(6, "day").startOf("day").unix()
            : dayjs().day(1).startOf("day").unix(),
        endTime:
          currentDay === 0
            ? dayjs().endOf("day").unix()
            : dayjs().day(7).endOf("day").unix(),
      },
      {
        startTime: dayjs().startOf("month").unix(),
        endTime: dayjs().endOf("month").unix(),
      },
    ],
    abortController
  );
  if (res.code === 0 && res.data?.list?.length) {
    list.value = res.data.list.map((item, index: number) => {
      const date = dateMap[index as keyof typeof dateMap];
      return {
        icon: date.icon,
        value: item.payMoney,
        title: date.title,
        time:
          index === 0
            ? dayjs(item.startTime * 1000).format("YYYY-MM-DD")
            : `${dayjs(item.startTime * 1000).format("MM-DD")} 至 ${dayjs(item.endTime * 1000).format("MM-DD")}`,
        query:
          index === 2
            ? {}
            : {
                startTime: dayjs(item.startTime * 1000).format("YYYY-MM-DD"),
                endTime: dayjs(item.endTime * 1000).format("YYYY-MM-DD"),
              },
      };
    });
  } else {
    initData();
  }
};

onMounted(() => {
  initData();
  getPayStatistics();
});

defineExpose({
  refresh: (abortController?: AbortController) => {
    getPayStatistics(abortController);
  },
});
</script>

<template>
  <div :class="$style.currentDataBox">
    <div
      v-for="item in list"
      class="hk-active"
      :class="$style.currentDataItemWrap"
      @click="() => pushName('Report', item.query)"
    >
      <img :src="item.icon" :class="$style.currentDataIcon" />
      <div :class="$style.currentDataItem">
        <div :class="$style.currentDataItemLeft">
          <div :class="$style.currentDataItemTitle">{{ item.title }}</div>
          <div :class="$style.currentDataItemTime">
            {{ item.time }}
          </div>
        </div>
        <div :class="$style.currentDataItemRight">
          <span>支出:</span>
          <span class="hk-fw-500">{{ FormatPriceNum(item.value, true) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" module>
.currentDataBox {
  border-radius: 8px;
  background-color: #fff;
  .currentDataItemWrap {
    padding-left: 14px;
    display: flex;
    align-items: center;
    > img {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      margin-right: 8px;
    }
    &:last-child {
      .currentDataItem {
        border-bottom: none;
      }
    }
  }
  .currentDataItem {
    flex: 1;
    height: 71px;
    padding-right: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: $mian-style-border;
  }
  .currentDataItemLeft {
    line-height: 1;
    .currentDataItemTitle {
      font-size: 14px;
      color: #0d0d0d;
    }
    .currentDataItemTime {
      margin-top: 6px;
      font-size: 11px;
      color: #969696;
    }
  }
  .currentDataItemRight {
    display: flex;
    align-items: center;
    font-size: 11px;
    color: #969696;
    > span:last-child {
      margin-left: 4px;
      font-size: 15px;
      font-weight: normal;
      color: #2e869a;
    }
  }
}
</style>
