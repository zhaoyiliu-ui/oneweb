<template>
  <!-- 知识文章管理页面 -->
  <div>
    <!-- 页面头部组件：显示标题和操作按钮 -->
    <PageHead title="知识文章">
      <template #buttons>
        <!-- 新增文章按钮 -->
        <el-button type="primary" @click="openAddDialog">新增</el-button>
      </template>
    </PageHead>
    <!-- 表格搜索组件：根据formItem配置渲染搜索表单 -->
    <TableSearch :formItem="formItem" @search="handleSearch" />
    <!-- 表格组件：显示文章列表 -->
       <el-table :data="tableData"  style="width: 100%;margin-top:25px">
      <!-- 文章标题列 -->
      <el-table-column  label="文章标题" width="200" fixed="left" >
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <el-icon><timer/></el-icon>
            <span>{{scope.row.title}}</span>
          </div>
        </template>
      </el-table-column>
      <!-- 分类列 -->
      <el-table-column label="分类" width="200" >
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <el-icon><timer/></el-icon>
            <span>{{categoryMap[scope.row.categoryId]}}</span>
          </div>
        </template>
      </el-table-column>
      <!-- 作者列 -->
      <el-table-column label="作者" width="150" >
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <span>{{scope.row.authorName}}</span>
          </div>
        </template>
      </el-table-column>
       <!-- 阅读量列 -->
      <el-table-column label="阅读量" width="150" >
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <span>{{scope.row.readCount}}</span>
          </div>
        </template>
      </el-table-column>
      <!-- 发布时间列 -->
      <el-table-column label="发布时间" width="150" >
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <span>{{scope.row.publishedAt}}</span>
          </div>
        </template>
      </el-table-column>
      <!-- 状态列 -->
      <el-table-column label="状态" width="100" >
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{getStatusText(scope.row.status)}}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 操作列 -->
      <el-table-column label="操作" width="300" fixed="right">
        <template #default="scope">
            <el-button text type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button v-if="scope.row.status === 0 || scope.row.status === 2" type="success" text @click="handlePublish(scope.row)">发布</el-button>
            <el-button v-if="scope.row.status === 1" type="warning" text @click="handleOffline(scope.row)">下线</el-button>
            <el-button text type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页组件 -->
    <el-pagination
      style="margin-top:25px"
      layout=" prev, pager, next"
      :total="pagination.total"
      :page-size="pagination.size"
      @change="handleChange"
    />
    <!-- 文章弹窗组件 -->
    <ArticleDialog 
      v-model:modelValue="dialogVisible" 
      :categories="categories"
      :editData="editArticle"
      @success="handleRefresh"
    />
  </div>
</template>

<script setup>
// 导入Vue响应式API
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// 导入页面头部组件
import PageHead from '@/components/PageHead.vue'
// 导入表格搜索组件
import TableSearch from '@/components/TableSearch.vue'
import { categoryTree, articlePage, getArticleDetail, articlePublish, articleDelete } from '@/api/admin'
// 导入文章弹窗组件
import ArticleDialog from '@/components/ArticleDialog.vue'

// 搜索表单配置项：定义搜索字段的类型、属性和标签
const formItem = [
  {
    comp: 'input',           // 组件类型：输入框
    prop: 'title',           // 字段名
    label: '文章标题',       // 标签显示文本
    placeholder: '请输入文章标题'  // 占位提示
  },
  {
    comp: 'select',          // 组件类型：下拉选择框
    prop: 'categoryId',      // 字段名
    label: '分类',           // 标签显示文本
    placeholder: '请选择分类'  // 占位提示
    // options动态从接口获取
  },
    {
    comp: 'select',           
    prop: 'status',           
    label: '状态',       
    placeholder: '请选择状态' ,options:[
      {label:'草稿',value:0},
      {label:'已发布',value:1},
      {label:'已下线',value:2},
    ]
  },
]
//分页参数
const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
})

const handleSearch = async (formData) => {
  // 触发搜索逻辑
  const params = {
    ...pagination,
    ...formData,
  }
  const {records,total} = await articlePage(params)
  tableData.value = records
  pagination.total = total
}

// 分页组件改变时触发
const handleChange = (page) => {
  pagination.currentPage = page
  handleSearch()
}

// 分类映射对象：用于快速查找分类名称（id -> name）
const categoryMap = reactive({})
// 分类下拉选项列表
const categories = ref([])
// 文章列表数据
const tableData = ref([])
// 弹窗显示状态
const dialogVisible = ref(false)
// 编辑的文章数据
const editArticle = ref(null)

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '草稿',
    1: '已发布',
    2: '已下线'
  }
  return statusMap[status] || '未知'
}

// 获取状态标签类型
const getStatusType = (status) => {
  const typeMap = {
    0: 'info',
    1: 'success',
    2: 'warning'
  }
  return typeMap[status] || 'info'
}

// 打开新增弹窗
const openAddDialog = () => {
  editArticle.value = null
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditDialog = (row) => {
  editArticle.value = { ...row }
  dialogVisible.value = true
}

// 发布文章
const handlePublish = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要发布「${row.title}」文章吗？`,
      '确认发布',
      {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    await articlePublish(row.id, { status: 1 })
    ElMessage.success('文章发布成功')
    
    // 直接更新列表状态
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value[index].status = 1
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('发布文章失败:', error)
      ElMessage.error(error?.msg || error?.message || '发布失败')
    }
  }
}

// 下线文章
const handleOffline = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要下线「${row.title}」文章吗？`,
      '确认下线',
      {
        confirmButtonText: '确定下线',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await articlePublish(row.id, { status: 2 })
    ElMessage.success('文章已下线')
    
    // 直接更新列表状态
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value[index].status = 2
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('下线文章失败:', error)
      ElMessage.error(error?.msg || error?.message || '下线失败')
    }
  }
}

// 删除文章
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除「${row.title}」文章吗？`,
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'danger'
      }
    )
    
    await articleDelete(row.id)
    ElMessage.success('文章删除成功')
    handleRefresh()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 刷新文章列表
const handleRefresh = () => {
  pagination.currentPage = 1
  handleSearch()
}

// 组件挂载时执行
onMounted(async () => {
  // 调用分类树接口获取分类数据
  const data = await categoryTree()
  
  // 将分类数据转换为下拉选项格式
  categories.value = data.map(item => {
    categoryMap[item.id] = item.categoryName  // 建立id到名称的映射
    return {
      label: item.categoryName,  // 显示文本
      value: item.id             // 实际值
    }
  })
  
  // 将选项赋值给表单配置，实现动态下拉菜单
  formItem[1].options = categories.value
  
  // 初始化加载文章列表
  handleSearch()
})
</script>
