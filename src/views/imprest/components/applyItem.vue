<script setup lang="ts" name="PeopleItem">
import { ref } from "vue";
import dayjs from "dayjs";
import { TextEllipsis, Badge } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { baseImgUrl } from "@/api/config";
import { FormatPriceNum } from "@/utils/index";
import { getImprestState } from "@/utils";

const props = withDefaults(
  defineProps<{
    data:
      | {
          title: string;
          pic: string;
          job?: string;
          time: any;
          homeName?: string;
          price: string;
          currency: string;
          state: number;
        }
      | any;
  }>(),
  {
    data: () => ({}),
  }
);
const { t } = useI18n();
const isShowBadge = ref(false);
</script>
<template>
  <div class="aplimp-item-box hk-flex">
    <div class="aplimp-item-l">
      <Badge
        dot
        :offset="['-3px', '4px']"
        :color="isShowBadge ? '#FF4938' : 'transparent'"
      >
        <img
          class="aplimp-item-img"
          loading="lazy"
          :src="baseImgUrl + data.pic"
          srcset=""
        />
      </Badge>
    </div>
    <div class="aplimp-item-r">
      <div class="hk-flex hk-jbetween aplimp-item-rt">
        <div>{{ data.title }}</div>
        <div class="aplimp-item-val-fbox hk-flex hk-items-center">
          <div class="aplimp-item-val-box">
            <TextEllipsis
              class="aplimp-item-value hk-fw-600"
              rows="1"
              :content="FormatPriceNum(data.price)"
            ></TextEllipsis>
          </div>
          <span class="aplimp-item-cury">{{ data.currency }}</span>
        </div>
      </div>
      <div class="hk-flex hk-jbetween aplimp-item-rmbox">
        <div class="aplimp-item-rb">
          {{ dayjs(data.time).format("MM-DD HH:mm") }}
        </div>
        <img
          class="aplimp-status-img"
          :src="
            getImprestState(
              data.state === 1 ? 'wait' : data.state === 2 ? 'pass' : 'unpass'
            )
          "
          alt=""
        />
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.aplimp-item-box {
  width: 100%;
  background-color: #fff;
  padding: 20px 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  .aplimp-item-mr12 {
    margin-right: 12px;
  }
  .aplimp-item-l {
    width: 32px;

    .aplimp-item-img {
      width: 32px;
      height: 32px;
      border-radius: 100%;
      display: block;
      object-fit: cover;
      -o-object-fit: cover;
    }
  }

  .aplimp-item-r {
    flex: 1;
    padding-left: 12px;

    .aplimp-item-rt {
      div {
        color: #0d0d0d;
        line-height: 1.1;
        font-size: 14px;
      }

      .aplimp-item-val-box {
        width: 130px;
        text-align: right;

        .aplimp-item-val-action {
          color: #0d0d0d;
          font-weight: 600;
          font-size: 14px;
        }
      }
      .aplimp-item-cury {
        font-size: 11px;
        color: #999999;
        font-weight: 600;
        float: left;
        margin-left: 4px;
      }
    }

    .aplimp-item-rmbox {
      margin-top: 10px;
      div {
        line-height: 1.1;
      }
    }

    .aplimp-item-rm {
      span {
        font-size: 12px;
        color: #999999;
        margin-right: 12px;
      }
    }

    .aplimp-item-rb {
      font-size: 12px;
      color: #999999;
    }
    .aplimp-status-img {
      width: 36px;
      height: 36px;
    }
  }
}
</style>
