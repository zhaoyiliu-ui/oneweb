<template>
    <div class="navbar">
         <!--侧边栏按钮 -->
        <div class="flex-box">
            <el-button @click="handleCollapse" >
                <el-icon><Expand/></el-icon>
            </el-button> 
            <!-- 导航栏：显示当前页面标题 -->
            <p class="page-title">{{ currentPageTitle }}</p>
        </div>
     <!-- 头部右侧：头像 + 用户名 + 下拉菜单 -->
<div class="flex-box">
  <!-- Element 下拉菜单组件 -->
  <el-dropdown @command="handleCommand">
    <!-- 下拉触发区域（点击/悬浮这里会展开菜单） -->
    <div class="flex-box">
      <!-- 头像组件 -->
      <el-avatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"/>
      <!-- 用户名 -->
      <p class="user-name">admin</p>
      <!-- 向下箭头图标 -->
      <el-icon><ArrowDown /></el-icon>
    </div>

    <!-- 下拉菜单内容（插槽） -->
    <template #dropdown>
      <!-- 下拉选项：command 是点击后传给 handleCommand 的值 -->
      <el-dropdown-item command="logout">退出登录</el-dropdown-item>
    </template>
  </el-dropdown>
</div>
    </div>
</template>
<script setup>
import { ArrowDown, Expand } from '@element-plus/icons-vue';
import { useAdminStore } from '@/stores/admin';
import { useRoute ,useRouter } from 'vue-router';
import { computed } from 'vue';
import { ElMessageBox } from 'element-plus';
import { logout } from '@/api/admin';

// 获取当前路由信息
const route = useRoute();
const router = useRouter();

// 计算当前页面标题
const currentPageTitle = computed(() => {
  return route.meta.title || '导航栏';
});

const handleCollapse = () => {
  useAdminStore().toggleCollapse();
}

const handleCommand = (command) => {
  if(command === 'logout'){
    // 退出登录逻辑
    ElMessageBox.confirm('确定退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      logout().then(() => {
        // 退出登录成功后，清除本地存储中的 token 和 userInfo
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        // 跳转到登录页
        router.push('/auth/login');
      });
    });
  }
}
</script>
<style scoped>
/* 弹性布局盒子：水平+垂直居中 */
.flex-box{
display: flex;          /* 开启弹性布局 */
justify-content: center; /* 水平方向居中 */
align-items: center;     /* 垂直方向居中 */
}

/* 导航栏容器样式 */
.navbar{
    height: 100%;                      
    display: flex;                         /* 开启弹性布局 */
    align-items: center;                  /* 内部元素垂直居中 */
    justify-content: space-between;        /* 左右元素两端对齐、中间自动留白 */
    padding:0 15px;                        /* 上下内边距0，左右内边距15px */
    background:white;                     /* 背景色设为白色 */
    box-shadow: 0 1px 4px rgba(0,21,41,0.08); /* 底部轻微阴影，营造层级感 */
    border-bottom: 1px solid #e5e7eb;      /* 底部灰色分隔边框 */
}
.page-title { 
margin-left: 20px;
font-size: 26px;
font-weight: bold;
color: #1f2937;
}
</style>
