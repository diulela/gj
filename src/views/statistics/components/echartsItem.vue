<script setup lang="ts" name="SticBarEcharts">
import dayjs from "dayjs";
import { ref, onMounted, reactive, watchEffect, watch } from "vue";
import * as echarts from "echarts";
import { formatMoneyUtil } from "@/utils";
import { rateSelectApi, rateStatisticsApi } from "@/api/statistic";
import { useDateFormat } from "@vueuse/core";
import { useHkToast } from "@/hooks/useHkToast";
import {
  getPreviousMonthsStamp,
  getNextMonthsStamp,
  getMonthDifference,
} from "@/utils";

const props = withDefaults(
  defineProps<{
    title: string;
    xTime: number;
    homeInfo?: any;
  }>(),
  {
    title: "",
    xTime: 0,
    homeInfo: {
      value: 0,
    },
  }
);
const emits = defineEmits(["onChangeTime"]);
const { hkMessage } = useHkToast();
const indexMapNum: any = {
  0: -2,
  1: -1,
  2: 0,
  3: 1,
  4: 2,
  5: 3,
};
const maxTime = new Date().getTime();
const sticBarEchartsRef = ref<any>(null);
const chartObj = ref<any>(null);
const activeBarIdx = ref<number>(0);
const echartsData = reactive({
  x: [],
  y: [],
  allDate: {},
});
const option = ref({
  grid: {
    left: 0,
    right: 0,
    top: 18,
    bottom: 20,
    show: false,
    borderColor: "transparent",
  },
  xAxis: {
    type: "category",
    data: [] as any[],
    axisLine: {
      lineStyle: {
        color: "#9ACDD9",
      },
    },
    axisTick: {
      show: false,
    },
    splitLine: {
      show: false,
    },
    axisLabel: {
      color: "#999999",
      formatter: function (value: number, index: number) {
        return useDateFormat(+value, "M").value + "月";
      },
    },
  },
  yAxis: {
    type: "value",
    splitLine: {
      show: false,
    },
  },
  dataZoom: {
    show: false,
    start: 0,
    end: 100,
  },
  series: [
    {
      data: [] as any[],
      type: "bar",
      label: {
        show: true,
        position: "top",
        formatter: function (params: any) {
          if (new Date(+params.name).getMonth() + 1 === activeBarIdx.value) {
            return params.value > 0
              ? "{b|" + formatMoneyUtil(params.value) + "}"
              : "";
          }
          return params.value > 0
            ? "{a|" + formatMoneyUtil(params.value) + "}"
            : "";
        },
        rich: {
          a: {
            color: "#9ACDD9",
            fontSize: "12px",
          },
          b: {
            color: "#2E869A",
            fontSize: "12px",
          },
        },
      },
      barMaxWidth: 16,
      itemStyle: {
        color: (params: any) => {
          if (new Date(+params.name).getMonth() + 1 === activeBarIdx.value) {
            return "#2E869A";
          }
          return "#9ACDD9";
        },
      },
    },
  ],
});
const getRateStatistics = (clkIndex: number) => {
  if (!indexMapNum[clkIndex]) {
    return;
  }
  const arrLastDate = echartsData.x[echartsData.x.length - 1];
  const date = new Date(arrLastDate);
  date.setMonth(date.getMonth() + indexMapNum[clkIndex]);
  const lastTime = date.getTime() > maxTime ? maxTime : date.getTime();
  getRateStatisticsApi(lastTime);
};
const getRateStatisticsApi = (curTime: number) => {
  const list: { startTime: number; endTime: number }[] = [];
  const timeList = [];
  const currDate = new Date(curTime);
  for (let i = 0; i < 6; i++) {
    const startTime = dayjs(currDate).startOf("month").unix();
    const endTime = dayjs(currDate).endOf("month").unix();
    list.push({ startTime, endTime });
    timeList.push(dayjs(currDate).format("YYYY-MM"));
    currDate.setMonth(currDate.getMonth() - 1);
  }
  rateStatisticsApi({
    list,
  }).then((res) => {
    if (res.code === 0) {
      const xVal = getPreviousMonthsStamp(curTime, 6, "");
      const yVal = res.data.list.map((item) => item.payMoney).reverse();
      updataEchares({
        x: xVal,
        y: yVal,
      });
    } else {
      hkMessage(res.msg);
    }
  });
};
const updataEchares = (data: any) => {
  echartsData.x = data.x;
  echartsData.y = data.y;
  // echartsData.x.forEach((item, index)=>{
  //   echartsData.allDate[item] = echartsData.y[index]
  // })
  option.value.xAxis.data = echartsData.x;
  option.value.series[0].data = echartsData.y;
  chartObj.value.setOption(option.value);
};
const changeSelectTime = (stamp: number) => {
  const diffMonth = getMonthDifference(stamp, maxTime);
  const lastTimeIndex = diffMonth < 3 ? diffMonth : 3;
  const date = new Date(stamp);
  date.setMonth(date.getMonth() + lastTimeIndex);
  getRateStatisticsApi(date.getTime());
};
watch(
  () => props.xTime,
  (nval) => {
    activeBarIdx.value = new Date(nval).getMonth() + 1;
    chartObj.value?.setOption(option.value);
  },
  {
    immediate: true,
  }
);
onMounted(() => {
  chartObj.value = echarts.init(sticBarEchartsRef.value);
  option.value && chartObj.value.setOption(option.value);
  if (chartObj.value) {
    chartObj.value.on("click", (params: any) => {
      console.log("---params--", params);
      getRateStatistics(params.dataIndex);
      emits("onChangeTime", params.name);
    });
  }
});
defineExpose({
  updataEchares,
  changeSelectTime,
});
</script>
<template>
  <div class="stic-echarts-box">
    <div class="stic-echarts-header">
      <span class="sech-header-tit">{{ title }}</span>
    </div>
    <div class="stic-echarts-content">
      <div class="stic-bar-echarts" ref="sticBarEchartsRef"></div>
    </div>
  </div>
</template>
<style lang="scss">
.stic-echarts-box {
  border-radius: 8px;
  background-color: #fff;
  .stic-echarts-header {
    padding: 14px;
    border-bottom: 0.5px solid #f0f0f0;
    .sech-header-tit {
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
      line-height: 1.1;
    }
  }
  .stic-echarts-content {
    padding: 12px 20px 24px;
    .stic-bar-echarts {
      width: 100%;
      height: 132px;
    }
  }
}
</style>
