<script setup lang="ts">
  import { ref, onMounted, reactive, inject } from 'vue'
  import HeaderTit from '@/layout/HeaderTit.vue';
  import { useI18n } from '@/hooks/useI18n'
  import PeopleItem from '@/components/PeopleItem.vue';
  import { usePageRoute } from '@/hooks/usePageRoute' 
  import { memberLs } from '@/api/set'
  import { usePageLoading } from '@/hooks/usePageLoading'
  import AddHandle from '@/components/addHandle.vue'

  defineOptions({
    name: "FamilyAcc",
  });
  const { t } = useI18n()
  const { pushName } = usePageRoute()
  const downRefreshRef = ref<any>(null)
  const { pageLoading, endPageLoading } = usePageLoading({
    activeAction: initPage
  })
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0,
  })
  const dataList = ref<any>([])
  const getList = (cb?: any) => {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      typ: 2
    }
    memberLs(params).then(res=>{
      if(res.code===0){
        const arr = res.data.list.map(item=>({
          title: item.nickname,
          pic: item.avatar,
          job: item.duties,
          time: item.joinTime * 1000,
          homeName: item.homeName,
          id: item.identifyId,
          homeId: item.homeId
        }))
        if(params.page === 1){
          dataList.value = arr
        }else{
          dataList.value.push(...arr)
        }
        pagination.total = res.data.total
      }
    }).finally(() => {
      downRefreshRef.value?.taggleRefreshState('isLoading', false)
      downRefreshRef.value?.taggleRefreshState('loading', false)
      cb&&cb()
    })
  }
  const loadMoreData = () => {
    pagination.page++
    getList()
  }
  const refreshList = () => {
    pagination.page = 1
    getList()
  }
  async function initPage() {
    refreshList()
  }
  onMounted(()=>{
    getList(endPageLoading)
  })
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="t('base.header.familyAccManage')">
        <!-- <template #rightContent>
          <div class="staff-manage-header-btn hk-flex hk-items-center" @click="pushName('FamilyAdd')">
            <span class="smh-mr-5">{{ t('base.addFamilyTxt') }}</span>
            <SvgIcon iconClass="add-staff-icon" size="18" color="#ffffff" />
          </div>
        </template> -->
      </HeaderTit>
    </template>
    <template #headerScreen>
      <div class="staff-manage-box">
        <SecondHeader :noScreen="true" />
      </div>
    </template>
    <template #default>
      <div class="staff-m-main-box hk-pt-noScreen">
        <DownRefresh ref="downRefreshRef" :dataList="dataList" :pagination="pagination" @onRefresh="refreshList" @onLoad="loadMoreData">
          <template #default="{ data }">
            <PeopleItem :existTime="true" :data="data" @click="pushName('FamiDetails', { id: data.id, homeId: data.homeId })" />
          </template>
        </DownRefresh>
      </div>
      <AddHandle @click="pushName('FamilyAdd')" />
    </template>
  </MainContainer>
</template>
<style lang="scss">
  @use '@/assets/peopleManageItem.scss';
</style>