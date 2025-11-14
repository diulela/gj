import { ref } from 'vue'
const useHandlePayDetails = () => {

  const confirmLoading = ref<boolean>(false)

  const rejectPopRef = ref<any>(null);
  const confirmPassPopRef = ref<any>(null);

  const rejectHandle = () => {
    rejectPopRef.value.taggleDialog(true)
  }

  const auditPass = () => {
    confirmPassPopRef.value.taggleDialog(true);
  };
  

  return {
    confirmLoading,

    rejectPopRef,
    confirmPassPopRef,
    rejectHandle,
    auditPass,
  }
}

export {
  useHandlePayDetails
}