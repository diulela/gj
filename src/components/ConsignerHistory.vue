<script lang="ts" name="ConsignerHistory" setup>
  import { ref, computed, watch, onMounted } from 'vue'
  import { onClickOutside } from '@vueuse/core'
  import BaseInfoItem from '@/components/BaseInfoItem.vue';
  import { useHkToast } from '@/hooks/useHkToast'
  import { useDebounceFn } from '@vueuse/core'
  import { useConfigStore } from '@/stores/modules/config'
  import { cleanClientHistoryApi, delClientHistoryApi } from '@/api/global'
  import BaseItem from "@/components/BaseItem.vue";

  const props = withDefaults(defineProps<{
    label?: string
    isRequire?: boolean
    searchVal?: string
  }>(), {
    label: '',
    searchVal: '',
    isRequire: false
  })

  const emits = defineEmits(['onSelectClient'])

  const target = ref<any>(null)
  const showClearAll = ref<boolean>(false)
  const configStore = useConfigStore()
  const { hkMessage } = useHkToast()

  let defHistoryLs: any[] = []
  const inpHistoryLs = ref<any[]>([])
  const isOnFocus = ref<boolean>(false)
  const historyPopVisible = computed(()=>{
    return inpHistoryLs.value.length > 0 && isOnFocus.value
  })

  const highLight = computed(()=>{
    return (txt: string)=>{
      if(props.searchVal){
        const regex = new RegExp(props.searchVal, 'gi')
        return txt.replace(regex, (match) => {
            return `<span>${match}</span>`
          })
      }else{
        return txt
      }
    }
  })

  const throttledQuery = useDebounceFn(() => {
    const regex = new RegExp(props.searchVal, 'gi')
    const dataLs = defHistoryLs.filter((item: any)=>item.name.match(regex)||item.name.match(regex))
    inpHistoryLs.value = dataLs
  }, 500)

  watch(()=>props.searchVal, ()=>{
    throttledQuery()
  })

  const taggleClearAll = (val: boolean) => {
    showClearAll.value = val
  }

  const taggleOnFocus = (val: boolean) => {
    isOnFocus.value = val
  }

  const getData = async () => {
    defHistoryLs = await configStore.getClientHistory()
    inpHistoryLs.value = defHistoryLs
  }

  const clearAll = () => {
    cleanClientHistoryApi().then(res=>{
      if(res.code === 0){
        taggleOnFocus(false)
        showClearAll.value = false
        getData()
      }else{
        hkMessage(res.msg)
      }
    })
  }

  const selectClient = (item: {name: string}) => {
    taggleOnFocus(false)
    showClearAll.value = false
    emits('onSelectClient', item.name)
  }

  const delClientHistory = (client: string) => {
    delClientHistoryApi({ client }).then(res=>{
      if(res.code === 0){
        taggleOnFocus(false)
        showClearAll.value = false
        getData()
      }else{
        hkMessage(res.msg)
      }
    })
  }

  onClickOutside(target, event => {
    taggleOnFocus(false)
    showClearAll.value = false
  })

  onMounted(async ()=>{
    getData()
  })

  defineExpose({
    taggleOnFocus
  })
</script>

<template>
  <BaseItem 
    class="consigner-history-fbox" 
    ref="target" 
    iconName="icon-pay-human"
    :label="label" 
  >
    <div @click="taggleOnFocus(true)">
      <slot />
    </div>
    <div class="consigner-history-box" v-show="historyPopVisible">
      <div class="consigner-history-conetnt">
        <div class="consigner-history-item hk-flex hk-jbetween hk-items-center" v-for="item in inpHistoryLs" :key="item" @click="selectClient(item)">
          <div class="consigner-history-iteml hk-one-line" v-html="highLight(item.name)" />
          <SvgIcon class="consigner-history-itemr" iconClass="close-history-icon" color="#BFBFBF" v-if="showClearAll" @click.stop="delClientHistory(item.name)" />
        </div>
      </div>
      <div class="consigner-history-del hk-flex hk-jcenter hk-items-center">
        <span v-if="showClearAll" @click="clearAll">全部清空</span>
        <SvgIcon class="cost-del-history" @click="taggleClearAll(true)" iconClass="del-history-icon" color="#BFBFBF" v-else />
      </div>
    </div>
  </BaseItem>
</template>

<style lang="scss">
  .consigner-history-fbox{
    position: relative;
    z-index: 9;
    &.ripple-effect-editItem{
      &:active{
        &::before{
          background-color: transparent;
        }
      }
    }
  }
  .consigner-history-box{
    top: calc(100% + 10px);
    position: absolute;
    left: 0;
    max-width: 180px;
    min-width: 134px;
    z-index: 2;
    border-radius: 6px;
    background-color: #FFFFFF;
    box-shadow: 0px 0px 16px 0px rgba(0, 0, 0, 0.08);
    .consigner-history-conetnt{
      max-height: 180px;
      overflow-y: auto;
    }
    .consigner-history-item{
      padding: 0 16px;
      height: 52px;
      border-bottom: 0.5px solid #F0F0F0;
    }
    .consigner-history-iteml{
      font-size: 14px;
      line-height: 16px;
      color: #0D0D0D;
      max-width: 118px;
      margin-right: 10px;
      span{
        color: $mian-style-color;
      }
    }
    .consigner-history-itemr{
      width: 20px!important;
      height: 20px!important;
    }
    .consigner-history-del{
      height: 52px;
      span{
        font-size: 14px;
        color: #999999;
      }
    }
    .cost-del-history{
      width: 20px!important;
      height: 20px!important;
    }
  }
</style>