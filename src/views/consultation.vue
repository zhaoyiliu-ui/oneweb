<template>
    <div class="consultation-container">
        <!-- 左侧侧边栏 -->
        <div class="sidebar">
             <!-- AI助手信息 -->
             <div class="ai-assistant-info">
                <div class="breathing-circle">
                    <img :src="iconUrl1" alt="AI助手" style="width: 25px; height: 25px;">
                </div>
                <h3 class="assistant-name">
                    小轩AI助手
                </h3>
                <div class="online-status">
                    <div class="status-dot"></div>
                    <span>在线</span>
                </div>
             </div>
             <!-- 会话列表 -->
             <div class="session-history">
               <h4 class="session-title">会话列表</h4>
               <div class="session-list">
                    <div v-for="session in sessionList" :key="session.id" @click="handleSessionClick(session)" class="session-item">
                        <div class="session-info">
                            <div class="session-title">
                                <span>{{session.sessionTitle}}</span>
                                <div class="session-meta">
                                    <span class="session-time">{{session.startedAt}}</span>
                                </div>
                                <div class="session-preview">
                                    {{session.lastMessageContent}}
                                </div>
                                <div class="session-stats">
                                    <span>
                                        <el-icon>
                                            <ChatRound/>
                                        </el-icon>
                                        {{session.messageCount || 0}}
                                    </span>
                                    <span>
                                        <el-icon>
                                            <Clock/>
                                        </el-icon>
                                        {{session.durationMinutes || 0}} 分钟
                                    </span>
                                </div>
                            </div>
                            <div class="session-actions">
                                <el-button  text type="danger" size="mini" @click="handelDeleteSession(session.id)">
                                    <el-icon>
                                        <DeleteFilled/>
                                    </el-icon>
                                </el-button>
                            </div>
                        </div>
                    </div>
               </div>
             </div>
        </div>
        <!-- 聊天主区域 -->
        <div class="chat-main">
            <!-- 聊天头部区域 -->
            <div class="chat-header">
                <div class="header-left">
                    <div class="chat-avatar">
                        <img :src="iconUrl2" style="width: 30px; height: 30px;">
                    </div>
                    <div class="chat-info">
                        <h2>小轩AI助手</h2>
                        <p>心理健康AI助手</p>
                    </div>
                </div>
                <el-button circle @click="createNewFrontendSession" title="新建会话">
                    <el-icon>
                        <Plus/>
                    </el-icon>
                </el-button>
            </div>
             <!-- 聊天消息区 -->
            <div class="chat-messages">
                <!-- 默认消息 -->
                <div  class="message-item ai-message" v-if="message.length === 0" >
                    <div class="message-avatar" >
                        <el-image :src="iconUrl1" style="width: 18px; height: 18px;"/>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <p>你好，我是小轩AI助手，我可以帮助你解决心理健康问题,请告诉我你的问题,我会尽力回答你。</p>
                        </div>
                        <div class="message-time">
                            刚刚
                        </div>
                    </div>
                </div>
                <!-- 消息内容 -->
                <div v-for="item in message" :key="item.id"  class="message-item" :class="item.senderType === 1 ? 'user-message':'ai-message'">
                    <div class="message-avatar" >
                        <el-image  v-if="item.senderType === 1"  :src="iconUrl3" style="width: 18px; height: 18px;"/>
                        <el-image  v-if="item.senderType === 2"  :src="iconUrl1" style="width: 18px; height: 18px;"/>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble">
                            <!-- ai正在输入中 -->
                            <div  v-if="item.senderType === 2 && isAiTyping && !item.content " class="typing-indicator">
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                            </div>
                            <!-- AI错误提示 -->
                            <div  v-else-if="item.isError" class="error-message">
                                <p>AI助手: {{item.content}}</p>
                            </div>
                            <!--AI普通消息 -->
                            <MarkdownRenderer  v-else-if =" item.senderType === 2 && !item.isError"  :content="item.content" :is-ai-message="true" />
                            <p v-else = "message.content" v-html="formatMessageContent(item.content)"></p>
                        </div>
                        <div class="message-time">
                            {{item.senderType === 2 && isAiTyping ? '正在输入中...' : item.createAt}}
                        </div>
                    </div>
                </div>
            </div>
            <!-- 输入区域 -->
            <div class="chat-input">
                    <!-- 输入框 -->
                    <div class="input-container">
                        <el-input 
                        v-model="userMessage"
                        placeholder="请输入你想要分享的内容"
                        type="textarea"
                        :rows="3"
                        :disabled="isAiTyping"
                        @keydown="handleKeyDown"
                        class="message-input"
                        clearable/>
                    </div>
                    <!-- 发送按钮 -->
                    <el-button  type="primary" class="send-btn" @click="sendMessage">
                    <el-icon>
                        <Promotion/>
                    </el-icon>
                </el-button>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref,onMounted } from 'vue'
import { startSession,getSessionList,deleteSession,getSessionDetail } from '@/api/frontend'
import { ElMessage } from 'element-plus'
import { Promotion } from '@element-plus/icons-vue'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'

//图片引入
const iconUrl1 = new URL('@/assets/images/robot-fill.png',import.meta.url).href
const iconUrl2 = new URL('@/assets/images/like.png',import.meta.url).href
const iconUrl3 = new URL('@/assets/images/users.png',import.meta.url).href

//定义一个当前会话对象
const currentSession = ref(null)
//定义一个会话列表对象
const sessionList = ref([])
//定义对话消息
const message =ref([])
//定义用户输入的内容
const userMessage = ref('')
//定义AI是否正在输入
const isAiTyping = ref(false)

//定义键盘事件
const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendMessage()
    }
}

//新建会话
const createNewFrontendSession =  () => {
    //创建新的会话对象
    const newSession = {
        sessionId: `temp_${Date.now()}}`,
        status: 'TEMP',
        sessionTitle: '新对话',
    }
    //将新的会话对象赋值给当前会话对象
    currentSession.value = newSession

}

//用户发送消息
const sendMessage = () => {
    //判断用户输入的内容是否为空
    if (!userMessage.value.trim()) {
        ElMessage.error('请输入内容')
        return
    }
    if(isAiTyping.value){
        ElMessage.error('请稍后，AI助手输入中')
        return
    }
    const messages = userMessage.value.trim()
    userMessage.value = ''

    //如果没有会话 或者是临时会话 则创建一个新的会话
    if(currentSession.value.status === 'TEMP'){
        startNewSession(messages) 
    }
}

//创建新的会话
const startNewSession = (messages) => {
    //构建一个会话的参数
    const sessionParams = {
        initialMessage: messages,   
    }
    if(currentSession.value.sessionTitle === '新对话'){
        sessionParams.sessionTitle =`小轩AI助手 - ${new Date().toLocaleString()}`
    }else{
        //如果是历史会话记录
        sessionParams.sessionTitle = currentSession.value.sessionTitle
    }
    //调用创建会话的接口
    startSession(sessionParams).then(res => {
        //将后端返回的数据转为前端会话格式
        const sessionData = {
            sessionId: res.sessionId,
            status: res.status,
            sessionTitle: sessionParams.sessionTitle,
        }
        //如果当前是临时会话 更新数据
        if(currentSession.value.status === 'TEMP' && currentSession.value){
            //更新为正式会话
            Object.assign(currentSession.value,sessionData)
        }else{
            //创建新的会话对象
            currentSession.value = sessionData
        }
        //更新会话列表
        getSessionPage()
    })
}

//查询会话列表
const getSessionPage = () => {
    //调用查询会话列表的接口
    getSessionList({pageNum:1,pageSize:10}).then(res => {
        //将后端返回的数据赋值给会话列表对象
        sessionList.value = res.records
    })
}

//点击会话详情
const handleSessionClick = (session) => {
    // console.log(session);
    //调用查询会话详情的接口
    getSessionDetail(session.id).then(res => {
        //将后端返回的数据赋值给对话内容对象
        message.value = res
    })
    
}

//删除会话
const handelDeleteSession = (session) => {
    //调用删除会话的接口
    deleteSession(session).then(res => {
        ElMessage.success('删除成功')
        getSessionPage()
    })
}

//格式化消息内容
const formatMessageContent = (content) => {
    //将Markdown格式的字符串转换为HTML格式
    return content.replace(/\n/g, '<br>')
}

onMounted(() => {
    //在组件挂载完成后创建一个新的会话
    createNewFrontendSession()
    //查询会话列表
    getSessionPage()
})

</script>
<style scoped lang="scss">
.consultation-container {
    margin: 0 auto;
    width: 1200px;
    display: flex;
    gap: 20px;
    padding: 20px;
    .sidebar {
        width: 320px;
        .ai-assistant-info {
            margin-bottom: 20px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 8px 32px rgba(251, 146, 60, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
            border: 1px solid rgba(251, 146, 60, 0.08);
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;
            .breathing-circle {
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 12px;
                animation: breathing 4s ease-in-out infinite;
                box-shadow: 0 6px 24px rgba(251, 146, 60, 0.25);
                position: relative;
            }
            .assistant-name {
                font-size: 16px;
                font-weight: 700;
                background: linear-gradient(135deg, #fb923c, #f59e0b);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                text-align: center;
                background-clip: text;
                margin: 0 0 12px;
            }
            .online-status {
                display: flex;
                align-items: center;
                justify-content: center;
                color: #059669;
                font-size: 12px;
                font-weight: 600;
                .status-dot {
                    width: 8px;
                    height: 8px;
                    background: #059669;
                    border-radius: 50%;
                    margin-right: 8px;
                    animation: pulse 2s infinite;
                    box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
                }
            }
        }
        .session-history {
            background: white;
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
            margin-bottom: 20px;
            min-height: 250px;
            display: flex;
            flex-direction: column;
            .section-title {
                font-size: 16px;
                font-weight: 600;
                color: #333;
                margin: 0 0 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                
            }
            .session-list {
                overflow-y: auto;
                max-height: 200px;
                scrollbar-width: thin;
                scrollbar-color: rgba(64, 150, 255, 0.3) transparent;
                .session-item {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    padding: 12px;
                    margin-bottom: 8px;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 2px solid transparent;
                    &:hover {
                        background: #f8f9ff;
                        border-color: #e6f0ff;
                    }
                    &.active {
                        background: #e6f0ff;
                        border-color: #4096ff;
                    }
                    .session-info {
                        flex: 1;
                        .session-title {
                            font-weight: 500;
                            font-size: 14px;
                            color: #333;
                            margin-bottom: 4px;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            .session-meta {
                                display: flex;
                                align-items: center;
                                gap: 8px;
                                margin-bottom: 6px;
                                .session-time {
                                    font-size: 12px;
                                    color: #999;
                                }
                            }
                            .session-preview {
                                width: 200px;
                                font-size: 12px;
                                color: #666;
                                margin-bottom: 6px;
                                white-space: nowrap;
                                overflow: hidden;
                                text-overflow: ellipsis;
                            }
                            .session-stats {
                                display: flex;
                                align-items: center;
                                gap: 12px;
                                span {
                                    font-size: 12px;
                                    color: #999;
                                    display: flex;
                                    align-items: center;
                                    gap: 4px;
                                }
                            }
                        }
                        .session-actions {
                            position: absolute;
                            top: 10px;
                            right: 12px;
                        }
                    }
                }
                .no-sessions-text {
                    text-align: center;
                    font-size: 14px;
                    color: #999;
                }
            }
        }
        .emotion-garden {
            background: linear-gradient(135deg, #fef9e7 0%, #fcf4e6 50%, #f6f0e8 100%);
            border-radius: 20px;
            padding: 16px;
            margin-bottom: 20px;
            box-shadow: 0 8px 32px rgba(252, 244, 230, 0.8);
            border: 1px solid rgba(255, 255, 255, 0.2);
            position: relative;
            overflow: hidden;
            min-height: 300px;
            
            .garden-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 20px;
                position: relative;
                z-index: 2;
                .garden-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    color: #8b4513;
                }
            }
            .emotion-info {
                margin: 0 auto;
                width: 80px;
                height: 80px;
                border-radius: 50%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 10;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.8);
                background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
                color: #fff;
                .emotion-name {
                    font-size: 15px;
                    font-weight: 600;
                    line-height: 1;
                    margin-bottom: 2px;
                }
                .emotion-score {
                    font-size: 14px;
                    font-weight: 700;
                    opacity: 0.9;
                }
            }
            .warm-tips {
                text-align: center;
                margin-bottom: 16px;
                .emotion-status-text {
                    margin-bottom: 12px;
                    .status-label {
                        font-size: 14px;
                        color: #8b7355;
                        margin-right: 8px;
                    }
                    .status-emotion {
                        font-size: 16px;
                        font-weight: 600;
                        padding: 4px 12px;
                        border-radius: 16px;
                        display: inline-block;
                    }
                }
                .emotion-intensity {
                    margin-bottom: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    .intensity-dots {
                        display: flex;
                        gap: 4px;
                        .dot {
                            width: 8px;
                            height: 8px;
                            border-radius: 50%;
                            background: #e0e0e0;
                            transition: all 0.3s ease;
                            &.active {
                                background: linear-gradient(135deg, #ff9a9e, #fecfef);
                                transform: scale(1.2);
                                box-shadow: 0 2px 8px rgba(255, 154, 158, 0.4);
                            }
                        }
                    }
                    .intensity-text {
                        font-size: 12px;
                        color: #8b7355;
                        font-weight: 500;
                    }
                }
                .warm-suggestion {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.8));
                    border-radius: 16px;
                    padding: 12px;
                    margin-bottom: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    border: 1px solid rgba(255, 255, 255, 0.6);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
                    .suggestion-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }
                    .suggestion-content {
                        text-align: left;
                        flex: 1;
                        .suggestion-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #8b7355;
                            margin-bottom: 6px;
                        }
                        .suggestion-text {
                            font-size: 13px;
                            color: #6b5b47;
                            line-height: 1.5;
                        }
                    }
                }
                .healing-actions {
                    margin-bottom: 16px;
                    .actions-title {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        color: #8b7355;
                        margin-bottom: 16px;
                    }
                    .actions-list {
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                        .action-item {
                            background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7));
                            border-radius: 12px;
                            padding: 12px;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            border: 1px solid rgba(255, 255, 255, 0.5);
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
                            text-align: left;
                            .action-icon {
                                font-size: 14px;
                                color: #ffd700;
                                flex-shrink: 0;
                            }
                            .action-text {
                                font-size: 12px;
                                color: #6b5b47;
                                line-height: 1.4;
                                flex: 1;
                            }
                        }
                    }
                }
                .risk-notice {
                    background: linear-gradient(135deg, #fff9e6, #ffeaa7);
                    border-radius: 16px;
                    padding: 16px;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    border: 1px solid rgba(255, 234, 167, 0.6);
                    box-shadow: 0 6px 20px rgba(255, 234, 167, 0.3);
                    .notice-icon {
                        font-size: 20px;
                        flex-shrink: 0;
                        margin-top: 2px;
                    }
                    .notice-content {
                        flex: 1;
                        .notice-title {
                            font-size: 14px;
                            font-weight: 600;
                            color: #d4840f;
                            margin-bottom: 6px;
                        }
                        .notice-text {
                            font-size: 13px;
                            color: #b8740c;
                            line-height: 1.5;
                        }
                    }
                }
            }
        }
    }
    .chat-main {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 252, 250, 0.98) 100%);
        border-radius: 20px;
        box-shadow: 0 12px 40px rgba(251, 146, 60, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04);
        border: 1px solid rgba(251, 146, 60, 0.1);
        backdrop-filter: blur(10px);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        flex: 1;
        .chat-header {
            background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%);
            color: white;
            padding: 20px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
            flex-shrink: 0;
            .header-left {
                display: flex;
                align-items: center;
                .chat-avatar {
                    width: 48px;
                    height: 48px;
                    background: rgba(255, 255, 255, 0.25);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 16px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                    position: relative;
                    z-index: 1;
                }
                .chat-info {
                    h2 {
                        font-size: 20px;
                        font-weight: 700;
                        margin-bottom: 4px;
                    }
                    p {
                        font-size: 14px;
                    }
                }
            }
        }
        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 252, 248, 0.05) 100%);
            min-height: 0;
            max-height: calc(100vh - 200px);
            scrollbar-width: thin;
            scrollbar-color: rgba(251, 146, 60, 0.3) transparent;
            .message-item {
                display: flex;
                align-items: flex-start;
                gap: 12px;
                .message-avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    color: white;
                    flex-shrink: 0;
                }
                &.ai-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #fb923c, #f59e0b);
                        box-shadow: 0 4px 12px rgba(251, 146, 60, 0.3);
                    }
                }
                &.user-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #6b7280, #4b5563);
                        box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
                    }
                }
                .message-content {
                    max-width: 70%;
                    .message-bubble {
                        background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 252, 248, 0.95) 100%);
                        border-radius: 16px;
                        padding: 12px 16px;
                        position: relative;
                        animation: fadeInUp 0.4s ease-out;
                        border: 1px solid rgba(251, 146, 60, 0.1);
                        box-shadow: 0 4px 16px rgba(251, 146, 60, 0.05);
                        .typing-indicator {
                            display: flex;
                            gap: 4px;
                            padding: 8px 0;
                            .typing-dot {
                                width: 8px;
                                height: 8px;
                                background: #ccc;
                                border-radius: 50%;
                                animation: typing 1.5s ease-in-out infinite;
                                &:nth-child(2) {
                                    animation-delay: 0.2s;
                                }
                                &:nth-child(3) {
                                    animation-delay: 0.4s;
                                }   
                            }
                        }
                        /* 错误消息样式 */
                        .error-message {
                            background: linear-gradient(135deg, #FEF2F2 0%, #FECACA 100%);
                            border: 1px solid #F87171;
                            border-radius: 12px;
                            padding: 12px 16px;
                            color: #991B1B;
                            font-weight: 500;
                            display: flex;
                            align-items: center;
                            gap: 8px;
                        }
                    }
                    .message-time {
                        font-size: 12px;
                        color: #999;
                        margin-top: 4px;
                    }
                }
            }
        }
        .chat-input {
            border-top: 1px solid rgba(251, 146, 60, 0.1);
            padding: 20px 24px;
            display: flex;
            gap: 12px;
            align-items: flex-end;
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 252, 248, 0.7) 100%);
            backdrop-filter: blur(10px);
            flex-shrink: 0;
            .input-container {
                flex: 1;
            }
            .input-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 12px;
                color: #78716c;
                font-weight: 500;
            }
            .send-btn {
                height: 60px;
                width: 60px;
                border-radius: 16px;
                background: linear-gradient(135deg, #fb923c 0%, #f59e0b 100%) !important;
                border: none !important;
                box-shadow: 0 6px 20px rgba(251, 146, 60, 0.25);
                transition: all 0.3s ease;
            }

        }

    }
}
</style>

