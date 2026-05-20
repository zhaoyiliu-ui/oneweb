<template>
    <!-- 文章新增/编辑弹窗组件 -->
    <el-dialog
        :title="isEdit ? '编辑文章' : '新增文章'"
        v-model="dialogVisible"
        width="70%"
        @close="handleClose"
    >
        <el-form ref="formRef" :model="formData" :rules="rules">
            <!-- 文章标题 -->
            <el-form-item label="文章标题" prop="title">
                <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable />
            </el-form-item>

            <!-- 所属分类 -->
            <el-form-item label="所属分类" prop="categoryId">
                <el-select v-model="formData.categoryId" placeholder="请选择所属分类" clearable>
                    <el-option v-for="item in categories" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>

            <!-- 文章摘要 -->
            <el-form-item label="文章摘要" prop="summary">
                <el-input type="textarea" v-model="formData.summary" placeholder="请输入文章摘要(可选)" maxlength="1000" show-word-limit :rows="4" />
            </el-form-item>

            <!-- 文章标签 -->
            <el-form-item label="标签" prop="tags">
                <el-select v-model="formData.tags" placeholder="请输入文章标签" multiple filterable allow-create style="width: 100%">
                    <el-option v-for="item in commonTags" :key="item" :label="item" :value="item" />
                </el-select>
            </el-form-item>

            <!-- 上传图片 -->
            <el-form-item label="封面图片">
                <div class="cover-upload">
                    <el-upload
                        class="avatar-uploader"
                        action="#"
                        :before-upload="beforeAvatarUpload"
                        :http-request="handleAvatarSuccess"
                        accept="image/*"
                        :show-file-list="false"
                    >
                        <div v-if="!imageUrl" class="cover-placeholder">
                           <p>点击上传封面</p>
                        </div>
                        <img class="cover-image" v-else :src="imageUrl" alt="封面图片">
                    </el-upload>
                    <div v-if="imageUrl" class="cover-remove">
                        <el-button type="danger" size="mini" @click="removeCover">移除封面</el-button>
                    </div>
                </div>
            </el-form-item>

            <!-- 文章内容 -->
            <el-form-item label="文章内容" prop="content">
                <el-input type="textarea" v-model="formData.content" placeholder="请输入文章内容" maxlength="100000" show-word-limit :rows="10" />
            </el-form-item>
        </el-form>

        <!-- 弹窗底部按钮 -->
        <template #footer>
            <el-button @click="handleClose">取消</el-button>
            <el-button type="primary" @click="handleSubmit">保存</el-button>
        </template>
    </el-dialog>
</template>
<script setup>
// 导入Vue响应式API
import { ref, computed, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, articleCreate, articleUpdate } from '@/api/admin'
import { fileBaseUrl } from '@/config/index.js'

// 定义组件接收的props
const props = defineProps({
  // 控制弹窗显示/隐藏的状态值（遵循v-model语法糖约定）
  modelValue: {
    type: Boolean,
    default: false
  },
  // 文章分类列表
  categories: {
    type: Array,
    default: () => []
  },
  // 编辑时的文章数据
  editData: {
    type: Object,
    default: null
  }
})

// 定义组件发出的事件
const emit = defineEmits(['update:modelValue', 'success'])

// 表单引用
const formRef = ref(null)

// 判断是否为编辑模式
const isEdit = computed(() => !!props.editData)

// 计算属性：将props的modelValue转换为可双向绑定的对象
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

// 表单数据
const formData = reactive({
  title: '',
  content: '',
  coverImage: '',
  categoryId: 0,
  summary: '',
  tags: [],
  id: ''
})

// 封面图片URL
const imageUrl = ref('')

// 文章情感状态选项
const commonTags = ['绝望崩溃', '消沉抑郁', '焦虑烦躁', '低落不悦', '平静淡然', '轻松惬意', '愉悦舒心', '欢欣满足', '兴奋欣喜', '极致幸福']

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择所属分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
  ]
}

// 监听弹窗显示状态
watch(() => props.modelValue, async (val) => {
  if (val) {
    if (props.editData) {
      // 编辑模式，填充数据
      await nextTick()
      formData.title = props.editData.title || ''
      formData.categoryId = props.editData.categoryId || 0
      formData.summary = props.editData.summary || ''
      formData.tags = props.editData.tags ? props.editData.tags.split(',').filter(Boolean) : []
      formData.id = props.editData.id || ''
      formData.coverImage = props.editData.coverImage || ''
      imageUrl.value = formData.coverImage ? `${fileBaseUrl}${formData.coverImage}` : ''
      // 富文本内容单独设置
      await nextTick()
      formData.content = props.editData.content || ''
    } else {
      // 新增模式，重置表单
      resetForm()
    }
  }
})

// 重置表单
const resetForm = () => {
  formData.title = ''
  formData.content = ''
  formData.coverImage = ''
  formData.categoryId = 0
  formData.summary = ''
  formData.tags = []
  formData.id = ''
  imageUrl.value = ''
}

// 弹窗关闭处理函数
const handleClose = () => {
  dialogVisible.value = false
}

// 上传图片前校验
const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('上传图片只能是 JPG/PNG/GIF 格式!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('上传图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 上传图片成功
const handleAvatarSuccess = async ({ file }) => {
  const uuid = crypto.randomUUID()
  const fileRes = await uploadFile(file, {
    businessId: uuid
  })
  imageUrl.value = `${fileBaseUrl}${fileRes.filePath}`
  formData.coverImage = fileRes.filePath
}

// 移除封面
const removeCover = () => {
  imageUrl.value = ''
  formData.coverImage = ''
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    // 表单验证
    await formRef.value.validate()
    
    // 处理标签数据
    const submitData = {
      ...formData,
      tags: Array.isArray(formData.tags) ? formData.tags.join(',') : formData.tags
    }

    // 调用API
    if (isEdit.value) {
      await articleUpdate(submitData)
      ElMessage.success('文章编辑成功')
    } else {
      await articleCreate(submitData)
      ElMessage.success('文章创建成功')
    }

    // 关闭弹窗并通知父组件
    emit('success')
    handleClose()
  } catch (error) {
    // 验证失败时不显示错误提示
    if (error !== false) {
      ElMessage.error(isEdit.value ? '文章编辑失败' : '文章创建失败')
    }
  }
}
</script>
<style scoped>
.cover-placeholder {
  width: 200px;
  height: 120px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #8b949e;
  background: #f6f8fa;
  flex-direction: column;
  cursor: pointer;
}

.cover-image {
  width: 200px;
  height: 120px;
  display: block;
}

.cover-upload {
  display: flex;
  align-items: center;
  gap: 15px;
}

.cover-remove {
  margin-top: 5px;
}
</style>
