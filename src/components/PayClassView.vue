<script lang="ts" name="PayClassView" setup>

  const props = withDefaults(defineProps<{
    currency?: string
    list?: any
    sort: number
  }>(), {
    currency: '',
    sort: 0,
    list: () => ([])
  })

  const emits = defineEmits(['onHandleItem', 'onChangeSort'])

  const toHandle = (data: any) => {
    emits('onHandleItem', data)
  }
  const toChangeSort = () => {
    emits('onChangeSort')
  }


</script>
<template>
  <div class="home-pay-class-box">
    <div class="hdetails-card-header hdetails-card-p hk-flex hk-jbetween hk-items-center">
      <span class="hdetails-card-tit">支出分类({{ currency }})</span>
      <SvgIcon 
        class="price-sort-icon" 
        :iconClass="sort===0?'price-sort-val':'price-sort-name'" 
        color="#999999" 
        @click="toChangeSort"
      />
    </div>
    <div class="home-pay-class-content hk-flex">
      <div class="pay-class-item" v-for="(item, index) in list" :key="index">
        <DataInfoItem :valData="item" :haveArrow="true" @onHandle="toHandle" />
      </div>
      <div class="data-empty-fbox" v-if="list.length === 0">
        <hk-empty />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
  .price-sort-icon{
    width: 20px!important;
    height: 20px!important;
  }
</style>