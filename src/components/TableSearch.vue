<template>
  <el-form ref="ruleFormRef" :model="formData">
    <!-- 表单伸缩显示 -->
    <el-row :gutter="24">
      <!-- 循环渲染表单项 -->
      <template v-for="item in formItemAttrs" :key="item.prop">
        <el-col v-bind="item.col">
          <el-form-item :label="item.label" :prop="item.prop">
            <!-- 动态组件：根据类型渲染输入框/下拉框 -->
            <component
              v-model="formData[item.prop]"
              :is="isComp(item.comp)"
              :placeholder="item.placeholder"
            >
              <!-- 下拉选择框专用插槽 -->
              <template v-if="item.comp === 'select'">
                <el-option label="全部" value="" />
                <el-option
                  v-for="opt in item.options"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </template>
            </component>
          </el-form-item>
        </el-col>
      </template>
    </el-row>
    <!-- 按钮区域 -->
    <el-row>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset(ruleFormRef)">重置</el-button>
    </el-row>
  </el-form>
</template>

<script setup>
import { reactive, computed, ref } from 'vue'


// 接收父组件配置
const props = defineProps({
  formItem: {
    type: Array,
    default: () => []
  }
})

// 定义事件
const emit = defineEmits(['search'])

// 给每个表单项自动加上响应式的列宽配置
const formItemAttrs = computed(() => {
  const { formItem } = props
  // 遍历并添加 col 布局属性
   formItem.forEach(item => {
    item.col = { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 }
  })
  return formItem
})

// 自动根据配置生成表单数据
const ruleFormRef = ref()
const formData = reactive(
 {}
)

// 动态组件映射
const isComp = (comp) => {
  return {
    input: 'el-input',
    select: 'el-select'
  }[comp]
}

// 查询
const handleSearch = () => {
  emit('search', formData)
}

// 重置
const handleReset = (formEl) => {
  if (!formEl) return
  formEl.resetFields()
  emit('search', formData)
  
}

</script>

<style scoped>
</style>