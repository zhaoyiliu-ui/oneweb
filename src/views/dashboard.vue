<template>
    <div class="dashboard-container">
        <!-- 四个小组件 -->
        <el-row :gutter="20">
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div  class="card-content">
                        <div class="avatar users">
                            <el-image :src="iconUrl1" style="width: 40px;height: 40px;"/>
                        </div>
                        <div class="info">
                            <p class="title">总用户数</p>
                            <p class="number">{{ aiData.systemOverview.totalUsers }}</p>
                            <p class="subtitle-title">活跃用户数:{{ aiData.systemOverview.activeUsers }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview" >
                    <div class="card-content">
                        <div class="avatar like">
                            <el-image :src="iconUrl2" style="width: 40px;height: 40px;"/>
                        </div>
                        <div class="info">
                            <p class="title">情绪日志</p>
                            <p class="number">{{ aiData.systemOverview.totalDiaries }}</p>
                            <p class="subtitle-title">今日新增:{{ aiData.systemOverview.todayNewDiaries }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div  class="card-content">
                        <div class="avatar comments">
                            <el-image :src="iconUrl3" style="width: 40px;height: 40px;"/>
                        </div>
                        <div class="info">
                            <p class="title">咨询会话</p>
                            <p class="number">{{ aiData.systemOverview.totalSessions }}</p>
                            <p class="subtitle-title">今日新增:{{ aiData.systemOverview.todayNewSessions }}</p> 
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div  class="card-content">
                        <div class="avatar smile">
                            <el-image :src="iconUrl4" style="width: 40px;height: 40px;"/>
                        </div>
                        <div class="info">
                            <p class="title">平均情绪</p>
                            <p class="number">{{ aiData.systemOverview.avgMoodScore }}</p>  
                            <p class="subtitle-title">情绪健康指数</p>  
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <!-- 两个中图表 -->
        <el-row style="margin-top: 20px;" :gutter="20">
            <el-col :span="12">
                <el-card style="width: 100%;">
                    <template #header>
                        <div class="card-header">情绪趋势分析</div>
                    </template>
                    <div class="chart-content">
                        <div ref="emotionChartRef" style="height: 300px;width: 100%;"></div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card  style="width: 100%;">
                    <template #header>
                        <div class="card-header">咨询会话统计</div>
                    </template>
                    <div class="chart-content">
                        <div  v-if="aiData.consultationStats" class="consultation-stats">
                            <div class="stat-item">
                                <div class="title">总会话数</div>
                                <div class="stat-value">{{ aiData.consultationStats.totalSessions }}</div>
                            </div>
                            <div class="stat-item">
                                <div class="title">平均时长</div>       
                                <div class="stat-value">{{ aiData.consultationStats.avgDurationMinutes }}</div>
                            </div>
                            <div class="stat-item">
                                <div class="title">活跃用户</div>
                                <div class="stat-value">{{ aiData.systemOverview.activeUsers }}</div>       
                            </div>
                        </div>
                        <div ref="consultationChartRef" style="height: 200px;width: 100%;"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <!-- 一个大图表 -->
        <el-row style="margin-top: 20px;">
            <el-col :span="24">
                <el-card style="width: 100%;">
                    <template #header>
                        <div class="card-header">用户活跃度趋势</div>
                    </template>
                    <div class="chart-content-large">
                        <div v-if="!aiData.userActivity?.length" class="empty-chart">
                        <el-empty description="暂无用户活跃度数据" />
                    </div>
                    <div v-else ref="userActivityChartRef" style="height: 300px; width: 100%;"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>
<script setup>
import {getAnalyticsDveriew} from '@/api/admin'
import {onMounted,ref,nextTick} from 'vue'
import * as echarts from 'echarts'

//图片引入
const  iconUrl1 =new URL('@/assets/images/users.png',import.meta.url).href
const  iconUrl2 =new URL('@/assets/images/like.png',import.meta.url).href
const  iconUrl3 =new URL('@/assets/images/comments.png',import.meta.url).href
const  iconUrl4 =new URL('@/assets/images/smile.png',import.meta.url).href

const aiData = ref({})

//初始化图表
const initChart = () => {
    initEmotChart()
    initConsultationChart() 
    initUserActivityChart() 
}

//情绪趋势分析图表
let enotionChart = null
const emotionChartRef = ref(null)
const initEmotChart = () => {
    if(!emotionChartRef.value) return
    
    // 检查数据是否存在
    if(!aiData.value.emotionTrend || !Array.isArray(aiData.value.emotionTrend) || aiData.value.emotionTrend.length === 0) {
        console.warn('情绪趋势数据为空')
        return
    }
    
    //销毁现有图表
    if(enotionChart) {
        enotionChart.dispose()
        enotionChart = null
    }
    //创建echarts实例
    enotionChart = new echarts.init(emotionChartRef.value)
    //获取情绪趋势数据
    const TrendData = aiData.value.emotionTrend
    
    //配置
    const option={
        title: {
            text: '情绪趋势分析',
            textStyle: {
                fontSize: 16,
                color: '#2d3436',
                fontWeight: 600
            },
            top: 10,
            left: 'center'
        },
        tooltip: {
            trigger: 'axis',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['平均情绪评分','记录数量'],
            top: 40,
        },
        xAxis: {
            type: 'category',
            data: TrendData.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: '#2d3436'
                }
            }
        },
        yAxis: [{
            type: 'value',
            name: '情绪评分',
            position: 'left',
            axisLine: {
                lineStyle: {
                    color: '#2d3436'
                }
            }
        },
        {
            type: 'value',
            name: '记录数量',
            position: 'right',
            axisLine: {
                lineStyle: {
                    color: '#2d3436'
                }
            }
        }
    ],
        series: [
            {
                name: '平均情绪评分',
                type: 'line',
                data: TrendData.map(item => item.avgMoodScore),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#faebaf'
                },
                itemStyle: {
                    color: '#faebaf'
                }
            },
            {
                name: '记录数量',
                type: 'line',
                data: TrendData.map(item => item.recordCount),  
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#eeb5a3'
                },
                itemStyle: {
                    color: '#eeb5a3'
                }
            }
        ],
        grid: {//控制容器样式
        top: 80,
        bottom: '3%',
        left: '3%',
        right: '4%'
    }
    }
   

    //设置图表选项
    enotionChart.setOption(option)
}

//咨询统计图表
let consultationChart = null
const consultationChartRef = ref(null)
const initConsultationChart = () => {
    if(!consultationChartRef.value) return
    
    // 检查数据是否存在
    if(!aiData.value.consultationStats || !aiData.value.consultationStats.dailyTrend) {
        console.warn('咨询统计数据为空')
        return
    }
    
    //销毁现有图表
    if(consultationChart) {
        consultationChart.dispose()
        consultationChart = null
    }
    //创建echarts实例
    consultationChart =  echarts.init(consultationChartRef.value)
    //获取咨询统计数据数据
    const dailyTrend = aiData.value.consultationStats.dailyTrend
    const option = {
  title: {
    text: '咨询活动统计',
    textStyle: {
      fontSize: 16,
      fontWeight: 600,
      color: '#2d3436'
    },
    left: 'center',
    top: 10
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#fab1a0',
    borderWidth: 1,
    textStyle: {
      color: '#2d3436'
    }
  },
  legend: {
    data: ['会话数量', '参与用户数'],
    top: 40,
    textStyle: {
      color: '#636e72'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: 80,
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: dailyTrend.map(item => item.date),
    axisLine: {
      lineStyle: {
        color: 'rgba(244, 162, 97, 0.3)'
      }
    },
    axisLabel: {
      color: '#636e72'
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      color: '#636e72'
    },
    axisLine: {
      lineStyle: {
        color: 'rgba(244, 162, 97, 0.3)'
      }
    },
    splitLine: {
      lineStyle: {
        color: 'rgba(244, 162, 97, 0.1)'
      }
    }
  },
  series: [
    {
      name: '会话数量',
      type: 'bar',
      data: dailyTrend.map(item => item.sessionCount),
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#74b9ff' },
            { offset: 1, color: '#0984e3' }
          ]
        }
      },
      barWidth: '40%'
    },
    {
      name: '参与用户数',
      type: 'bar',
      data: dailyTrend.map(item => item.userCount),
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#fdcb6e' },
            { offset: 1, color: '#f39c12' }
          ]
        }
      },
      barWidth: '40%'
    }
  ]
}
consultationChart.setOption(option)
}

//用户活跃度趋势图表
let userActivityChart = null
const userActivityChartRef = ref(null)

const initUserActivityChart = () => {
        if (!userActivityChartRef.value) {
            return
        }
        if (!aiData.value.userActivity || !Array.isArray(aiData.value.userActivity) || aiData.value.userActivity.length === 0) {
            return
        }
        // 销毁现有图表
        if (userActivityChart) {
            userActivityChart.dispose()
            userActivityChart = null
        }
        // 创建echarts实例
        userActivityChart = echarts.init(userActivityChartRef.value)
        // 获取用户活跃度趋势数据
        const activityData = aiData.value.userActivity
        // 设置图表选项
        const option = {
            title: {
                text: '用户活跃度趋势',
                textStyle: {
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#2d3436'
                },
                left: 'center',
                top: 10
            },
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#fab1a0',
                borderWidth: 1,
                textStyle: {
                    color: '#2d3436'
                }
            },
            legend: {
                data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
                top: 40,
                textStyle: {
                    color: '#636e72'
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: 80,
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: activityData.map(item => item.date),
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                axisLabel: {
                    color: '#636e72'
                }
            },
            yAxis: {
                type: 'value',
                axisLabel: {
                    color: '#636e72'
                },
                axisLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.3)'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: 'rgba(244, 162, 97, 0.1)'
                    }
                }
            },
            series: [
                {
                    name: '活跃用户',
                    type: 'line',
                    data: activityData.map(item => item.activeUsers),
                    smooth: true,
                    lineStyle: {
                        width: 3,
                        color: '#a29bfe'
                    },
                    itemStyle: {
                        color: '#a29bfe'
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
                                { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }
                            ]
                        }
                    }
                },
                {
                    name: '新增用户',
                    type: 'line',
                    data: activityData.map(item => item.newUsers),
                    smooth: true,
                    lineStyle: {
                        width: 3,
                        color: '#fdcb6e'
                    },
                    itemStyle: {
                        color: '#fdcb6e'
                    }
                },
                {
                    name: '日记用户',
                    type: 'line',
                    data: activityData.map(item => item.diaryUsers),
                    smooth: true,
                    lineStyle: {
                        width: 3,
                        color: '#00b894'
                    },
                    itemStyle: {
                        color: '#00b894'
                    }
                },
                {
                    name: '咨询用户',
                    type: 'line',
                    data: activityData.map(item => item.consultationUsers),
                    smooth: true,
                    lineStyle: {
                        width: 3,
                        color: '#fab1a0'
                    },
                    itemStyle: {
                        color: '#fab1a0'
                    }
                }
            ]
        }
        userActivityChart.setOption(option)
}

onMounted(async () => {
    try {
        const res = await getAnalyticsDveriew()
        console.log('获取到的数据:', res)
        aiData.value = res
        
        // 检查用户活跃度数据结构
        console.log('userActivity:', aiData.value.userActivity)
        console.log('dailyTrend:', aiData.value.userActivity?.dailyTrend)
        
        // 等待DOM更新完成后再初始化图表
        await nextTick()
        console.log('DOM已更新，开始初始化图表')
        // 数据加载完成后再初始化图表
        initChart()
    } catch (error) {
        console.error('获取数据失败:', error)
    }
})
</script>
<style lang="scss" scoped>
.dashboard-container {
    padding: 20px;
    
    .card-header {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
    }
    
    .card-content {
      display: flex;
      align-items: center;
      .avatar {
        margin-right: 12px;
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        &.users {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        &.like {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }
        &.comments {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }
        &.smile {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }
      }
      .info {
        .title {
          font-size: 14px;
          color: #7f8c8d;
          margin-bottom: 4px;
        }
        .value {
          font-size: 24px;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 4px
        }
        .subtitle-title {
          font-size: 12px;
          color: #95a5a6;
        }
      }
    }
    .chart-content {
      padding: 20px;
      min-height: 300px;
      position: relative;
      
      :deep(.echarts-container) {
        width: 100% !important;
        height: 300px !important;
      }

      .consultation-stats {
        display: flex;
        justify-content: space-around;
        margin-bottom: 20px;

        .stat-item {
          text-align: center;

          .title {
            font-size: 14px;
            color: #606266;
            margin-bottom: 8px;
          }

          .stat-value {
            font-size: 24px;
            font-weight: 700;
            color: #303133;
          }
        }
      }
    }
    
    .chart-content-large {
      padding: 20px;
      height: 340px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      
      :deep(.echarts-container) {
        width: 100% !important;
        height: 300px !important;
      }
      
      .empty-chart {
        width: 100%;
        height: 300px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .consultation-stats {
        display: flex;
        justify-content: space-around;
        margin-bottom: 20px;

        .stat-item {
          text-align: center;

          .title {
            font-size: 14px;
            color: #606266;
            margin-bottom: 8px;
          }

          .stat-value {
            font-size: 24px;
            font-weight: 700;
            color: #303133;
          }
        }
      }
    }
  }
</style>