<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import ManageItem from "@/components/manageItem.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { dutiesLs, delDuties, updateJobSortApi } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { useConfigStore } from "@/stores/modules/config";
import { useUserStore } from "@/stores/modules/user";
import { useSortable } from "@vueuse/integrations/useSortable";
import { usePageLoading } from "@/hooks/usePageLoading";
import AddHandle from "@/components/addHandle.vue";
import { useLoading } from "@/hooks/useLoading";

const { t } = useI18n();
const confirmPopRef = ref<any>(null);
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const configStore = useConfigStore();
const userStore = useUserStore();
const loading = ref<boolean>(false);
const dataList = ref<{ label: string; value: number }[]>([]);
const curData = ref<any>(null);
const jobManageItemRef = ref<any>(null);
const { pageLoading, endPageLoading } = usePageLoading({});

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
  delDuties({
    id: curData.value.value,
  })
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value?.taggleDialog(false);
        hkMessage("删除成功");
        getDutiesLs();
        closeModal();
        configStore.setJob(homeId.value);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const goDetails = (data: any) => {
  pushName("JobAdd", {
    title: data.label,
    id: data.value,
    homeId: homeId.value,
    permission: data.permission?.[1],
    icon: data.icon,
  });
};
const toAddPage = () => {
  pushName("JobAdd", { homeId: homeId.value });
};
const getDutiesLs = (cb?: any) => {
  loading.value = true;
  dutiesLs({
    homeId: homeId.value,
  })
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          label: item.title,
          value: item.id,
          icon: item.icon,
          permission: item.permission,
        }));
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
  updateJobSortApi({
    // tranExpenseTypeID: list[oldIdx].value,
    // indexExpenseTypeID: newIdx===0?0:list[newIdx-1].value,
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
      <HeaderTit :title="t('base.header.posManage')"></HeaderTit>
    </template>
    <template #default>
      <div ref="jobManageItemRef" class="job-manage-box">
        <div class="job-manage-item" v-for="item in dataList" :key="item.value">
          <ManageItem
            :isDrap="true"
            :type="2"
            :data="item"
            @onClose="showClose"
            @onDetails="goDetails"
          />
        </div>
      </div>
      <!-- <AddHandle @click="toAddPage" /> -->
      <HandleBtmBtn title="添加职务" @onHandle="toAddPage" />
      <hk-empty v-if="!dataList.length && !loading" />
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="tips-dialog-box"
        @onCancel="closeModal"
        @onConfirm="confirmDel"
        :customFooter="true"
      >
        <div class="tips-details-dialog">
          <div class="tips-dialog-content">
            确定删除“{{ curData?.label }}”<br />职务吗？
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/peopleManageItem.scss";
.job-manage-box {
  padding: 8px;
  .job-manage-item {
    padding: 0 12px;
    border-radius: 10px;
    margin-bottom: 8px;
    background-color: #fff;
  }
  .manage-item-box {
    border-bottom: 0;
  }
}
.drap-icon {
  width: 20px;
  height: 20px;
  display: block;
}
</style>
