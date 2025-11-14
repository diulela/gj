<script setup lang="ts" name="HomeHandle">
  import { computed } from "vue";

  import { Badge } from "vant";
  import { usePageRoute } from "@/hooks/usePageRoute";
  import { usePromise } from "@/hooks/usePromise";
  import { useUserStore } from "@/stores/modules/user";

  import AuditIcon from "@/assets/images/home-audit-cion10.png";
  import CarIcon from "@/assets/images/home-car-icon10.png";
  import PersonIcon from "@/assets/images/home-person-icon10.png";
  import NotificationIcon from "@/assets/images/staff-notification-icon10.png";
  import ScheduleIcon from "@/assets/images/home-schedule.png";

  const { pushName } = usePageRoute();
  const { auth } = usePromise();
  const userStore = useUserStore();
  const homeHotOffset: [number, number] = [0, 5];

  const examineNum = computed(
  () => (userStore.waitDealMsg.untreatedNum || 0) + 0
);

  const doItemArr = computed(() => [
    {
      label: "审核",
      icon: AuditIcon,
      router: "ToExaminePay",
      params: {
        type: 0,
      },
      permissionls: [1, 2, 3],
    },
    {
      label: "日程",
      icon: ScheduleIcon,
      router: "Schedule",
      permissionls: [1, 2, 3],
    },
    {
      label: "车辆",
      icon: CarIcon,
      router: "CarManage",
      params: {
        type: 2,
      },
      permissionls: [1, 2, 3],
    },
    {
      label: "人员",
      icon: PersonIcon,
      router: "UserManage",
      permissionls: [1, 2, 3],
    },
    {
      label: "消息",
      icon: NotificationIcon,
      router: "news",
      permissionls: [1, 2, 3],
    },
  ]);
</script>

<template>
  <div class="home-handle-box content-box">
    <template v-for="(item, index) in doItemArr" :key="item.router">
      <div
        v-if="item.permissionls.includes(auth)"
        class="content-box-item"
        @click="pushName(item.router, item.params)"
      >
        <div class="content-box-item-icon">
          <Badge
            v-if="item.router === 'news'"
            class="sf-content-box-item-badge"
            :content="userStore.notifyNum"
            :show-zero="false"
            :offset="homeHotOffset"
          />
          <Badge
            v-if="item.router === 'ToExaminePay'"
            class="sf-content-box-item-badge"
            :content="examineNum"
            :show-zero="false"
            :offset="homeHotOffset"
          />

          <Badge
            v-if="item.router === 'Schedule'"
            class="sf-content-box-item-badge"
            :content="userStore.untreatedScheduleNum"
            :show-zero="false"
            :offset="homeHotOffset"
          />
          <img :src="item.icon" alt="" />
        </div>
        <div class="content-box-item-label">
          {{ item.label }}
        </div>
      </div>
    </template>
  </div>
</template>

<style lang="scss">
  .home-handle-box{
    &.content-box {
      padding: 12px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 8px;
      .content-box-item {
        width: calc(100% / 5);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 0 13px;
      }
      .content-box-item-icon {
        width: 44px;
        height: 44px;
        margin-bottom: 6px;
        position: relative;
        img {
          width: 100%;
          height: 100%;
        }
      }
      .content-box-item-label {
        color: #0d0d0d;
      }
      .sf-content-box-item-badge {
        position: absolute;
        top: 0;
        right: 2px;
      }
    }
  }
</style>