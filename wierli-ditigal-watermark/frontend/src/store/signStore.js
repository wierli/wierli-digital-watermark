import { defineStore } from 'pinia'

export const useSignStore = defineStore('sign', {
  state: () => ({
    name: '',
    authorQQ: '',
    companyQQ: '',
    customQRcodeColor: '',
    processProgress: 0, // 当前进度值
    totalProcesses: 0 // 总处理数量
  }),
  
  getters: {
    getSignData: (state) => {
      return {
        name: state.name,
        authorQQ: state.authorQQ,
        companyQQ: state.companyQQ,
        customQRcodeColor: state.customQRcodeColor
      }
    },
    // 计算百分比进度
    progressPercentage: (state) => {
      if (state.totalProcesses === 0) return 0
      // 计算进度百分比，最大为90%，留10%给最终完成
      const percentage = (state.processProgress / state.totalProcesses) * 90
      return Math.min(Math.round(percentage), 90)
    }
  },
  
  actions: {
    setName(value) {
      this.name = value
    },
    
    setAuthorQQ(value) {
      this.authorQQ = value
    },
    
    setCompanyQQ(value) {
      this.companyQQ = value
    },
    
    setCustomQRcodeColor(value) {
      this.customQRcodeColor = value
    },
    
    updateAll(data) {
      this.name = data.name || this.name
      this.authorQQ = data.authorQQ || this.authorQQ
      this.companyQQ = data.companyQQ || this.companyQQ
      this.customQRcodeColor = data.customQRcodeColor || this.customQRcodeColor
    },
    
    reset() {
      this.name = ''
      this.authorQQ = ''
      this.companyQQ = ''
      this.customQRcodeColor = ''
      this.processProgress = 0
      this.totalProcesses = 0
    },
    
    // 设置处理进度
    setProcessProgress(value) {
      this.processProgress = value
    },
    
    // 设置总处理数量
    setTotalProcesses(value) {
      this.totalProcesses = value
    },
    
    // 重置进度
    resetProgress() {
      this.processProgress = 0
      this.totalProcesses = 0
    }
  }
})