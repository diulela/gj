<script setup lang="ts">
import { computed, onMounted, ref, inject } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { Badge } from "vant";
import { useRoute, useRouter } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";

// import homeIcon from "@/assets/images/footer-home-icon.png";
// import imprestIcon from "@/assets/images/footer-imprest-icon.png";
// import statisticsIcon from "@/assets/images/footer-statistics-icon.png";
// import setupIcon from "@/assets/images/footer-setup-icon.png";
// import homeActIcon from "@/assets/images/footer-home-act-icon.png";
// import imprestActIcon from "@/assets/images/footer-imprest-act-icon.png";
// import statisticsActIcon from "@/assets/images/footer-statistics-act.png";
// import setupActIcon from "@/assets/images/footer-setup-act-icon.png";
import homeAddIcon from "@/assets/images/footer-home-add-icon.png";

const { auth } = usePromise();
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const isShowBadge = inject("footerShowBadge");
const footerData = computed(() => [
  {
    // icon: homeIcon,
    // actIcon: homeActIcon,
    icon: "footer-home-icon",
    actIcon: "footer-home-act-icon",
    text: t("base.footer.home"),
    isBadge: false,
    value: ["Home", "StaffHome"],
    permissionls: "all",
  },
  {
    // icon: imprestIcon,
    // actIcon: imprestActIcon,
    icon: "footer-imprest-icon",
    actIcon: "footer-imprest-act-icon",
    text: t("base.footer.statistics"),
    isBadge: false,
    value: ["Report"],
    permissionls: "all",
  },
  {
    icon: homeAddIcon,
    actIcon: homeAddIcon,
    // icon: 'footer-home-add-icon',
    // actIcon: 'footer-home-add-act-icon',
    text: "记一笔",
    isBadge: false,
    value: ["OrgOperation"],
    permissionls: [1, 2, 3],
    query: {
      onlyType: 0,
    },
  },
  {
    // icon: statisticsIcon,
    // actIcon: statisticsActIcon,
    icon: "footer-statistics-icon",
    actIcon: "footer-statistics-act",
    text: "报表",
    isBadge: false,
    value: ["Statistic"],
    permissionls: [1, 2, 3],
  },
  {
    // icon: setupIcon,
    // actIcon: setupActIcon,
    icon: "footer-setup-icon",
    actIcon: "footer-setup-act-icon",
    text: t("base.footer.setup"),
    isBadge: false,
    value: ["UserCenter"],
    permissionls: "all",
  },
]);
const gotoPage = (item: any) => {
  router.push({
    name: item.value[0],
    query: item.query,
  });
};
</script>
<template>
  <div class="hk-footer-box hk-flex">
    <template v-for="(item, index) in footerData" :key="index">
      <div
        class="hk-footer-item hk-flex hk-flex-col hk-jcenter hk-items-center"
        v-if="
          item.permissionls === 'all' ||
          (Array.isArray(item.permissionls) && item.permissionls.includes(auth))
        "
        v-fast-tap="
          () => {
            gotoPage(item);
          }
        "
        v-fast-tap:200
      >
        <template v-if="item.value.includes('OrgOperation')">
          <div
            class="hk-flex hk-flex-col hk-jcenter hk-items-center footer-add-icon-box"
          >
            <img class="footer-add-icon" :src="item.icon" alt="" srcset="" />
            <img class="footer-item-img" />
            <div class="footer-item-name">记一笔</div>
          </div>
        </template>
        <template v-else-if="!item.isBadge">
          <SvgIcon
            class="footer-item-svg"
            :iconClass="
              item.value.includes(route.name as any) ? item.actIcon : item.icon
            "
            size="18"
            :color="
              item.value.includes(route.name as any) ? '#FCB056' : '#595959'
            "
          />
          <!-- <img
            class="footer-item-img"
            :src="
              item.value.includes(route.name as any) ? item.actIcon : item.icon
            "
            alt=""
            srcset=""
          /> -->

          <div
            class="footer-item-name"
            :class="{ active: item.value.includes(route.name as any) }"
          >
            {{ item.text }}
          </div>
        </template>
        <template v-else>
          <div class="footer-item-badge">
            <Badge
              dot
              :offset="['-6px', '3px']"
              :color="isShowBadge ? '#FF4938' : 'transparent'"
            >
              <SvgIcon
                class="footer-item-svg"
                :iconClass="
                  item.value.includes(route.name as any)
                    ? item.actIcon
                    : item.icon
                "
                size="18"
                :color="
                  item.value.includes(route.name as any) ? '#FCB056' : '#595959'
                "
              />
              <!-- <img
                class="footer-item-img"
                :src="
                  item.value.includes(route.name as any)
                    ? item.actIcon
                    : item.icon
                "
                alt=""
                srcset=""
              /> -->
              <div
                class="footer-item-name"
                :class="{ active: item.value.includes(route.name as any) }"
              >
                {{ item.text }}
              </div>
            </Badge>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>
<style lang="scss">
.hk-footer-box {
  position: fixed;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 102;
  bottom: 0;
  left: 50%;
  right: 0;
  background-color: #fff;
  // height: 65px;
  height: 83px;
  padding-bottom: 24px;
  border-top: $mian-style-border;
  transform: translateX(-50%);
  max-width: $main-max-w;
  width: 100%;
  .hk-footer-item {
    flex: 1;
    position: relative;
    height: 100%;
    .footer-item-badge {
      position: relative;
      text-align: center;
      .van-badge__wrapper {
        display: flex;
        display: -webkit-flex;
        flex-direction: column;
        -ms-flex-direction: column;
        justify-content: center;
        align-items: center;
      }
    }
    .footer-item-img {
      margin-bottom: 4px;
      height: 21px;
      width: 21px;
    }
    .footer-item-svg {
      margin-bottom: 5px;
    }
    .footer-item-name {
      font-size: 10px;
      line-height: 1;
      color: #595959;
      &.active {
        color: $mian-style-color;
      }
    }
  }

  .footer-add-icon-box {
    position: relative;
    .footer-item-img {
      visibility: hidden;
    }
    .footer-add-icon {
      width: 66px;
      height: 66px;
      position: absolute;
      bottom: 1px;
    }
  }
}
</style>
