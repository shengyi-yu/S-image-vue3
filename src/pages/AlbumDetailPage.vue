<template>
  <div id="albumDetailPage">
    <a-spin :spinning="loading">
      <template v-if="album">
        <section class="album-hero">
          <div class="cover-wrap">
            <img v-if="album.coverUrl" :src="album.coverUrl" :alt="album.albumName" />
            <div v-else class="cover-placeholder">{{ album.albumName?.slice(0, 1) || '册' }}</div>
          </div>
          <div class="album-info">
            <a-button type="text" class="back-btn" @click="router.back()">
              <arrow-left-outlined /> 返回
            </a-button>
            <div class="album-title-row">
              <h1>{{ album.albumName }}</h1>
              <a-tag :color="album.isPublic ? 'green' : 'default'">
                {{ album.isPublic ? '已分享' : '私有相册' }}
              </a-tag>
            </div>
            <p class="album-intro">{{ album.introduction || '这个相册还没有简介' }}</p>
            <div class="album-meta">
              <a-avatar :size="28" :src="album.user?.userAvatar">
                {{ album.user?.userName?.slice(0, 1) || 'U' }}
              </a-avatar>
              <span>{{ album.user?.userName || album.user?.userAccount || '匿名用户' }}</span>
              <span>·</span>
              <span>{{ album.pictureCount || 0 }} 张图片</span>
            </div>
            <div v-if="isOwner" class="owner-actions">
              <a-button type="primary" @click="openAddModal">
                <plus-outlined /> 添加已有图片
              </a-button>
              <a-button @click="togglePublish">
                <cloud-upload-outlined />
                {{ album.isPublic ? '取消分享' : '分享到广场' }}
              </a-button>
              <a-button @click="router.push('/my-albums')">管理相册</a-button>
            </div>
          </div>
        </section>

        <div class="content-heading">
          <h2>相册图片</h2>
          <a-input-search
            v-model:value="pictureQuery.searchText"
            class="picture-search"
            placeholder="搜索图片名称、标签或描述"
            allow-clear
            @search="loadPictures"
          />
        </div>

        <a-empty v-if="!pictures.length" description="相册里还没有图片" />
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
                <a-tag
                  v-if="picture.sensitiveStatus === 0"
                  class="status-tag"
                  color="orange"
                >
                  检测中
                </a-tag>
              </div>
            </template>
            <a-card-meta :title="picture.name">
              <template #description>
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
            <template v-if="isOwner" #actions>
              <span @click.stop="removeFromAlbum(picture)">移出相册</span>
              <span
                v-if="picture.sensitiveStatus === 0"
                @click.stop="reanalyze(picture)"
              >
                重新检测
              </span>
              <span class="danger-action" @click.stop="deletePicture(picture)">删除图片</span>
            </template>
          </a-card>
        </div>

        <a-pagination
          v-if="pictureTotal > (pictureQuery.pageSize ?? 12)"
          v-model:current="pictureQuery.current"
          :page-size="pictureQuery.pageSize ?? 12"
          :total="pictureTotal"
          class="pagination"
          @change="loadPictures"
        />
      </template>
    </a-spin>

    <a-modal
      v-model:open="addModalOpen"
      title="添加已有图片"
      :footer="null"
      width="900px"
    >
      <a-input-search
        v-model:value="librarySearch"
        placeholder="搜索我的图片"
        allow-clear
        class="library-search"
        @search="loadMyPictures"
      />
      <a-spin :spinning="libraryLoading">
        <a-empty v-if="!availablePictures.length" description="没有可添加的图片" />
        <div v-else class="library-grid">
          <button
            v-for="picture in availablePictures"
            :key="String(picture.id)"
            class="library-item"
            :disabled="moving"
            @click="moveToAlbum(picture)"
          >
            <img :src="picture.thumbnailUrl || picture.url" :alt="picture.name" />
            <span>{{ picture.name }}</span>
          </button>
        </div>
      </a-spin>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import {
  ArrowLeftOutlined,
  CloudUploadOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue'
import {
  confirmPublishAlbumUsingPost,
  getAlbumVoUsingPost,
  listAlbumPictureUsingPost,
  movePictureToAlbumUsingPost,
  publishAlbumUsingPost,
} from '@/api/albumController'
import {
  deletePictureUsingPost,
  listMyPictureVoByPageUsingPost,
  reanalyzePicturesUsingPost,
} from '@/api/pictureController'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

const route = useRoute()
const router = useRouter()
const loginUserStore = useLoginUserStore()
const albumId = computed(() => String(route.params.id || ''))
const album = ref<API.Album>()
const pictures = ref<API.PictureVO[]>([])
const pictureTotal = ref(0)
const loading = ref(false)
const addModalOpen = ref(false)
const libraryLoading = ref(false)
const moving = ref(false)
const librarySearch = ref('')
const myPictures = ref<API.PictureVO[]>([])

const pictureQuery = reactive<API.AlbumPictureQueryRequest>({
  albumId: albumId.value,
  current: 1,
  pageSize: 12,
  searchText: '',
})

const isOwner = computed(() => {
  if (!album.value || !loginUserStore.loginUser.id) {
    return false
  }
  return String(album.value.userId) === String(loginUserStore.loginUser.id)
})

const availablePictures = computed(() =>
  myPictures.value.filter(
    (picture) => String(picture.albumId || '') !== albumId.value,
  ),
)

const loadAlbum = async () => {
  const res = await getAlbumVoUsingPost({ id: albumId.value })
  if (res.data.code !== 0 || !res.data.data) {
    message.error(res.data.message || '相册不存在或无权访问')
    router.replace('/square')
    return
  }
  album.value = res.data.data
}

const loadPictures = async () => {
  pictureQuery.albumId = albumId.value
  const res = await listAlbumPictureUsingPost(pictureQuery)
  if (res.data.code === 0) {
    pictures.value = res.data.data?.records ?? []
    pictureTotal.value = res.data.data?.total ?? 0
  } else {
    message.error(res.data.message || '加载相册图片失败')
  }
}

const loadAll = async () => {
  loading.value = true
  try {
    await loadAlbum()
    if (album.value) {
      await loadPictures()
    }
  } finally {
    loading.value = false
  }
}

const openAddModal = async () => {
  addModalOpen.value = true
  await loadMyPictures()
}

const loadMyPictures = async () => {
  libraryLoading.value = true
  try {
    const res = await listMyPictureVoByPageUsingPost({
      current: 1,
      pageSize: 50,
      searchText: librarySearch.value,
      sortField: 'createTime',
      sortOrder: 'descend',
    })
    if (res.data.code === 0) {
      myPictures.value = res.data.data?.records ?? []
    } else {
      message.error(res.data.message || '加载图片失败')
    }
  } finally {
    libraryLoading.value = false
  }
}

const moveToAlbum = async (picture: API.PictureVO, confirmSensitive = false) => {
  if (!picture.id) {
    return
  }
  moving.value = true
  try {
    const res = await movePictureToAlbumUsingPost({
      pictureId: picture.id,
      targetAlbumId: albumId.value,
      confirmSensitive,
    })
    if (res.data.code !== 0) {
      message.error(res.data.message || '添加图片失败')
      return
    }
    const result = res.data.data
    if (result?.needConfirm && !confirmSensitive) {
      const tags = result.sensitiveTags?.join('、') || '可能的个人信息'
      Modal.confirm({
        title: '公开相册确认',
        content: `这张图片包含：${tags}。确认把它加入公开相册？`,
        okText: '确认加入',
        cancelText: '取消',
        onOk: () => moveToAlbum(picture, true),
      })
      return
    }
    message.success('图片已加入相册')
    addModalOpen.value = false
    await loadAll()
  } finally {
    moving.value = false
  }
}

const removeFromAlbum = (picture: API.PictureVO) => {
  Modal.confirm({
    title: '移出相册？',
    content: '图片不会被删除，只会回到未分类状态。',
    okText: '移出',
    cancelText: '取消',
    onOk: async () => {
      const res = await movePictureToAlbumUsingPost({
        pictureId: picture.id,
        targetAlbumId: null,
      })
      if (res.data.code !== 0) {
        throw new Error(res.data.message || '移出失败')
      }
      message.success('已移出相册')
      await loadAll()
    },
  })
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
    title: '删除图片？',
    content: '图片将从图库删除，并清理云端文件。',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const res = await deletePictureUsingPost({ id: picture.id as API.SnowflakeId })
      if (res.data.code !== 0) {
        throw new Error(res.data.message || '删除失败')
      }
      message.success('图片已删除')
      await loadAll()
    },
  })
}

const publish = async (confirmSensitive = false) => {
  if (!album.value) {
    return
  }
  const res = await publishAlbumUsingPost({ id: album.value.id, isPublic: 1 })
  if (res.data.code !== 0) {
    message.error(res.data.message || '发布失败')
    return
  }
  const result = res.data.data
  if (result?.needConfirm && !confirmSensitive) {
    Modal.confirm({
      title: '确认分享相册？',
      content: `检测到：${result.sensitiveTags?.join('、') || '可能的个人信息'}。分享后内容将公开。`,
      okText: '确认分享',
      cancelText: '取消',
      onOk: async () => {
        const confirmed = await confirmPublishAlbumUsingPost({ id: album.value?.id })
        if (confirmed.data.code !== 0) {
          throw new Error(confirmed.data.message || '确认发布失败')
        }
        message.success('已分享到广场')
        await loadAll()
      },
    })
    return
  }
  message.success('已分享到广场')
  await loadAll()
}

const togglePublish = async () => {
  if (!album.value) {
    return
  }
  if (album.value.isPublic) {
    const res = await publishAlbumUsingPost({ id: album.value.id, isPublic: 0 })
    if (res.data.code !== 0) {
      message.error(res.data.message || '取消分享失败')
      return
    }
    message.success('已取消分享')
    await loadAll()
    return
  }
  await publish()
}

watch(albumId, loadAll)
onMounted(loadAll)
</script>

<style scoped>
#albumDetailPage {
  max-width: 1320px;
  margin: 0 auto;
}

.album-hero {
  display: grid;
  grid-template-columns: minmax(240px, 380px) 1fr;
  gap: var(--space-8);
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  background: var(--color-bg-primary);
  box-shadow: var(--shadow-md);
}

.cover-wrap {
  height: 280px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--gradient-primary);
}

.cover-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  height: 100%;
  display: grid;
  place-items: center;
  color: white;
  font-size: 96px;
  font-weight: 700;
}

.album-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.back-btn {
  align-self: flex-start;
  padding-inline: 0;
}

.album-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.album-title-row h1 {
  margin: 0;
  font-size: clamp(30px, 4vw, 48px);
}

.album-intro {
  max-width: 720px;
  color: var(--color-text-secondary);
  font-size: var(--font-size-md);
  line-height: 1.8;
}

.album-meta,
.owner-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.album-meta {
  color: var(--color-text-tertiary);
}

.owner-actions {
  margin-top: var(--space-5);
}

.content-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin: var(--space-6) 0 var(--space-4);
}

.content-heading h2 {
  margin: 0;
}

.picture-search {
  max-width: 380px;
}

.picture-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-4);
}

.picture-card {
  overflow: hidden;
  border-radius: var(--radius-lg);
}

.picture-cover {
  position: relative;
  height: 190px;
}

.picture-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-tag {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
}

.ai-tags {
  min-height: 24px;
}

.danger-action {
  color: #ff7875 !important;
}

.library-search {
  margin-bottom: var(--space-4);
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space-3);
  max-height: 60vh;
  overflow-y: auto;
}

.library-item {
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-md);
  background: var(--color-bg-primary);
  cursor: pointer;
  text-align: left;
}

.library-item:hover {
  border-color: var(--color-primary);
}

.library-item img {
  width: 100%;
  height: 120px;
  object-fit: cover;
}

.library-item span {
  display: block;
  padding: var(--space-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination {
  margin-top: var(--space-6);
  text-align: right;
}

@media (max-width: 760px) {
  .album-hero {
    grid-template-columns: 1fr;
  }

  .content-heading {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
