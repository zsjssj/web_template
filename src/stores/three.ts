function func_threeStore() {
  //是否显示灯的模型
  const showLightModel = ref<boolean>(true);
  function setShowLightModel(types: boolean) {
    showLightModel.value = types;
  }
  //是否显示空调标签
  const showAirConditionerLabel = ref<boolean>(true);
  function setShowAirConditionerLabel(types: boolean) {
    showAirConditionerLabel.value = types;
  }

  //是否显示摄像头标签
  const showCameraLabel = ref<boolean>(true);
  function setShowCameraLabel(types: boolean) {
    showCameraLabel.value = types;
  }

  //是否显示环境设备的标签
  const showDeviceLabel = ref<boolean>(true);
  function setShowDeviceLabel(types: boolean) {
    showDeviceLabel.value = types;
  }

  //是否显示强弱电井门标签
  const showPowerDoorLabel = ref<boolean>(true);
  function setShowPowerDoorLabel(types: boolean) {
    showPowerDoorLabel.value = types;
  }

  return {
    showLightModel,
    setShowLightModel,
    showAirConditionerLabel,
    setShowAirConditionerLabel,
    showCameraLabel,
    setShowCameraLabel,
    showPowerDoorLabel,
    setShowPowerDoorLabel,
    showDeviceLabel,
    setShowDeviceLabel,
  };
}

export const useStoreThree = defineStore("three", func_threeStore, {
  persist: {
    pick: [],
    storage: sessionStorage,
  },
});
