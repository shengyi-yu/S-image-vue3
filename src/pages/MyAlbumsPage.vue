<template>
  <div id="myAlbumsPage">
    <div class="page-heading">
      <div>
        <h1>我的相册</h1>
        <p>把图片整理成主题相册，需要时再分享到广场。</p>
      </div>
      <a-space>
        <a-button size="large" @click="router.push('/my-pictures')">
          查看全部图片
        </a-button>
        <a-button type="primary" size="large" @click="openEditor()">
          <plus-outlined />
          新建相册
        </a-button>
      </a-space>
    </div>

    <a-card class="toolbar" :bordered="false">
      <a-input-search
        v-model:value="query.albumName"
        placeholder="搜索相册名称"
        enter-button="搜索"
        allow-clear
        @search="reload"
        @change="handleSearchChange"
      />
    </a-card>

    <a-spin :spinning="loading">
      <a-empty v-if="!albums.length" description="还没有相册，先创建一个吧">
        <a-button type="primary" @click="openEditor()">创建第一个相册</a-button>
      </a-empty>
      <div v-else class="album-grid">
        <a-card
          v-for="album in albums"
          :key="String(album.id)"
          hoverable
          class="album-card"
          @click="openAlbum(album)"
        >
          <template #cover>
            <div class="album-cover">
              <img v-if="album.coverUrl" :src="album.coverUrl" :alt="album.albumName" />
              <div v-else class="cover-placeholder">{{ album.albumName?.slice(0, 1) || '册' }}</div>
              <a-tag class="visibility-tag" :color="album.isPublic ? 'green' : 'default'">
                {{ album.isPublic ? '已分享' : '私有' }}
              </a-tag>
            </div>
          </template>
          <a-card-meta :title="album.albumName">
            <template #description>
              <div class="album-summary">{{ album.introduction || '还没有填写相册简介' }}</div>
              <div class="album-count">{{ album.pictureCount || 0 }} 张图片</div>
            </template>
          </a-card-meta>
          <template #actions>
            <span @click.stop="openEditor(album)"><edit-outlined /> 编辑</span>
            <span @click.stop="togglePublish(album)">
              <cloud-upload-outlined />
              {{ album.isPublic ? '取消分享' : '分享' }}
            </span>
            <span class="danger-action" @click.stop="removeAlbum(album)">
              <delete-outlined /> 删除
            </span>
          </template>
        </a-card>
      </div>
    </a-spin>

    <a-pagination
      v-if="total > (query.pageSize ?? 12)"
      v-model:current="query.current"
      :page-size="query.pageSize ?? 12"
      :total="total"
      show-less-items
      class="pagination"
      @change="reload"
    />

    <a-modal
      v-model:open="editorOpen"
      :title="editingId ? '编辑相册' : '新建相册'"
      :confirm-loading="saving"
      ok-text="保存"
      @ok="saveAlbum"
    >
      <a-form layout="vertical">
        <a-form-item label="相册名" required>
          <a-input v-model:value="form.albumName" :maxlength="30" show-count />
        </a-form-item>
        <a-form-item label="简介">
          <a-textarea
            v-model:value="form.introduction"
            :rows="3"
            :maxlength="200"
            show-count
            placeholder="记录这个相册的主题"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { Modal, message } from 'ant-design-vue'
import {
  CloudUploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue'
import { onActivated, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  addAlbumUsingPost,
  confirmPublishAlbumUsingPost,
  deleteAlbumUsingPost,
  editAlbumUsingPost,
  listMyAlbumUsingPost,
  publishAlbumUsingPost,
} from '@/api/albumController'

const router = useRouter()
const albums = ref<API.Album[]>([])
const total = ref(0)
const loading = ref(false)
const saving = ref(false)
const editorOpen = ref(false)
const editingId = ref<API.SnowflakeId>()

const query = reactive<API.AlbumQueryRequest>({
  current: 1,
  pageSize: 12,
  albumName: '',
  sortField: 'createTime',
  sortOrder: 'descend',
})

const form = reactive<API.AlbumAddRequest>({
  albumName: '',
  introduction: '',
})

const reload = async () => {
  loading.value = true
  try {
    const res = await listMyAlbumUsingPost(query)
    if (res.data.code === 0) {
      albums.value = res.data.data?.records ?? []
      total.value = res.data.data?.total ?? 0
    } else {
      message.error(res.data.message || '加载相册失败')
    }
  } finally {
    loading.value = false
  }
}

const handleSearchChange = () => {
  if (!query.albumName) {
    query.current = 1
    reload()
  }
}

const openEditor = (album?: API.Album) => {
  editingId.value = album?.id
  form.albumName = album?.albumName ?? ''
  form.introduction = album?.introduction ?? ''
  editorOpen.value = true
}

const saveAlbum = async () => {
  if (!form.albumName?.trim()) {
    message.warning('请输入相册名')
    return
  }
  saving.value = true
  try {
    const res = editingId.value
      ? await editAlbumUsingPost({
          id: editingId.value,
          albumName: form.albumName.trim(),
          introduction: form.introduction?.trim(),
        })
      : await addAlbumUsingPost({
          albumName: form.albumName.trim(),
          introduction: form.introduction?.trim(),
        })
    if (res.data.code === 0) {
      message.success(editingId.value ? '相册已更新' : '相册已创建')
      editorOpen.value = false
      await reload()
    } else {
      message.error(res.data.message || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

const openAlbum = (album: API.Album) => {
  router.push(`/album/${String(album.id)}`)
}

const publish = async (album: API.Album, confirmSensitive = false) => {
  const res = await publishAlbumUsingPost({
    id: album.id,
    isPublic: 1,
  })
  if (res.data.code !== 0) {
    message.error(res.data.message || '发布失败')
    return
  }
  const result = res.data.data
  if (result?.needConfirm && !confirmSensitive) {
    const tags = result.sensitiveTags?.length
      ? `检测到：${result.sensitiveTags.join('、')}。`
      : '检测到可能涉及个人信息的图片。'
    Modal.confirm({
      title: '确认分享这个相册？',
      content: `${tags}分享后其他人可以看到这些图片。`,
      okText: '确认分享',
      cancelText: '取消',
      onOk: async () => {
        const confirmed = await confirmPublishAlbumUsingPost({ id: album.id })
        if (confirmed.data.code !== 0) {
          throw new Error(confirmed.data.message || '确认发布失败')
        }
        message.success('相册已分享到广场')
        await reload()
      },
    })
    return
  }
  message.success('相册已分享到广场')
  await reload()
}

const togglePublish = async (album: API.Album) => {
  if (album.isPublic) {
    const res = await publishAlbumUsingPost({ id: album.id, isPublic: 0 })
    if (res.data.code === 0) {
      message.success('已取消分享')
      await reload()
    } else {
      message.error(res.data.message || '操作失败')
    }
    return
  }
  await publish(album)
}

const removeAlbum = (album: API.Album) => {
  Modal.confirm({
    title: '删除相册？',
    content: '相册会被删除，里面的图片仍保留在个人图库中。',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const res = await deleteAlbumUsingPost({ id: album.id })
      if (res.data.code !== 0) {
        throw new Error(res.data.message || '删除失败')
      }
      message.success('相册已删除')
      await reload()
    },
  })
}

onMounted(reload)
onActivated(reload)
</script>

<style scoped>
#myAlbumsPage {
  max-width: 1320px;
  margin: 0 auto;
}

.page-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.page-heading h1 {
  margin: 0;
  font-size: var(--font-size-3xl);
}

.page-heading p {
  margin: var(--space-2) 0 0;
  color: var(--color-text-tertiary);
}

.toolbar {
  margin-bottom: var(--space-5);
  border-radius: var(--radius-lg);
}

.album-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--space-4);
}

.album-card {
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.album-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
  background: var(--gradient-primary);
}

.album-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-base);
}

.album-card:hover .album-cover img {
  transform: scale(1.04);
}

.cover-placeholder {
  height: 100%;
  display: grid;
  place-items: center;
  color: white;
  font-size: 54px;
  font-weight: 700;
}

.visibility-tag {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
}

.album-summary {
  min-height: 42px;
  color: var(--color-text-secondary);
}

.album-count {
  margin-top: var(--space-2);
  color: var(--color-text-tertiary);
}

.danger-action {
  color: #ff7875 !important;
}

.pagination {
  margin-top: var(--space-6);
  text-align: right;
}
</style>
