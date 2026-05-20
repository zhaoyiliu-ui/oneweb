import { createApp } from 'vue'
import '@/style.css'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// 1. 引入路由
import router from './router' 
// 引入pinia
import { createPinia } from 'pinia'
// 创建pinia
const pinia = createPinia()

const app = createApp(App)

app.use(ElementPlus)
//  挂载pinia
app.use(pinia)
// 2. 使用路由
app.use(router)
// 3. 挂载
app.mount('#app')
// 4. 引入图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}