import { createRouter,createWebHistory } from "vue-router";
import BackendLayout from '@/components/BackendLayout.vue'
import AuthLayout from "@/components/AuthLayout.vue";
import FrontendLayout from "@/components/FrontendLayout.vue";

//后台路由配置
const backendRoutes = [
  {
    path:'/back',
    redirect:'/back/dashboard',
    component:BackendLayout,
    children:[
      {
        path:'dashboard',
        component:()=>import('@/views/dashboard.vue'),
        meta:{
          title:'数据分析',
          icon:'PieChart'
        }
      },
       {
        path:'knowledge',
        component:()=>import('@/views/knowledge.vue'),
        meta:{
          title:'知识文章',
          icon:'ChatLineSquare'
        }
      },
       {
        path:'consultations',
        component:()=>import('@/views/consultations.vue'),
        meta:{
          title:'咨询记录',
          icon:'Message'
        }
      },
      {
        path:'emotional',
        component:()=>import('@/views/emotional.vue'),
        meta:{
          title:'情绪日志',
          icon:'User'
        }
      },
    ]
  },
  //登录路由
  {
    path:'/auth',
    component: AuthLayout,
    children:[
      {
        path:'login',
        component:()=>import('@/views/login.vue'),
        meta:{
          title:'登录'
        }
      },
      {
        path:'register',
        component:()=>import('@/views/register.vue'),
        meta:{
          title:'注册'
        }
      },
    ]
  }
];

//前台路由配置
const frontendRoutes = [
  {
    path:'/',
    component:FrontendLayout,
    children:[
      {
        path:'',
        component:()=>import('@/views/home.vue'),
        meta:{
          title:'首页'
        }
      },
      {
        path:'frontendknowledge',
        component:()=>import('@/views/frontendknowledge.vue'),
        meta:{
          title:'知识库'
        }
      },
      {
        path:'consultation',
        component:()=>import('@/views/consultation.vue'),
        meta:{
          title:'AI咨询'
        }
      },
      {
        path:'emotion-diary',
        component:()=>import('@/views/emotionDiary.vue'),
        meta:{
          title:'情绪日记'
        }
      },
      {
        path:'knowledge/article/:id',
        component:()=>import('@/views/articleDetail.vue'),
        props:true,
        meta:{
          title:'知识文章详情'
        }
      },
    ]
  },
]

//创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes: [...backendRoutes,...frontendRoutes],
});

//路由前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  if (token) {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    if (userInfo.userType == 2) {
      if (to.path.startsWith('/back')) {
        next();
      } else {
        next('/back/dashboard');
      }
    } else if (userInfo.userType == 1) {
      if (to.path.startsWith('/back')) {
        next('/');
      } else {
        next();
      }
    }
  } else {
    if (to.path.startsWith('/back')) {
      next('/auth/login');
    } else {
      next();
    }
  }
});

export default router;
