<script setup lang="ts" name="AddHandle">
</script>
<template>
  <div class="add-handle-bottom">
    <img src="@/assets/images/add-handle-w.png" alt="">
  </div>
</template>
<style lang="scss">
  .add-handle-bottom{
    position: fixed;
    bottom: 48px;
    z-index: 9;
    left: 50%;
    height: 46px;
    width: 46px;
    margin-left: -23px;
    border-radius: 50%;
    background-color: $mian-style-color;
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0px 3px 8px 0px rgba(6, 67, 66, 0.2);
    img{
      display: block;
      width: 15px;
      height: 15px;
    }
  }
</style>