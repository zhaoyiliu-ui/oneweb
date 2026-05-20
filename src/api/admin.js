import service from "@/utils/request";

export function login(data){
    return service.post('/user/login',data)
}

export function categoryTree(){
    return service.get('/knowledge/category/tree')
}

export function articlePage(parims){
    return service.get('/knowledge/article/page',{params:parims})
}

export function uploadFile(file,businessInfo){
    const formData = new FormData()
    formData.append('file', file)
    formData.append('businessType', 'ARTICLE')
    formData.append('businessId', businessInfo.businessId)
    formData.append('businessField', 'cover')

    return service.post('/file/upload',formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    )
}
//
export function articleCreate(data){
    return service.post('/knowledge/article', data)
}

export function articleUpdate(data){
    return service.put(`/knowledge/article/${data.id}`, data)
}
// 删除文章
export function articleDelete(id){
    return service.delete(`/knowledge/article/${id}`)
}

// 获取文章详情
export function getArticleDetail(id){
    return service.get(`/knowledge/article/${id}`)
}

// 发布/下线文章
export function articlePublish(id, data){
    return service.put(`/knowledge/article/${id}/status`, data)
}
// 获取咨询记录分页
export function getConsultationPage(parims){
    return service.get('/psychological-chat/sessions',{params:parims})
}

export function getSessionDetail(sessionId){
    return service.get(`/psychological-chat/sessions/${sessionId}/messages`)
}

export function getEmotionalLogPage(params){
    return service.get('/emotion-diary/admin/page', { params })
}
// 删除情绪日记
export function deleteEmotional(id){
    return service.delete(`/emotion-diary/admin/${id}`)
}

export function getAnalyticsDveriew(){
    return service.get('/data-analytics/overview')
}
// 退出登录
export function logout(){
    return service.post('/user/logout')
}