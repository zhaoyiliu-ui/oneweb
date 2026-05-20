<template>
  <!-- 富文本编辑器组件 -->
  <div class="rich-editor">
    <div ref="toolbarRef" class="toolbar-container"></div>
    <div ref="editorRef" class="editor-container"></div>
  </div>
</template>

<script setup>
// 导入 WangEditor 编辑器
import { onMounted, onBeforeUnmount, watch, ref } from 'vue'
import { createEditor, createToolbar } from '@wangeditor/editor'
import '@wangeditor/editor/dist/css/style.css'

// 定义组件接收的props
const props = defineProps({
  // 编辑器内容（HTML格式）
  modelValue: {
    type: String,
    default: ''
  },
  // 是否禁用编辑器
  disabled: {
    type: Boolean,
    default: false
  }
})

// 定义组件发出的事件
const emit = defineEmits(['update:modelValue'])

// 编辑器实例
let editor = null
let toolbar = null

// 工具栏和编辑器的DOM引用
const toolbarRef = ref(null)
const editorRef = ref(null)

// 初始化编辑器
const initEditor = () => {
  // 创建编辑器
  editor = createEditor({
    selector: editorRef.value,
    html: props.modelValue,
    disabled: props.disabled,
    config: {
      placeholder: '请输入内容...',
      // 配置编辑器高度
      height: 400,
      // 配置工具栏
      toolbarKeys: [
        'bold', 'italic', 'underline', 'strike',
        '|',
        'fontSize',
        '|',
        'headings',
        '|',
        'list', 'todo',
        '|',
        'quote', 'code',
        '|',
        'link', 'uploadImage',
        '|',
        'undo', 'redo',
        '|',
        'clearStyle'
      ]
    }
  })

  // 创建工具栏
  toolbar = createToolbar({
    editor,
    selector: toolbarRef.value,
    config: {
      // 排除不需要的工具
      excludeKeys: []
    }
  })

  // 监听编辑器内容变化
  editor.on('change', () => {
    emit('update:modelValue', editor.getHtml())
  })
}

// 监听禁用状态变化
watch(() => props.disabled, (val) => {
  if (editor) {
    editor.disable(val)
  }
})

// 监听内容变化（外部更新）
watch(() => props.modelValue, (val) => {
  if (editor && val !== editor.getHtml()) {
    editor.setHtml(val)
  }
})

// 组件挂载时初始化
onMounted(() => {
  initEditor()
})

// 组件卸载时销毁编辑器
onBeforeUnmount(() => {
  if (editor) {
    editor.destroy()
    editor = null
  }
  if (toolbar) {
    toolbar.destroy()
    toolbar = null
  }
})
</script>

<style scoped>
.rich-editor {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.toolbar-container {
  border-bottom: 1px solid #e4e7ed;
  padding: 5px 10px;
}

.editor-container {
  min-height: 400px;
}
</style>
