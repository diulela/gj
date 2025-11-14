<script lang="ts" setup>
  import { ref, onMounted } from 'vue'
  import { useI18n } from '@/hooks/useI18n'
  import { useHkToast } from '@/hooks/useHkToast'
  import { getShare } from '@/api/home'

  const { t } = useI18n()
  const { hkMessage } = useHkToast()
  const inviteLink = ref('')
  const gainShareData = () => {
    getShare({
      identifyType: 1
    }).then(res=>{
      if(res.code === 0){
        inviteLink.value = res.data.shareCode
      }else{
        hkMessage(res.msg)
      }
    })
  }
  onMounted(async ()=>{
    gainShareData()
  })
</script>
<template>
  <MainContainer>
    <template #headerStatistic>
      <div>
        <div class="aux-box-4px"></div>
        <SecondHeader :noScreen="true"></SecondHeader>
      </div>
    </template>
    <div class="staff-add-content hk-pt-noScreen">
      <AddMember :inviteLink="inviteLink" :typ="1" />
    </div>
  </MainContainer>
</template>
<style lang="scss">
  .staff-minw-168 {
    min-width: 168px;
  }
  .staff-add-content {
    .screen-box {
      .screen-item {
        width: 50%;
        display: flex;
        display: -webkit-flex;
        align-items: center;
        justify-content: center;

        .news-select-value {
          font-size: 13px;
          line-height: 1.1;
          color: #fff;
          margin-right: 4px;
        }

        .month-select-value {
          font-size: 13px;
          font-weight: 400;
        }
      }
    }
  }
</style>