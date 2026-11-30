<template>
  <div id="myPicturesPage">
    <section class="gallery-hero">
      <div>
        <span class="eyebrow">MY PRIVATE LIBRARY</span>
        <h1>我的图库</h1>
        <p>这里展示你上传的全部图片，再按主题整理到相册中。</p>
      </div>
      <a-button type="primary" size="large" @click="router.push('/add_picture')">
        <upload-outlined /> 上传图片
      </a-button>
    </section>

    <a-card class="toolbar" :bordered="false">
      <div class="toolbar-row">
        <a-input-search
          v-model:value="query.searchText"
          placeholder="搜索图片名称、AI 标签或描述"
          enter-button="搜索"
          allow-clear
          @search="doSearch"
          @change="handleSearchChange"
        />
        <div class="gallery-actions">
          <span class="picture-total">共 {{ total }} 张图片</span>
          <a-button @click="router.push('/my-albums')">
            <folder-open-outlined /> 管理相册
          </a-button>
        </div>
      </div>
    </a-card>

    <a-spin :spinning="loading">
      <a-empty v-if="!pictures.length" description="你的图库还没有图片">
        <a-button type="primary" @click="router.push('/add_picture')">上传第一张图片</a-button>
      </a-empty>
      <div v-else class="picture-grid">
        <a-card
          v-for="picture in pictures"
          :key="String(picture.id)"
          hoverable
          class="picture-card"
          @click="router.push(`/picture/${String(picture.id)}`)"
        >
          <template #cover>
            <div class="picture-cover">
              <img
                :src="picture.thumbnailUrl || picture.url"
                :alt="picture.name"
              />
              <div class="cover-tags">
                <a-tag
                  v-if="picture.sensitiveStatus === 0"
                  color="orange"
                >
                  检测中
                </a-tag>
                <a-tag
                  v-else-if="picture.sensitiveStatus === 2"
                  color="red"
                >
                  疑似敏感
                </a-tag>
                <a-tag v-if="picture.albumId" color="blue">
                  {{ albumNameMap.get(String(picture.albumId)) || '已归档' }}
                </a-tag>
              </div>
            </div>
          </template>

          <a-card-meta :title="picture.name">
            <template #description>
              <p class="ai-description">
                {{ picture.aiDescription || 'AI 正在生成图片描述' }}
              </p>
              <div class="ai-tags">
                <a-tag
                  v-for="tag in picture.aiTags?.slice(0, 3)"
                  :key="tag"
                  color="purple"
                >
                  {{ tag }}
                </a-tag>
              </div>
            </template>
          </a-card-meta>

          <template #actions>
            <a-tooltip title="加入或移动相册">
              <folder-add-outlined @click.stop="openMoveModal(picture)" />
            </a-tooltip>
            <a-tooltip title="重新检测">
              <scan-outlined @click.stop="reanalyze(picture)" />
            </a-tooltip>
            <a-tooltip title="删除图片">
              <delete-outlined
                class="danger-action"
                @click.stop="deletePicture(picture)"
              />
            </a-tooltip>
          </template>
        </a-card>
      </div>
    </a-spin>

    <a-pagination
      v-if="total > (query.pageSize ?? 24)"
      v-model:current="query.current"
      :page-size="query.pageSize ?? 24"
      :total="total"
      class="pagination"
      @change="handlePageChange"
    />

    <a-modal
      v-model:open="moveModalOpen"
      title="整理图片"
      :confirm-loading="moving"
      ok-text="保存"
      cancel-text="取消"
      @ok="movePicture(false)"
    >
      <a-form layout="vertical">
        <a-form-item label="选择相册">
          <a-select
            v-model:value="targetAlbumId"
            placeholder="选择一个相册"
            allow-clear
          >
            <a-select-option
              v-for="album in albums"
              :key="String(album.id)"
              :value="String(album.id)"
            >
              {{ album.albumName }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-alert
          type="info"
          show-icon
          message="清空选择会把这图片移出当前相册，图片不会被删除。"
        />
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { onActivated, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import {
  DeleteOutlined,
  FolderAddOutlined,
  FolderOpenOutlined,
  ScanOutlined,
  UploadOutlined,
} from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import {
  deletePictureUsingPost,
  listMyPictureVoByPageUsingPost,
  reanalyzePicturesUsingPost,
} from '@/api/pictureController'
import {
  listMyAlbumUsingPost,
  movePictureToAlbumUsingPost,
} from '@/api/albumController'

const router = useRouter()
const pictures = ref<API.PictureVO[]>([])
const albums = ref<API.Album[]>([])
const total = ref(0)
const loading = ref(false)
const moving = ref(false)
const moveModalOpen = ref(false)
const activePicture = ref<API.PictureVO>()
const targetAlbumId = ref<string>()

const query = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 24,
  searchText: '',
  sortField: 'createTime',
  sortOrder: 'descend',
})

const albumNameMap = ref(new Map<string, string>())

const loadAlbums = async () => {
  const res = await listMyAlbumUsingPost({
    current: 1,
    pageSize: 20,
    sortField: 'createTime',
    sortOrder: 'descend',
  })
  if (res.data.code === 0) {
    albums.value = res.data.data?.records ?? []
    albumNameMap.value = new Map(
      albums.value.map((album) => [String(album.id), album.albumName || '未命名相册']),
    )
  }
}

const loadPictures = async () => {
  loading.value = true
  try {
    const res = await listMyPictureVoByPageUsingPost(query)
    if (res.data.code === 0) {
      pictures.value = res.data.data?.records ?? []
      total.value = res.data.data?.total ?? 0
    } else {
      message.error(res.data.message || '加载图库失败')
    }
  } finally {
    loading.value = false
  }
}

const loadAll = async () => {
  await Promise.all([loadAlbums(), loadPictures()])
}

const doSearch = () => {
  query.current = 1
  loadPictures()
}

const handleSearchChange = () => {
  if (!query.searchText) {
    doSearch()
  }
}

const handlePageChange = (page: number) => {
  query.current = page
  loadPictures()
}

const openMoveModal = (picture: API.PictureVO) => {
  activePicture.value = picture
  targetAlbumId.value = picture.albumId ? String(picture.albumId) : undefined
  moveModalOpen.value = true
}

const movePicture = async (confirmSensitive = false) => {
  if (!activePicture.value?.id) {
    return
  }
  moving.value = true
  try {
    const res = await movePictureToAlbumUsingPost({
      pictureId: activePicture.value.id,
      targetAlbumId: targetAlbumId.value || null,
      confirmSensitive,
    })
    if (res.data.code !== 0) {
      message.error(res.data.message || '整理图片失败')
      return
    }
    const result = res.data.data
    if (result?.needConfirm && !confirmSensitive) {
      Modal.confirm({
        title: '公开相册确认',
        content: `图片包含：${result.sensitiveTags?.join('、') || '可能的个人信息'}。确认加入公开相册？`,
        okText: '确认加入',
        cancelText: '取消',
        onOk: () => movePicture(true),
      })
      return
    }
    message.success(targetAlbumId.value ? '图片已加入相册' : '图片已移出相册')
    moveModalOpen.value = false
    await loadAll()
  } finally {
    moving.value = false
  }
}

const reanalyze = async (picture: API.PictureVO) => {
  const res = await reanalyzePicturesUsingPost({ ids: [picture.id as API.SnowflakeId] })
  if (res.data.code === 0) {
    message.success('已重新提交 AI 检测')
    await loadPictures()
  } else {
    message.error(res.data.message || '重新检测失败')
  }
}

const deletePicture = (picture: API.PictureVO) => {
  Modal.confirm({
    title: '删除这张图片？',
    content: '图片会从图库逻辑删除，并异步清理 COS 文件。',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const res = await deletePictureUsingPost({ id: picture.id })
      if (res.data.code !== 0) {
        throw new Error(res.data.message || '删除失败')
      }
      message.success('图片已删除')
      await loadAll()
    },
  })
}

onMounted(loadAll)
onActivated(loadAll)
</script>

<style scoped>
#myPicturesPage {
  max-width: 1320px;
  margin: 0 auto;
}

.gallery-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  margin-bottom: var(--space-5);
  padding: var(--space-8);
  border-radius: var(--radius-xl);
  color: white;
  background:
    radial-gradient(circle at 85% 15%, rgba(255, 255, 255, 0.24), transparent 32%),
    var(--gradient-primary);
  box-shadow: var(--shadow-lg);
}

.gallery-hero h1 {
  margin: var(--space-1) 0;
  font-size: clamp(32px, 4vw, 48px);
}

.gallery-hero p {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
}

.eyebrow {
  font-size: var(--font-size-xs);
  letter-spacing: 0.14em;
  opacity: 0.75;
}

.toolbar {
  margin-bottom: var(--space-5);
  border-radius: var(--radius-lg);
}

.toolbar-row {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.toolbar-row :deep(.ant-input-search) {
  flex: 1;
}

.gallery-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  white-space: nowrap;
}

.picture-total {
  color: var(--color-text-tertiary);
}

.picture-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: var(--space-4);
}

.picture-card {
  overflow: hidden;
  border-radius: var(--radius-lg);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.picture-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl);
}

.picture-cover {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: var(--color-bg-tertiary);
}

.picture-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.picture-card:hover .picture-cover img {
  transform: scale(1.05);
}

.cover-tags {
  position: absolute;
  right: var(--space-2);
  bottom: var(--space-2);
  display: flex;
  gap: var(--space-1);
}

.ai-description {
  display: -webkit-box;
  overflow: hidden;
  min-height: 40px;
  margin: 0 0 var(--space-2);
  color: var(--color-text-secondary);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.ai-tags {
  min-height: 24px;
}

.danger-action {
  color: #ff7875;
}

.pagination {
  margin-top: var(--space-6);
  text-align: right;
}

@media (max-width: 760px) {
  .gallery-hero,
  .toolbar-row {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
