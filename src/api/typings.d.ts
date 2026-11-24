declare namespace API {
  type SnowflakeId = string | number

  type Album = {
    id?: SnowflakeId
    albumName?: string
    introduction?: string
    coverUrl?: string
    pictureCount?: number
    isPublic?: number
    userId?: SnowflakeId
    createTime?: string
    editTime?: string
    publishConfirmedBy?: SnowflakeId
    publishConfirmedAt?: string
    user?: UserVO
  }

  type AlbumAddRequest = {
    albumName?: string
    introduction?: string
  }

  type AlbumEditRequest = {
    id?: SnowflakeId
    albumName?: string
    introduction?: string
    isPublic?: number
  }

  type AlbumQueryRequest = {
    id?: SnowflakeId
    userId?: SnowflakeId
    albumName?: string
    isPublic?: number
    current?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
  }

  type AlbumPictureQueryRequest = {
    albumId?: SnowflakeId
    searchText?: string
    current?: number
    pageSize?: number
  }

  type AlbumMovePictureRequest = {
    pictureId?: SnowflakeId
    targetAlbumId?: SnowflakeId | null
    confirmSensitive?: boolean
  }

  type AlbumMovePictureResult = {
    moved?: boolean
    needConfirm?: boolean
    riskLevel?: string
    sensitiveTags?: string[]
  }

  type PublishCheckResult = {
    published?: boolean
    needConfirm?: boolean
    riskLevel?: string
    sensitiveTags?: string[]
  }

  type AiChatResult = {
    conversationId?: SnowflakeId
    reply?: string
    needConfirm?: boolean
    confirmationMessage?: string
    pendingActions?: string[]
  }

  type AiChatConfirmRequest = {
    conversationId?: SnowflakeId
    approved?: boolean
  }

  type AiConversation = {
    id?: SnowflakeId
    title?: string
    summary?: string
    lastMessage?: string
    createTime?: string
    updateTime?: string
  }

  type AiMessage = {
    id?: SnowflakeId
    conversationId?: SnowflakeId
    role?: string
    content?: string
    messageType?: string
    extraJson?: string
    createTime?: string
  }

  type AiConversationDetail = {
    conversation?: AiConversation
    messages?: AiMessage[]
  }

  type AiConversationAddRequest = {
    title?: string
  }

  type BaseResponseListAiConversation_ = {
    code?: number
    data?: AiConversation[]
    message?: string
  }

  type BaseResponseAiConversationDetail_ = {
    code?: number
    data?: AiConversationDetail
    message?: string
  }

  type PictureReanalyzeRequest = {
    ids?: SnowflakeId[]
  }

  type PictureReanalyzeResult = {
    acceptedIds?: SnowflakeId[]
    skippedIds?: SnowflakeId[]
  }

  type PageAlbumVO = {
    current?: number
    pages?: number
    records?: Album[]
    size?: number
    total?: number
  }

  type BaseResponseAlbum_ = {
    code?: number
    data?: Album
    message?: string
  }

  type BaseResponsePageAlbumVO_ = {
    code?: number
    data?: PageAlbumVO
    message?: string
  }

  type BaseResponsePublishCheckResult_ = {
    code?: number
    data?: PublishCheckResult
    message?: string
  }

  type BaseResponseAlbumMovePictureResult_ = {
    code?: number
    data?: AlbumMovePictureResult
    message?: string
  }

  type BaseResponseAiChatResult_ = {
    code?: number
    data?: AiChatResult
    message?: string
  }

  type BaseResponsePictureReanalyzeResult_ = {
    code?: number
    data?: PictureReanalyzeResult
    message?: string
  }

  type AiChatRequest = {
    conversationId?: SnowflakeId
    message?: string
    threadId?: string
  }

  type BaseResponseBoolean_ = {
    code?: number
    data?: boolean
    message?: string
  }

  type BaseResponseInt_ = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponseListSpaceLevel_ = {
    code?: number
    data?: SpaceLevel[]
    message?: string
  }

  type BaseResponseLoginUserVO_ = {
    code?: number
    data?: LoginUserVO
    message?: string
  }

  type BaseResponseLong_ = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponsePagePicture_ = {
    code?: number
    data?: PagePicture_
    message?: string
  }

  type BaseResponsePagePictureVO_ = {
    code?: number
    data?: PagePictureVO_
    message?: string
  }

  type BaseResponsePageSpace_ = {
    code?: number
    data?: PageSpace_
    message?: string
  }

  type BaseResponsePageSpaceVO_ = {
    code?: number
    data?: PageSpaceVO_
    message?: string
  }

  type BaseResponsePageUserVO_ = {
    code?: number
    data?: PageUserVO_
    message?: string
  }

  type BaseResponsePicture_ = {
    code?: number
    data?: Picture
    message?: string
  }

  type BaseResponsePictureTagCategory_ = {
    code?: number
    data?: PictureTagCategory
    message?: string
  }

  type BaseResponsePictureVO_ = {
    code?: number
    data?: PictureVO
    message?: string
  }

  type BaseResponseSpace_ = {
    code?: number
    data?: Space
    message?: string
  }

  type BaseResponseSpaceVO_ = {
    code?: number
    data?: SpaceVO
    message?: string
  }

  type BaseResponseString_ = {
    code?: number
    data?: string
    message?: string
  }

  type BaseResponseUploadPictureResult_ = {
    code?: number
    data?: UploadPictureResult
    message?: string
  }

  type BaseResponseUser_ = {
    code?: number
    data?: User
    message?: string
  }

  type BaseResponseUserVO_ = {
    code?: number
    data?: UserVO
    message?: string
  }

  type DeleteRequest = {
    id?: SnowflakeId
  }

  type getPictureByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type getPictureVOByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type getSpaceByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type getSpaceVOByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type getUserByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type getUserVOByIdUsingGETParams = {
    /** id */
    id?: SnowflakeId
  }

  type LoginUserVO = {
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    updateTime?: string
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type PagePicture_ = {
    current?: number
    pages?: number
    records?: Picture[]
    size?: number
    total?: number
  }

  type PagePictureVO_ = {
    current?: number
    pages?: number
    records?: PictureVO[]
    size?: number
    total?: number
  }

  type PageSpace_ = {
    current?: number
    pages?: number
    records?: Space[]
    size?: number
    total?: number
  }

  type PageSpaceVO_ = {
    current?: number
    pages?: number
    records?: SpaceVO[]
    size?: number
    total?: number
  }

  type PageUserVO_ = {
    current?: number
    pages?: number
    records?: UserVO[]
    size?: number
    total?: number
  }

  type Picture = {
    aiDescription?: string
    aiTags?: string
    albumId?: SnowflakeId
    category?: string
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    introduction?: string
    isDelete?: number
    name?: string
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    reviewMessage?: string
    reviewStatus?: number
    reviewTime?: string
    reviewerId?: SnowflakeId
    riskLevel?: string
    sensitiveCheckTime?: string
    sensitiveStatus?: number
    sensitiveTags?: string
    spaceId?: SnowflakeId
    tags?: string
    thumbnailUrl?: string
    updateTime?: string
    url?: string
    userId?: SnowflakeId
  }

  type PictureEditRequest = {
    category?: string
    id?: SnowflakeId
    introduction?: string
    name?: string
    tags?: string[]
  }

  type PictureQueryRequest = {
    albumId?: SnowflakeId
    category?: string
    current?: number
    id?: SnowflakeId
    introduction?: string
    name?: string
    nullSpaceId?: boolean
    pageSize?: number
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    reviewMessage?: string
    reviewStatus?: number
    reviewTime?: string
    reviewerId?: SnowflakeId
    searchText?: string
    sortField?: string
    sortOrder?: string
    spaceId?: SnowflakeId
    tags?: string[]
    userId?: SnowflakeId
  }

  type PictureReviewRequest = {
    id?: SnowflakeId
    reviewMessage?: string
    reviewStatus?: number
  }

  type PictureTagCategory = {
    categoryList?: string[]
    tagList?: string[]
  }

  type PictureUpdateRequest = {
    category?: string
    id?: SnowflakeId
    introduction?: string
    name?: string
    tags?: string[]
  }

  type PictureUploadByBatchRequest = {
    count?: number
    namePrefix?: string
    searchText?: string
  }

  type PictureUploadRequest = {
    fileUrl?: string
    id?: SnowflakeId
    picName?: string
    spaceId?: SnowflakeId
  }

  type PictureVO = {
    aiDescription?: string
    aiTags?: string[]
    albumId?: SnowflakeId
    category?: string
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    introduction?: string
    name?: string
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    riskLevel?: string
    sensitiveCheckTime?: string
    sensitiveStatus?: number
    sensitiveTags?: string[]
    spaceId?: SnowflakeId
    tags?: string[]
    thumbnailUrl?: string
    updateTime?: string
    url?: string
    user?: UserVO
    userId?: SnowflakeId
  }

  type Space = {
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    isDelete?: number
    maxCount?: number
    maxSize?: number
    spaceLevel?: number
    spaceName?: string
    totalCount?: number
    totalSize?: number
    updateTime?: string
    userId?: SnowflakeId
  }

  type SpaceAddRequest = {
    id?: SnowflakeId
    spaceLevel?: number
    spaceName?: string
  }

  type SpaceEditRequest = {
    id?: SnowflakeId
    spaceName?: string
    spaceLevel?: number
  }

  type SpaceLevel = {
    maxCount?: number
    maxSize?: number
    text?: string
    value?: number
  }

  type SpaceQueryRequest = {
    current?: number
    id?: SnowflakeId
    pageSize?: number
    sortField?: string
    sortOrder?: string
    spaceLevel?: number
    spaceName?: string
    userId?: SnowflakeId
  }

  type SpaceUpdateRequest = {
    id?: SnowflakeId
    maxCount?: number
    maxSize?: number
    spaceLevel?: number
    spaceName?: string
  }

  type SpaceVO = {
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    maxCount?: number
    maxSize?: number
    spaceLevel?: number
    spaceName?: string
    totalCount?: number
    totalSize?: number
    updateTime?: string
    user?: UserVO
    userId?: SnowflakeId
  }

  type testDownloadFileUsingGETParams = {
    /** filepath */
    filepath?: string
  }

  type UploadPictureResult = {
    picFormat?: string
    picHeight?: number
    picName?: string
    picScale?: number
    picSize?: number
    picWidth?: number
    thumbnailUrl?: string
    url?: string
  }

  type uploadPictureUsingPOSTParams = {
    fileUrl?: string
    id?: SnowflakeId
    picName?: string
    spaceId?: SnowflakeId
  }

  type User = {
    createTime?: string
    editTime?: string
    id?: SnowflakeId
    isDelete?: number
    updateTime?: string
    userAccount?: string
    userAvatar?: string
    userName?: string
    userPassword?: string
    userProfile?: string
    userRole?: string
  }

  type UserAddRequest = {
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserLoginRequest = {
    userAccount?: string
    userPassword?: string
  }

  type UserQueryRequest = {
    current?: number
    id?: SnowflakeId
    pageSize?: number
    sortField?: string
    sortOrder?: string
    userAccount?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserRegisterRequest = {
    checkPassword?: string
    userAccount?: string
    userPassword?: string
  }

  type UserUpdateMyRequest = {
    userAvatar?: string
    userName?: string
    userProfile?: string
  }

  type UserUpdateRequest = {
    id?: SnowflakeId
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserVO = {
    createTime?: string
    id?: SnowflakeId
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }
}
