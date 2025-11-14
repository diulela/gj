<script lang="ts" setup name="CarItem">
import { useI18n } from "@/hooks/useI18n";
import { usePageRoute } from "@/hooks/usePageRoute";
const porps = withDefaults(
  defineProps<{
    data: any;
  }>(),
  {
    data: () => ({}),
  }
);

const { t } = useI18n();
const { pushName } = usePageRoute();

const toDetails = (data: any) => {
  pushName("CarDetails", { id: data.carId });
};
</script>

<template>
  <div
    class="car-item-box hk-active hk-flex hk-items-center"
    @click="toDetails(data)"
  >
    <div class="car-item-l">
      <Picture
        class="car-item-img"
        :baseUrl="data.photo"
        defaultImg="car"
        useThumbnail="medium"
        org="avatar"
      />
    </div>
    <div class="car-item-r hk-flex hk-items-center hk-jbetween">
      <div class="car-item-rt">
        <div class="car-item-rtname hk-one-line">
          <span></span>{{ data.licensePlate }}
        </div>
        <div
          class="hk-flex hk-jbetween car-item-rmbox"
          v-if="data.vehicleModel"
        >
          <div class="car-item-rm">
            <span>{{ data.vehicleModel }}</span>
          </div>
        </div>
      </div>
      <div
        class="car-item-val-box hk-flex"
        :class="
          data.status === 1 ? 'normal' : data.status === 4 ? 'warn' : 'error'
        "
      >
        <span>
          {{
            data.status === 1
              ? "正常"
              : data.status === 4
                ? "超期未保养"
                : data.status === 2
                  ? "国检已过期"
                  : "保险已过期"
          }}
        </span>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.car-item-box {
  width: 100%;
  background-color: #fff;
  padding: 12px;
  border-radius: 10px;
  margin-bottom: 8px;
  .car-item-mr12 {
    margin-right: 12px;
  }
  .car-item-l {
    width: 56px;

    .car-item-img {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      display: block;
      object-fit: cover;
      -o-object-fit: cover;
    }
  }
  .car-item-r {
    flex: 1;
    padding-left: 12px;
    .car-item-rtname {
      color: #0d0d0d;
      line-height: 1;
      font-size: 14px;
      max-width: 190px;
    }

    .car-item-val-box {
      font-size: 12px;
      line-height: 1;
      span {
        margin-left: 2px;
      }
      &.normal {
        span {
          color: #13ba7a;
        }
      }
      &.error {
        span {
          color: #e03121;
        }
      }
      &.warn {
        span {
          color: #f58933;
        }
      }
    }
    .car-item-rmbox {
      margin-top: 8px;
      line-height: 1;
    }
    .car-item-rm {
      font-size: 12px;
      color: #999999;
      span {
        margin-right: 6px;
      }
    }
  }
}
</style>
