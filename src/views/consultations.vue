<template>
    <div>
        <PageHead title="咨询记录" />
        <el-table
            :data="tableData"
            style="width: 100%"
        >
        <!-- 会话ID列 -->
            <el-table-column label="会话ID" width="100">
                <template #default="scope">
                   <el-avatar>{{ scope.row.userNickname }}</el-avatar>
                </template>
            </el-table-column>
            <!-- 情绪日志列 -->
            <el-table-column label="情绪日志" >
                <template #default="scope">
                   <div class="session-title">{{scope.row.sessionTitle}}</div>
                   <div class="session-preview">{{scope.row.lastMessageContent}}</div>
                </template>
            </el-table-column>
            <!-- 消息数列 -->
            <el-table-column label="消息数" prop="messageCount" width="100" />
            <!-- 时间列 -->
            <el-table-column label="时间" prop="lastMessageTime" width="120" />
            <!-- 操作列 -->
            <el-table-column label="操作" width="80">
                <template #default="scope">
                   <el-button type="primary" text @click="viewSessionDetail(scope.row)">详情</el-button>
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
        <!-- 会话详情弹窗 -->
        <el-dialog
           v-model="showDetailDialog"
           title="咨询会话详情"
           width="70%"
           :close-on-click-modal="false"
        >
            <div class="session-detail">
                <div class="detail-header">
                    <div class="detail-row">
                        <div class="detail-label">用户:</div>
                        <div class="detail-value">{{sessionDetail.userNickname}}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">开始时间:</div>
                        <div class="detail-value">{{sessionDetail.startedAt}}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">消息数:</div>
                        <div class="detail-value">{{sessionDetail.messageCount}}</div>
                    </div>
                </div>
                <div class="messages-container">
                    <div class="messages-header">
                        <h4>对话记录</h4>
                    </div>
                    <div class="messages-list" v-loading="loadingMessages">
                        <div v-for="message in messionMessages" :key="message.id" class="message-item" :class="message.senderType === 1 ?'user-message':' ai-message'">
                        <div class="message-header">
                            <span class="sender">{{message.senderType === 1 ?'用户':'AI助手'}}</span>
                            <span class="time">{{message.createdAt}}</span>
                        </div>
                        <div class="message-content">{{ message.content }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <template #footer>
                <el-button  @click="showDetailDialog = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>
<script setup>
import PageHead from '@/components/PageHead.vue'
import { ref, onMounted, reactive } from 'vue'  
import { getConsultationPage, getSessionDetail } from '@/api/admin'

// 咨询记录列表
const tableData = ref([])

// 分页信息
const pagination = reactive({
    currentPage: 1,
    size: 10,
    total: 0
})
// 分页切换
const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}

const handleSearch =()=>{
    getConsultationPage(pagination).then(res => {
        const{records,total} = res
        tableData.value = records// 咨询记录列表
        pagination.total = total// 总记录数
    })
}
onMounted(() => {
    handleSearch()
})

// 会话详情数据
const sessionDetail = ref({})
// 会话详情弹窗
const showDetailDialog = ref(false)
const messionMessages = ref([])
// 加载中
const loadingMessages = ref(false)

// 查看会话详情
const viewSessionDetail = (row) => {
    loadingMessages.value = true
    showDetailDialog.value = true
    getSessionDetail(row.id).then(res => {
        loadingMessages.value = false
        messionMessages.value = res
        sessionDetail.value = row
        
    })
    
}


</script>

<style scoped>
.session-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}
.session-preview {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.session-detail {
  max-height: 70vh;
  overflow-y: auto;
}
.session-detail .detail-header {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}
.session-detail .detail-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.session-detail .detail-row :last-child {
  margin-bottom: 0;
}
.session-detail .detail-row .detail-label {
  font-weight: 500;
  color: #495057;
  min-width: 80px;
  margin-right: 8px;
}
.session-detail .detail-row .detail-value {
  color: #333;
}
.messages-container {
  margin-top: 20px;
}
.messages-container .messages-header {
  margin-bottom: 16px;
}
.messages-container .messages-header h4 {
  margin: 0;
  color: #333;
  font-size: 16px;
  font-weight: 500;
}
.messages-container .messages-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #fff;
}
.messages-container .messages-list .message-item {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
}
.messages-container .messages-list .message-item :last-child {
  margin-bottom: 0;
}
.messages-container .messages-list .message-item.user-message {
  background: #e8f4fd;
}
.messages-container .messages-list .message-item.ai-message {
  background: #f0f9f0;
}
.messages-container .messages-list .message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.messages-container .messages-list .message-header .sender {
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 4px;
}
.messages-container .messages-list .message-header .time {
  font-size: 12px;
  color: #999;
}
.messages-container .messages-list .message-header .message-content {
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
  margin-top: 8px;
  font-size: 14px;
}   
</style>
