import { defineStore } from 'pinia'

export const useSignStore = defineStore('sign', {
  state: () => ({
    name: '',
    authorQQ: '',
    companyQQ: '',
    customQRcodeColor: '',
    signPixel: "256",
    AutoOpenSign: true,
    AutoOpenExport: true,
    rememberInfo: true,
    OrginWater: false,
    XMPCopyRight: false,
    CustomWaterMark: '',
    processProgress: 0, // 当前进度值
    totalProcesses: 0 // 总处理数量
  }),
  
  getters: {
    getSignData: (state) => {
      return {
        name: state.name,
        authorQQ: state.authorQQ,
        companyQQ: state.companyQQ,
        customQRcodeColor: state.customQRcodeColor,
        signPixel: state.signPixel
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

    setAutoOpenSign(value) {
      this.AutoOpenSign = value
    },

    setOrginWater(value) {
      this.OrginWater = value
    },

    setAutoOpenExport(value) {
      this.AutoOpenExport = value
    },

    setSignPixel(value) {
      this.signPixel = value
    },

    setCustomWarterMark(value) {
      this.CustomWarterMark = value
    },

    setXMPCopyRight(value) {
      this.XMPCopyRight = value
    },
    
    updateAll(data) {
      this.name = data.name || this.name
      this.authorQQ = data.authorQQ || this.authorQQ
      this.companyQQ = data.companyQQ || this.companyQQ
      this.customQRcodeColor = data.customQRcodeColor || this.customQRcodeColor
      this.AutoOpenSign = data.AutoOpenSign !== undefined ? data.AutoOpenSign : this.AutoOpenSign
      this.AutoOpenExport = data.AutoOpenExport !== undefined ? data.AutoOpenExport : this.AutoOpenExport
      this.signPixel = data.signPixel || this.signPixel
      this.OrginWater = data.OrginWater !== undefined ? data.OrginWater : this.OrginWater
      this.CustomWarterMark = data.CustomWarterMark || this.CustomWarterMark
      this.XMPCopyRight = data.XMPCopyRight !== undefined ? data.XMPCopyRight : this.XMPCopyRight
      this.rememberInfo = data.rememberInfo !== undefined ? data.rememberInfo : this.rememberInfo
    },
    
    reset() {
      this.name = ''
      this.authorQQ = ''
      this.companyQQ = ''
      this.customQRcodeColor = ''
      this.processProgress = 0
      this.totalProcesses = 0
      this.AutoOpenSign = true
      this.AutoOpenExport = true
      this.signPixel = "256"
      this.OrginWater = false
      this.CustomWarterMark = ''
      this.XMPCopyRight = false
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