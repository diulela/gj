<script setup lang="ts" name="newsItem">
import { computed } from "vue";
import { TextEllipsis, Badge } from "vant";
import dayjs from "dayjs";
import { baseImgUrl } from "@/api/config";
import { FormatPriceNum, FormatTime } from "@/utils/index";
import { stringSubstring } from "@/utils";
import { getImprestStateInfo } from "@/utils";

const props = withDefaults(
  defineProps<{
    exitBaseInfo?: boolean;
    exitBaseName?: boolean;
    exitBaseOrg?: boolean;
    exitBaseStatus?: boolean;
    valColorClass?: string[];

    data:
      | {
          id: number;
          title: string;
          value: any;
          type: "number" | "price" | "text" | "time"; // 值的类型
          currencyType: string;
          pic: string;
          applyState: number; // 申请状态
          active: boolean; // 红点状态
          homeName: string;
          identifyName: string;
          applicationTime: number;
          status?: number;
          useCarTime?: number;
          typ?: number;
        }
      | any;
  }>(),
  {
    exitBaseInfo: true,
    exitBaseName: true,
    exitBaseOrg: true,
    exitBaseStatus: true,
    valColorClass: () => [],
    data: () => ({}),
  }
);
const curval = computed(() => {
  let txt = props.data.value + "";
  if (props.data.type === "number") {
    txt = FormatPriceNum(props.data.value);
  } else if (props.data.type === "price") {
    // return props.data.currencyType + ' ' + FormatPriceNum(props.data.value)
    txt = FormatPriceNum(props.data.value);
  } else if (props.data.type === "time") {
    txt = FormatTime(props.data.value);
  }
  return txt.length > 16 ? txt.slice(0, 15) + "..." : txt;
});
const dealPeopleTxt = computed(() => {
  if (props.data.typ === 1) {
    return "支出人";
  } else if (props.data.typ === 2 || props.data.typ === 3) {
    return "打卡人";
  } else if (props.data.typ === 4) {
    return "申请人";
  } else if (props.data.typ === 5) {
    return "划拨人";
  } else if (props.data.typ === 6) {
    return "接收人";
  } else if (props.data.typ === 7) {
    return "收回人";
  } else if (props.data.typ === 8) {
    return "被收回人";
  } else if (props.data.typ === 9) {
    return "发放人";
  } else if (props.data.typ === 12 || props.data.typ === 13) {
    return "职务";
  } else if (props.data.typ === 14) {
    return "到期时间";
  } else if (props.data.typ === 15) {
    return "下次保养";
  } else {
    return "姓名";
  }
});
const dealPeopleVal = computed(() => {
  if (props.data.typ === 14) {
    return dayjs(props.data.endTime * 1000).format("YYYY-MM-DD");
  } else if (props.data.typ === 15) {
    return dayjs(props.data.endTime * 1000).format("YYYY-MM-DD");
  } else {
    return stringSubstring(
      props.data.typ === 12 || props.data.typ === 13
        ? props.data.duties
        : props.data.identifyName,
      6
    );
  }
});

const statusInfo = computed(() =>
  props.data.status ? getImprestStateInfo(props.data.status as any) : null
);
</script>
<template>
  <div class="news-item-box hk-active hk-flex">
    <div class="news-item-l">
      <Badge
        dot
        :offset="['-3px', '4px']"
        :color="data.active ? '#FF4938' : 'transparent'"
      >
        <img
          class="news-item-img"
          loading="lazy"
          :src="baseImgUrl + data.pic"
          alt=""
          srcset=""
        />
      </Badge>
    </div>
    <div class="news-item-center">
      <div>
        <div class="hk-flex hk-jbetween news-item-rt">
          <div>
            {{ data.title }}
            <span
              v-if="statusInfo && exitBaseStatus"
              class="news-item-status"
              :style="{ color: statusInfo.color }"
              >{{ statusInfo.name }}</span
            >
          </div>
          <div
            class="news-item-val-box hk-flex"
            v-if="
              data.typ !== 10 &&
              data.typ !== 2 &&
              data.typ !== 12 &&
              data.typ !== 13
            "
          >
            <!-- <TextEllipsis class="news-item-value hk-fw-600" :class="valColorClass" rows="1" :content="curval"></TextEllipsis> -->
          </div>
        </div>
        <div class="hk-flex hk-jbetween hk-items-center news-item-rmbox">
          <div>
            <div class="news-item-rm" v-if="exitBaseInfo">
              <!-- <span>{{ dealPeopleTxt }}: {{ dealPeopleVal }}</span> -->
              <span v-if="exitBaseName">{{
                stringSubstring(data.identifyName, 5)
              }}</span>
              <span v-if="exitBaseOrg">{{
                stringSubstring(data.homeName, 6)
              }}</span>
              <span v-if="data.typ === 3">
                {{
                  dayjs((data.startTime || data.applicationTime) * 1000).format(
                    "YYYY-MM-DD"
                  )
                }}
              </span>
              <span v-else>{{
                dayjs(data.applicationTime * 1000).format("YYYY-MM-DD")
              }}</span>
            </div>
            <!-- <div class="news-item-rb">
            <span v-if="data.typ === 3">
              {{ dayjs(data.startTime * 1000).format("MM-DD HH:mm") }} 至
              {{ dayjs(data.endTime * 1000).format("MM-DD HH:mm") }}
            </span>
            <span v-else>{{
              dayjs(data.applicationTime * 1000).format("YYYY-MM-DD")
            }}</span>
          </div> -->
          </div>
          <div>
            <slot name="examineState" />
          </div>
        </div>
      </div>
      <div class="news-item-r">
        <template v-if="![14, 15].includes(data.typ)">
          <div class="news-item-value hk-fw-500" :class="valColorClass">
            <s v-if="data.status === 6" style="color: #9c261c">{{ curval }}</s>
            <span v-else>{{ curval }}</span>
          </div>
          <div class="news-item-currency" v-if="data.type === 'price'">
            {{ data.currencyType }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.news-item-box {
  width: 100%;
  background-color: #fff;
  padding: 20px 0px 0 14px;

  .news-item-l {
    display: flex;
    align-items: center;
    // width: 32px;
    padding-bottom: 14px;
    .news-item-img {
      width: 24px;
      height: 24px;
      border-radius: 100%;
      display: block;
      object-fit: cover;
      -o-object-fit: cover;
    }
  }

  .news-item-center {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex: 1;
    padding-left: 8px;
    padding-right: 14px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f0f0f0;

    .news-item-rt {
      div {
        line-height: 1;
        color: #0d0d0d;
        font-size: 14px;
      }

      .news-item-val-box {
        // width: 130px;
        text-align: right;
        align-items: center;

        .news-item-val-action {
          color: #0d0d0d;
          font-weight: 600;
          font-size: 14px;
        }
        .val-color-yellow {
          color: #c39052 !important;
        }
        // .val-color-blue{
        //   color: #435AA8!important;
        // }
      }
    }

    .news-item-rmbox {
      margin-top: 6px;
    }

    .news-item-rm {
      line-height: 1;
      span {
        font-size: 11px;
        color: var(--minor-text-color);
        margin-right: 12px;
      }
    }

    .news-item-rb {
      font-size: 12px;
      color: var(--minor-text-color);
    }
  }

  .news-item-r {
    display: flex;
  }
  .news-item-value {
    line-height: 1;
    font-size: 14px;
    color: #4b6cb2;
    font-weight: 400;
  }

  .news-item-currency {
    line-height: 14px;
    font-size: 11px;
    color: var(--minor-text-color);
    font-weight: 600;
    float: left;
    margin-left: 4px;
  }
}
.news-item-status {
  font-size: 13px;
  padding-left: 8px;
}
</style>
