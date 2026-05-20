<template>
  <div class="backend-layout">
    <el-container class="main-container">
      <Sidebar />
      <el-container>
        <el-header><Navbar /></el-header>
        <el-main class="main-content">
          <router-view class="content-container"></router-view>
        </el-main>
        
      </el-container>
    </el-container>
  </div>
</template>
<script setup >
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';
</script>
<style  scoped>
.backend-layout { 
height: 100vh;
}
 .backend-layout>.main-container {
  /* 继承父亲的高度 */
  height: 100%;
}
.content-container {
  min-height: calc(100% - 72px);    /* 减去高度和留白 */
  background-color: #fff;
  padding: 20px;
}
.el-header { 
height:70px !important;

}
</style>

