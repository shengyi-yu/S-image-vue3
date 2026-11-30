<template>
  <div id="chatPage">
    <a-card class="chat-shell" :bordered="false">
      <div class="chat-layout">
        <aside class="conversation-panel">
          <a-button type="primary" block class="new-chat-btn" @click="createConversation">
            <plus-outlined /> 新建对话
          </a-button>
          <a-spin :spinning="conversationLoading">
            <a-empty
              v-if="!conversations.length"
              :image="simpleImage"
              description="还没有对话"
            />
            <div v-else class="conversation-list">
              <button
                v-for="conversation in conversations"
                :key="String(conversation.id)"
                class="conversation-item"
                :class="{ active: isActiveConversation(conversation) }"
                @click="selectConversation(conversation)"
              >
                <div class="conversation-title">{{ conversation.title || '新对话' }}</div>
                <div class="conversation-preview">
                  {{ conversation.lastMessage || '开始新的对话' }}
                </div>
                <delete-outlined
                  class="conversation-delete"
                  @click.stop="removeConversation(conversation)"
                />
              </button>
            </div>
          </a-spin>
        </aside>

        <section class="chat-main">
          <header class="chat-header">
            <div>
              <div class="chat-title"><robot-outlined /> AI 智能助手</div>
              <div class="chat-subtitle">
                {{ activeConversation?.title || '搜索图库、整理相册、管理图片' }}
              </div>
            </div>
            <a-tag v-if="activeConversationId" color="blue">会话已保存</a-tag>
          </header>

          <div ref="chatBodyRef" class="chat-body">
            <div v-if="!messages.length" class="chat-empty">
              <robot-outlined class="empty-icon" />
              <p class="empty-title">你好！我是 AI 助手</p>
              <p class="empty-tips">可以聊天、在自己的图库里找图、整理相册和删除图片</p>
              <p class="empty-tips">试试说：“找我上次传的樱花图片”，或“把它移入旅行相册”</p>
            </div>
            <div
              v-for="(msg, index) in messages"
              :key="`${msg.id || 'local'}-${index}`"
              class="chat-msg"
              :class="msg.role === 'user' ? 'msg-user' : 'msg-ai'"
            >
              <div class="msg-bubble">
                <template v-if="msg.role === 'user'">{{ msg.content }}</template>
                <template v-else>
                  <template v-for="(seg, segIndex) in splitContent(msg.content)" :key="segIndex">
                    <span v-if="seg.type === 'text'">{{ seg.value }}</span>
                    <div v-else class="msg-image">
                      <a-image :src="seg.value" :width="180" class="msg-image-preview" />
                      <a-button
                        size="small"
                        class="save-btn"
                        :disabled="savedImages.has(seg.value)"
                        @click="doSaveImage(seg.value)"
                      >
                        {{ savedImages.has(seg.value) ? '已存入' : '存入我的图库' }}
                      </a-button>
                    </div>
                  </template>
                </template>
              </div>
            </div>
            <div v-if="loading" class="chat-msg msg-ai">
              <div class="msg-bubble loading-bubble">
                <a-spin size="small" />&nbsp; 思考中...
              </div>
            </div>
          </div>

          <div class="chat-input">
            <a-input-search
              v-model:value="input"
              placeholder="输入消息，回车发送"
              enter-button="发送"
              size="large"
              :loading="loading"
              @search="doSend"
            />
          </div>
        </section>
      </div>
    </a-card>

    <a-modal
      v-model:open="confirmOpen"
      title="需要确认 AI 操作"
      :confirm-loading="confirming"
      ok-text="确认执行"
      cancel-text="取消"
      @ok="submitConfirmation(true)"
      @cancel="submitConfirmation(false)"
    >
      <a-alert
        type="warning"
        show-icon
        :message="confirmationMessage"
        description="AI 只能提出操作，真正执行前必须由你确认。"
      />
      <ul v-if="pendingActions.length" class="pending-actions">
        <li v-for="action in pendingActions" :key="action">{{ action }}</li>
      </ul>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { Empty, Modal, message } from 'ant-design-vue'
import {
  DeleteOutlined,
  PlusOutlined,
  RobotOutlined,
} from '@ant-design/icons-vue'
import { useRoute } from 'vue-router'
import {
  addAiConversationUsingPost,
  chatUsingPost,
  confirmChatUsingPost,
  deleteAiConversationUsingPost,
  getAiConversationUsingPost,
  listAiConversationUsingPost,
} from '@/api/aiController'
import { uploadPictureByUrlUsingPost } from '@/api/pictureController'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

interface ChatMessage {
  id?: API.SnowflakeId
  role: 'user' | 'ai'
  content: string
  messageType?: string
}

interface ContentSegment {
  type: 'text' | 'image'
  value: string
}

const simpleImage = Empty.PRESENTED_IMAGE_SIMPLE
const route = useRoute()
const loginUserStore = useLoginUserStore()
const conversations = ref<API.AiConversation[]>([])
const activeConversationId = ref<API.SnowflakeId>()
const messages = ref<ChatMessage[]>([])
const input = ref('')
const loading = ref(false)
const conversationLoading = ref(false)
const chatBodyRef = ref<HTMLElement>()
const confirmOpen = ref(false)
const confirming = ref(false)
const confirmationMessage = ref('')
const pendingActions = ref<string[]>([])
const savedImages = reactive(new Set<string>())

const IMAGE_URL_RE =
  /(https?:\/\/[^\s"'<>]+?\.(?:jpg|jpeg|png|gif|webp|bmp)(?:\?[^\s"'<>]*)?)/gi

const activeConversation = computed(() =>
  conversations.value.find(
    (conversation) => String(conversation.id) === String(activeConversationId.value),
  ),
)

const isActiveConversation = (conversation: API.AiConversation) =>
  String(conversation.id) === String(activeConversationId.value)

const splitContent = (content?: string): ContentSegment[] => {
  const text = content ?? ''
  const segments: ContentSegment[] = []
  let lastIndex = 0
  const re = new RegExp(IMAGE_URL_RE.source, 'gi')
  let match: RegExpExecArray | null
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    }
    segments.push({ type: 'image', value: match[0] })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) })
  }
  return segments.length ? segments : [{ type: 'text', value: text }]
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatBodyRef.value) {
    chatBodyRef.value.scrollTop = chatBodyRef.value.scrollHeight
  }
}

const loadConversations = async () => {
  conversationLoading.value = true
  try {
    const res = await listAiConversationUsingPost()
    if (res.data.code === 0) {
      conversations.value = res.data.data ?? []
    } else {
      message.error(res.data.message || '加载会话失败')
    }
  } finally {
    conversationLoading.value = false
  }
}

const createConversation = async () => {
  const res = await addAiConversationUsingPost({})
  if (res.data.code !== 0 || !res.data.data) {
    message.error(res.data.message || '创建会话失败')
    return
  }
  activeConversationId.value = res.data.data
  messages.value = []
  await loadConversations()
  return res.data.data
}

const selectConversation = async (conversation: API.AiConversation) => {
  if (!conversation.id) {
    return
  }
  activeConversationId.value = conversation.id
  const res = await getAiConversationUsingPost({ id: conversation.id })
  if (res.data.code !== 0 || !res.data.data) {
    message.error(res.data.message || '加载会话失败')
    return
  }
  messages.value = (res.data.data.messages ?? [])
    .filter((item) => item.role === 'user' || item.role === 'assistant')
    .map((item) => ({
      id: item.id,
      role: item.role === 'user' ? 'user' : 'ai',
      content: item.content ?? '',
      messageType: item.messageType,
    }))
  scrollToBottom()
}

const removeConversation = (conversation: API.AiConversation) => {
  Modal.confirm({
    title: '删除这段对话？',
    content: '删除后聊天记录会从数据库移除。',
    okText: '删除',
    okType: 'danger',
    onOk: async () => {
      const res = await deleteAiConversationUsingPost({ id: conversation.id })
      if (res.data.code !== 0) {
        throw new Error(res.data.message || '删除失败')
      }
      if (String(conversation.id) === String(activeConversationId.value)) {
        activeConversationId.value = undefined
        messages.value = []
      }
      await loadConversations()
    },
  })
}

const doSaveImage = async (url: string) => {
  try {
    const res = await uploadPictureByUrlUsingPost({ fileUrl: url })
    if (res.data.code === 0) {
      savedImages.add(url)
      message.success('已存入我的图库')
    } else {
      message.error('存入失败：' + (res.data.message || '未知错误'))
    }
  } catch (e: any) {
    message.error('存入失败：' + (e?.message || '网络错误'))
  }
}

const doSend = async () => {
  const text = input.value.trim()
  if (!text || loading.value) {
    return
  }
  if (!loginUserStore.loginUser.id) {
    message.warning('请先登录')
    return
  }
  if (!activeConversationId.value) {
    await createConversation()
  }

  messages.value.push({ role: 'user', content: text })
  input.value = ''
  loading.value = true
  scrollToBottom()
  try {
    const res = await chatUsingPost({
      message: text,
      conversationId: activeConversationId.value,
    })
    if (res.data.code === 0 && res.data.data) {
      const result = res.data.data
      if (result.conversationId) {
        activeConversationId.value = result.conversationId
      }
      messages.value.push({
        role: 'ai',
        content: result.reply || '操作已完成',
        messageType: result.needConfirm ? 'confirmation' : 'text',
      })
      if (result.needConfirm) {
        confirmationMessage.value = result.confirmationMessage || 'AI 想执行危险操作'
        pendingActions.value = result.pendingActions ?? []
        confirmOpen.value = true
      }
      await loadConversations()
    } else {
      messages.value.push({
        role: 'ai',
        content: '出错了：' + (res.data.message || '未知错误'),
      })
    }
  } catch (e: any) {
    messages.value.push({ role: 'ai', content: '请求失败：' + (e?.message || '网络错误') })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

const submitConfirmation = async (approved: boolean) => {
  if (confirming.value) {
    return
  }
  if (!activeConversationId.value) {
    message.error('会话信息缺失')
    return
  }
  confirming.value = true
  messages.value.push({
    role: 'user',
    content: approved ? '确认执行' : '取消操作',
    messageType: 'confirmation',
  })
  try {
    const res = await confirmChatUsingPost({
      conversationId: activeConversationId.value,
      approved,
    })
    if (res.data.code === 0 && res.data.data) {
      messages.value.push({
        role: 'ai',
        content: res.data.data.reply || (approved ? '操作已执行' : '已取消操作'),
      })
      await loadConversations()
    } else {
      messages.value.push({
        role: 'ai',
        content: `操作失败：${res.data.message || '未知错误'}`,
      })
    }
    confirmOpen.value = false
  } catch (e: any) {
    messages.value.push({ role: 'ai', content: `操作失败：${e?.message || '网络错误'}` })
  } finally {
    confirming.value = false
    scrollToBottom()
  }
}

onMounted(async () => {
  await loadConversations()
  const routeQuery = String(route.query.q || '').trim()
  if (routeQuery) {
    await createConversation()
    input.value = routeQuery
    await doSend()
  } else if (conversations.value.length && conversations.value[0]) {
    await selectConversation(conversations.value[0])
  }
})
</script>

<style scoped>
#chatPage {
  display: flex;
  max-width: 1280px;
  margin: 0 auto;
  height: calc(100dvh - var(--header-height) - var(--space-12) - 60px);
  min-height: 480px;
  overflow: hidden;
}

.chat-shell {
  flex: 1;
  min-height: 0;
  height: 100%;
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.chat-shell :deep(.ant-card-body) {
  height: 100%;
  min-height: 0;
  padding: 0;
  overflow: hidden;
}

.chat-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.conversation-panel {
  min-height: 0;
  padding: var(--space-4);
  overflow-y: auto;
  overscroll-behavior: contain;
  border-right: 1px solid var(--color-border-light);
  background: var(--color-bg-secondary);
}

.new-chat-btn {
  margin-bottom: var(--space-4);
}

.conversation-item {
  position: relative;
  width: 100%;
  margin-bottom: var(--space-2);
  padding: var(--space-3);
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.conversation-item:hover,
.conversation-item.active {
  border-color: rgba(97, 175, 239, 0.35);
  background: var(--color-primary-bg);
}

.conversation-title {
  padding-right: 22px;
  overflow: hidden;
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-preview {
  margin-top: 4px;
  overflow: hidden;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-delete {
  position: absolute;
  top: 12px;
  right: 10px;
  color: var(--color-text-tertiary);
}

.conversation-delete:hover {
  color: #ff7875;
}

.chat-main {
  display: flex;
  min-height: 0;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
}

.chat-header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border-light);
}

.chat-title {
  font-weight: var(--font-weight-semibold);
}

.chat-subtitle {
  margin-top: 3px;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
}

.chat-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.chat-empty {
  margin-top: 12%;
  color: var(--color-text-tertiary);
  text-align: center;
}

.empty-icon {
  color: var(--color-primary);
  font-size: 48px;
}

.empty-title {
  color: var(--color-text-primary);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
}

.empty-tips {
  margin: var(--space-1) 0;
  font-size: var(--font-size-sm);
}

.chat-msg {
  display: flex;
}

.msg-user {
  justify-content: flex-end;
}

.msg-ai {
  justify-content: flex-start;
}

.msg-bubble {
  max-width: 75%;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-base);
  line-height: var(--line-height-relaxed);
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-user .msg-bubble {
  color: #fff;
  background: var(--gradient-primary);
  border-bottom-right-radius: var(--radius-md);
}

.msg-ai .msg-bubble {
  color: var(--color-text-primary);
  background: var(--color-bg-tertiary);
  border-bottom-left-radius: var(--radius-md);
}

.msg-image {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.chat-input {
  flex-shrink: 0;
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border-light);
}

.pending-actions {
  margin: var(--space-4) 0 0;
  padding-left: var(--space-5);
  color: var(--color-text-secondary);
}

@media (max-width: 760px) {
  .chat-layout {
    grid-template-columns: 1fr;
  }

  .conversation-panel {
    max-height: 180px;
    border-right: none;
    border-bottom: 1px solid var(--color-border-light);
  }
}
</style>
