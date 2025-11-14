<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import ManageItem from "@/components/manageItem.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { costLs, delCost, updateSortApi } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { useConfigStore } from "@/stores/modules/config";
import { useSortable } from "@vueuse/integrations/useSortable";
import { usePageLoading } from "@/hooks/usePageLoading";
import AddHandle from "@/components/addHandle.vue";
import { useLoading } from "@/hooks/useLoading";
import CostCollaspe from "./components/CostCollaspe.vue";

const { t } = useI18n();
const confirmPopRef = ref<any>(null);
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { pageLoading, endPageLoading } = usePageLoading({});
const { showLoading, closeLoading } = useLoading();
const configStore = useConfigStore();
const userStore = useUserStore();
const loading = ref<boolean>(false);
const dataList = ref<{ label: string; value: number; child: any[] }[]>([]);
const curData = ref<any>(null);
const jobManageItemRef = ref<any>(null);
const jobManageCItemRef = ref<any>(null);

const homeId = computed(() => {
  return userStore.userInfo.homeId;
});
const showClose = (data: any) => {
  curData.value = data;
  confirmPopRef.value?.taggleDialog(true);
};
const closeModal = () => {
  curData.value = null;
};
const confirmDel = () => {
  delCost({
    id: curData.value.value,
  })
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value?.taggleDialog(false);
        hkMessage("删除成功");
        getDutiesLs();
        closeModal();
        configStore.setCostType(homeId.value);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const goDetails = (data: any) => {
  pushName("CostAdd", {
    title: data.label,
    id: data.value,
    icon: data.icon,
    homeId: homeId.value,
  });
};
const goSecDetails = (data: any) => {
  pushName("CostSecAdd", {
    title: data.label,
    id: data.value,
    homeId: homeId.value,
    icon: data.icon,
    ptit: data.ptit,
  });
};
const toAddPage = () => {
  pushName("CostAdd", { homeId: homeId.value });
};
const goAddSecDetails = (data: any) => {
  pushName("CostSecAdd", {
    homeId: homeId.value,
    pid: data.value,
    ptit: data.label,
  });
};
const getDutiesLs = (cb?: any) => {
  loading.value = true;
  costLs({
    homeId: homeId.value,
  })
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => {
          const childArr = item.child.map((citem) => ({
            label: citem.title,
            value: citem.id,
            type: item.typ,
            icon: citem.icon,
          }));
          return {
            label: item.title,
            value: item.id,
            type: item.typ,
            icon: item.icon,
            child: childArr,
          };
        });
        dataList.value = arr;
        cb && cb();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
    });
};
const updataSort = (list: any[], newIdx: number, oldIdx: number) => {
  updateSortApi({
    // tranExpenseTypeID: list[oldIdx].value,
    // indexExpenseTypeID: newIdx===0?0:list[newIdx-1].value
    tranId: dataList.value[oldIdx].value,
    index: newIdx + 1,
  }).then((res) => {
    if (res.code === 0) {
      const arr = JSON.parse(JSON.stringify(dataList.value));
      const removedElement = arr.splice(oldIdx, 1)[0];
      const firstPart = arr.slice(0, oldIdx);
      const secondPart = arr.slice(oldIdx);
      const newArr = [...firstPart, ...secondPart];
      newArr.splice(newIdx, 0, removedElement);
      dataList.value = newArr;
    } else {
      hkMessage(res.msg);
    }
  });
};

onMounted(async () => {
  getDutiesLs(() => {
    useSortable(jobManageItemRef.value, dataList.value, {
      handle: ".drap-icon",
      onUpdate: (e: any) => {
        updataSort(dataList.value, e.newIndex, e.oldIndex);
        nextTick(() => {
          /* do something */
        });
      },
    });
    endPageLoading();
  });
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="t('base.header.costManage')" />
    </template>
    <template #default>
      <div ref="jobManageItemRef" class="cost-manage-box container-px">
        <div
          class="cost-manage-item"
          v-for="(item, index) in dataList"
          :key="item.value"
        >
          <CostCollaspe
            :collapseAct="index === 0 && item.child.length ? ['a'] : []"
            collapseKey="a"
          >
            <template #header="{ isCollapse }">
              <ManageItem
                :showCollapse="true"
                :hidden-collapse="!item.child.length"
                :isAdd="true"
                :isDrap="true"
                :isCollapse="isCollapse"
                :type="1"
                :data="item"
                @onClose="showClose"
                @onDetails="goDetails"
                @onSecDetails="goAddSecDetails"
              />
            </template>
            <div
              ref="jobManageCItemRef"
              class="cost-manage-cbox"
              @touchstart.stop
              @touchmove.stop
              @touchend.stop
            >
              <ManageItem
                v-for="citem in item.child"
                :type="1"
                :data="{ ...citem, ptit: item.label }"
                @onClose="showClose"
                @onDetails="goSecDetails"
              />
            </div>
          </CostCollaspe>
        </div>
      </div>
      <HandleBtmBtn title="添加消费分类" @onHandle="toAddPage" />
      <!-- <AddHandle @click="toAddPage" /> -->
      <hk-empty v-if="!dataList.length && !loading" />
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="tips-dialog-box"
        :customFooter="true"
        @onCancel="closeModal"
        @onConfirm="confirmDel"
      >
        <div class="tips-details-dialog">
          <div class="tips-dialog-content">
            确定删除“{{ curData?.label }}”<br />费用种类？
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/peopleManageItem.scss";
.cost-manage-box {
  padding-top: 8px;
  .cost-manage-item {
    padding: 0 16px;
    border-radius: 8px;
    margin-bottom: 8px;
    background-color: #fff;
    .setup-member-icon {
      width: 18px;
    }
  }
}
.cost-manage-cbox {
  padding-left: 46px;
}
.drap-icon {
  width: 20px;
  height: 20px;
  display: block;
}
</style>
