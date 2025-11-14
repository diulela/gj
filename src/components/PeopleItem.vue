<script setup lang="ts" name="PeopleItem">
import { ref, computed } from "vue";
import dayjs from "dayjs";
import { TextEllipsis, Badge } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { baseImgUrl } from "@/api/config";
import { FormatPriceNum, stringSubstring } from "@/utils/index";

const props = withDefaults(
  defineProps<{
    existJob?: boolean;
    existHome?: boolean;
    existImp?: boolean;
    existTime?: boolean;
    data:
      | {
          title: string;
          pic: string;
          job?: string;
          time: any;
          homeName?: string;
          price: string;
          currency?: string;
        }
      | any;
  }>(),
  {
    existJob: false,
    existHome: false,
    existImp: false,
    existTime: false,
    data: () => ({}),
  }
);
const curval = computed(() => {
  let txt = FormatPriceNum(props.data.price);
  return txt.length > 16 ? txt.slice(0, 15) + "..." : txt;
});
const { t } = useI18n();
const isShowBadge = ref(false);
</script>
<template>
  <div class="people-item-box ripple-effect hk-flex">
    <div class="people-item-l">
      <Badge
        dot
        :offset="['-3px', '4px']"
        :color="isShowBadge ? '#FF4938' : 'transparent'"
      >
        <InfoItemImg class="people-item-img" :imgUrl="data.pic" />
      </Badge>
    </div>
    <div class="people-item-r">
      <div class="hk-flex hk-jbetween people-item-rt">
        <div class="people-item-rtname">
          <span>{{ t("base.nameTxt") }}：</span
          >{{ stringSubstring(data.title, 6) }}
        </div>
        <div class="people-item-val-box hk-flex" v-if="existImp">
          <!-- <TextEllipsis class="people-item-value hk-fw-600" rows="1" :content="t('base.footer.imprest') + ': ' + FormatPriceNum(data.price)"></TextEllipsis> -->
          <div class="people-item-currency">
            {{ t("base.footer.imprest") }}:
          </div>
          <div
            class="people-item-value hk-flex hk-items-center people-item-valn"
          >
            <span class="hk-fw-600">{{ curval }}</span>
            <span>{{ data.currency }}</span>
          </div>
        </div>
      </div>
      <div class="hk-flex hk-jbetween people-item-rmbox">
        <div class="people-item-rm" v-if="existHome">
          <span class="people-item-mr12" v-if="existJob"
            >{{ t("base.jobTxt") }}: {{ data.job }}</span
          >
          <span>{{ t("base.belongToHomeTxt") }}: {{ data.homeName }}</span>
        </div>
        <div class="people-item-rb" v-if="existTime">
          {{ dayjs(data.time).format("YYYY-MM-DD HH:mm") }}
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.people-item-box {
  width: 100%;
  background-color: #fff;
  padding: 20px 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  .people-item-mr12 {
    margin-right: 12px;
  }
  .people-item-l {
    width: 32px;

    .people-item-img {
      width: 32px;
      height: 32px;
      border-radius: 100%;
      display: block;
      object-fit: cover;
      -o-object-fit: cover;
    }
  }

  .people-item-r {
    flex: 1;
    padding-left: 12px;

    .people-item-rt {
      div {
        color: #0d0d0d;
        line-height: 1.1;
        font-size: 14px;
      }

      .people-item-val-box {
        // width: 130px;
        align-items: center;
        text-align: right;
        .people-item-currency {
          font-size: 11px;
          color: #999999;
          font-weight: 600;
          float: left;
          margin-right: 4px;
          margin-top: 1px;
          white-space: nowrap;
        }
        .people-item-val-action {
          color: #0d0d0d;
          font-weight: 600;
          font-size: 14px;
        }
      }
    }

    .people-item-rmbox {
      margin-top: 10px;
      div {
        line-height: 1.1;
      }
    }

    .people-item-rm {
      span {
        font-size: 12px;
        color: #999999;
        margin-right: 12px;
      }
    }

    .people-item-rb {
      font-size: 12px;
      color: #999999;
    }
  }
}
.people-item-valn {
  span {
    &:nth-child(1) {
      color: #0d0d0d;
      font-size: 15px;
    }
    &:nth-child(2) {
      font-size: 11px;
      color: #999999;
      font-weight: 600;
      float: left;
      margin-left: 4px;
      margin-top: 1px;
    }
  }
}
</style>
