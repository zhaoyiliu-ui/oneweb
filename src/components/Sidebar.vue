<template>
  <div class="main-style">
    <el-aside :width="isCollapse ? '64px' : '264px'" class="aside-box">
      <!-- 品牌区域：折叠时隐藏文字 -->
      <div class="brand">
        <el-image 
          style="width: 50px;height: 50px;margin-right: 15px;" 
          :src="iconUrl" 
          alt=""
        />
        <!-- 折叠时隐藏标题 -->
        <div class="info-card" v-show="!isCollapse">
          <h1 class="brand-title">心理健康AI助手</h1>
          <p class="brand-subtitle">管理后台</p>
        </div>
      </div>

      <!-- 菜单 -->
      <el-menu
        :collapse="isCollapse"
        :collapse-transition="false"
        class="menu-style"
        default-active="/dashboard"
        @select="selectMenu"
      >
        <el-menu-item
          v-for="item in router.options.routes[0]?.children || []"
          :key="item.path"
          :index="item.path"
        >
          <el-icon><component :is="item.meta.icon" /></el-icon>
          <span>{{ item.meta.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { computed } from 'vue';
import { useAdminStore } from '@/stores/admin';

const adminStore = useAdminStore();
const isCollapse = computed(() => adminStore.isCollapse);

// 路由
const router = useRouter();

// 图片
const iconUrl = new URL('../assets/images/机器人.png', import.meta.url).href;

// 菜单跳转（正确写法）
const selectMenu = (index) => {
  router.push(index); 
};

// 菜单事件
const handleOpen = () => {};
const handleClose = () => {};
</script>

<style scoped>
/* 全屏高度 */
.main-style {
  height: 100vh;
}

/* 侧边栏 */
.aside-box {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
}

/* 菜单高度自适应 */
.menu-style {
  flex: 1;
  overflow-y: auto;
  border-right: none;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  min-height: 50px;
}

/* 标题样式 */
.info-card > .brand-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 5px;
  color: #1f2937;
}
.info-card > .brand-subtitle {
  font-size: 14px;
  color: #6b7280;
}
</style>