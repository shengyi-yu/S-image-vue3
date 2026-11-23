<template>
  <div id="squarePage">
    <section class="square-hero">
      <div>
        <span class="eyebrow">SHENG IMAGE SQUARE</span>
        <h1>发现别人分享的相册</h1>
        <p>从旅行、日常到灵感收藏，用相册而不是零散图片讲故事。</p>
      </div>
      <a-input-search
        v-model:value="query.albumName"
        class="square-search"
        size="large"
        placeholder="搜索相册"
        enter-button="搜索"
        allow-clear
        @search="reload"
      />
    </section>

    <a-spin :spinning="loading">
      <a-empty v-if="!albums.length" description="广场里还没有公开相册" />
      <div v-else class="square-grid">
        <a-card
          v-for="album in albums"
          :key="String(album.id)"
          hoverable
          class="square-card"
          @click="openAlbum(album)"
        >
          <template #cover>
            <div class="album-cover">
              <img v-if="album.coverUrl" :src="album.coverUrl" :alt="album.albumName" />
              <div v-else class="cover-placeholder">{{ album.albumName?.slice(0, 1) || '册' }}</div>
              <span class="picture-count">{{ album.pictureCount || 0 }} 张</span>
            </div>
          </template>
          <a-card-meta :title="album.albumName">
            <template #description>
              <p class="album-intro">{{ album.introduction || '作者还没有写简介' }}</p>
              <div class="album-author">
                <a-avatar :size="24" :src="album.user?.userAvatar">
                  {{ album.user?.userName?.slice(0, 1) || 'U' }}
                </a-avatar>
                <span>{{ album.user?.userName || album.user?.userAccount || '匿名用户' }}</span>
              </div>
            </template>
          </a-card-meta>
        </a-card>
      </div>
    </a-spin>

    <a-pagination
      v-if="total > (query.pageSize ?? 12)"
      v-model:current="query.current"
      :page-size="query.pageSize ?? 12"
      :total="total"
      class="pagination"
      @change="reload"
    />
  </div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue'
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listSquareAlbumUsingPost } from '@/api/albumController'

const router = useRouter()
const albums = ref<API.Album[]>([])
const total = ref(0)
const loading = ref(false)
const query = reactive<API.AlbumQueryRequest>({
  current: 1,
  pageSize: 12,
  albumName: '',
  sortField: 'editTime',
  sortOrder: 'descend',
})

const reload = async () => {
  loading.value = true
  try {
    const res = await listSquareAlbumUsingPost(query)
    if (res.data.code === 0) {
      albums.value = res.data.data?.records ?? []
      total.value = res.data.data?.total ?? 0
    } else {
      message.error(res.data.message || '加载广场失败')
    }
  } finally {
    loading.value = false
  }
}

const openAlbum = (album: API.Album) => {
  router.push(`/album/${String(album.id)}`)
}

onMounted(reload)
</script>

<style scoped>
#squarePage {
  max-width: 1320px;
  margin: 0 auto;
}

.square-hero {
  padding: var(--space-10) var(--space-8);
  margin-bottom: var(--space-6);
  border-radius: var(--radius-xl);
  color: white;
  background:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.24), transparent 32%),
    var(--gradient-primary);
  box-shadow: var(--shadow-lg);
}

.eyebrow {
  font-size: var(--font-size-xs);
  letter-spacing: 0.16em;
  opacity: 0.75;
}

.square-hero h1 {
  margin: var(--space-2) 0;
  font-size: clamp(30px, 4vw, 48px);
}

.square-hero p {
  margin: 0;
  color: rgba(255, 255, 255, 0.94);
}

.square-search {
  max-width: 520px;
  margin-top: var(--space-6);
}

.square-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-4);
}

.square-card {
  overflow: hidden;
  border-radius: var(--radius-lg);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.square-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl);
}

.album-cover {
  position: relative;
  height: 210px;
  overflow: hidden;
  background: var(--color-bg-tertiary);
}

.album-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.square-card:hover .album-cover img {
  transform: scale(1.05);
}

.cover-placeholder {
  height: 100%;
  display: grid;
  place-items: center;
  color: white;
  font-size: 64px;
  font-weight: 700;
  background: var(--gradient-primary);
}

.picture-count {
  position: absolute;
  right: var(--space-3);
  bottom: var(--space-3);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  color: white;
  background: rgba(0, 0, 0, 0.55);
  font-size: var(--font-size-xs);
}

.album-intro {
  min-height: 42px;
  margin: 0 0 var(--space-3);
}

.album-author {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-secondary);
}

.pagination {
  margin-top: var(--space-6);
  text-align: right;
}

#squarePage :deep(.ant-empty-description) {
  color: var(--color-text-secondary);
}

#squarePage :deep(.ant-empty-image) {
  opacity: 0.85;
}
</style>
