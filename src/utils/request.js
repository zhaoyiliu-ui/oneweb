import axios from "axios";
import { ElMessage } from "element-plus";

const service = axios.create({
  baseURL: '/api',
  timeout: 5000
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const { data, config } = response;
    // 假设后端返回格式：{ code: '200', data: ..., msg: '...' }
    if (data.code === '200' || data.code === 200) {
      return data.data;   // 直接返回业务数据，简化调用
    } else if (data.code === '401' || data.code === 401) {
      // 401 未授权：登录过期或未登录
      ElMessage.error(data.msg || '登录过期，请重新登录');
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      window.location.href = '/auth/login';
      return Promise.reject(data);
    } else {
      // 其他业务错误，只提示，不跳转
      ElMessage.error(data.msg || '操作失败');
      return Promise.reject(data);
    }
  },
  (error) => {
    // 网络错误、超时、HTTP 状态码不是 2xx 时进入这里
    // 如果是 401 状态码，跳转登录
    if (error.response && error.response.status === 401) {
      ElMessage.error('登录过期，请重新登录');
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      window.location.href = '/auth/login';
    } else {
      ElMessage.error(error.message || '请求失败');
    }
    return Promise.reject(error);
  }
);

export default service;
