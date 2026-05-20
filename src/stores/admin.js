import { defineStore } from "pinia"
import { ref } from "vue"

// 定义并导出 store
export const useAdminStore = defineStore("admin", () => {
  // 侧边栏是否折叠
  const isCollapse = ref(false)

  // 切换折叠/展开
  const toggleCollapse = () => {
    isCollapse.value = !isCollapse.value
  }

  // 必须 return，外部才能访问变量和方法
  return {
    isCollapse,
    toggleCollapse
  }
})