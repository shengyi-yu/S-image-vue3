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
