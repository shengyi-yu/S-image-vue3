// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 创建相册 POST /api/album/add */
export async function addAlbumUsingPost(
  body: API.AlbumAddRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseLong_>('/api/album/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 我的相册 POST /api/album/list/my */
export async function listMyAlbumUsingPost(
  body: API.AlbumQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePageAlbumVO_>('/api/album/list/my', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 广场相册 POST /api/square/list/page/vo */
export async function listSquareAlbumUsingPost(
  body: API.AlbumQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePageAlbumVO_>('/api/square/list/page/vo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 相册详情 POST /api/album/get/vo */
export async function getAlbumVoUsingPost(
  body: API.AlbumQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseAlbum_>('/api/album/get/vo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 相册图片 POST /api/album/list/picture/vo */
export async function listAlbumPictureUsingPost(
  body: API.AlbumPictureQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePagePictureVO_>('/api/album/list/picture/vo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 编辑相册 POST /api/album/edit */
export async function editAlbumUsingPost(
  body: API.AlbumEditRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean_>('/api/album/edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 删除相册 POST /api/album/delete */
export async function deleteAlbumUsingPost(
  body: API.DeleteRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean_>('/api/album/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 移动图片 POST /api/album/move-picture */
export async function movePictureToAlbumUsingPost(
  body: API.AlbumMovePictureRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseAlbumMovePictureResult_>('/api/album/move-picture', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 发布或取消发布 POST /api/album/publish */
export async function publishAlbumUsingPost(
  body: API.AlbumEditRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePublishCheckResult_>('/api/album/publish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}

/** 确认发布 POST /api/album/publish/confirm */
export async function confirmPublishAlbumUsingPost(
  body: API.AlbumQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean_>('/api/album/publish/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: body,
    ...(options || {}),
  })
}
