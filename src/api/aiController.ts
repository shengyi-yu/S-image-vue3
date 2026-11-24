// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** AI 对话 POST /api/ai/chat */
export async function chatUsingPost(
  body: API.AiChatRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseAiChatResult_>('/api/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 确认 AI 危险操作 POST /api/ai/chat/confirm */
export async function confirmChatUsingPost(
  body: API.AiChatConfirmRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseAiChatResult_>('/api/ai/chat/confirm', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 新建会话 POST /api/ai/conversation/add */
export async function addAiConversationUsingPost(
  body: API.AiConversationAddRequest = {},
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseLong_>('/api/ai/conversation/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 会话列表 POST /api/ai/conversation/list */
export async function listAiConversationUsingPost(options?: { [key: string]: any }) {
  return request<API.BaseResponseListAiConversation_>('/api/ai/conversation/list', {
    method: 'POST',
    ...(options || {}),
  })
}

/** 会话详情 POST /api/ai/conversation/get */
export async function getAiConversationUsingPost(
  body: API.DeleteRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseAiConversationDetail_>('/api/ai/conversation/get', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 删除会话 POST /api/ai/conversation/delete */
export async function deleteAiConversationUsingPost(
  body: API.DeleteRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean_>('/api/ai/conversation/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}
