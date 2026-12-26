
<template>
	<div class="file-upload">
		<!-- 上传组件 -->
		<a-upload
			:fileList="fileList"
			:showUploadList="false"
			:beforeUpload="handleBeforeUpload"
			:customRequest="handleUpload"
			:multiple="multiple"
			:disabled="disabled || limitReached"
			:accept="accept"
			@change="handleChange"
		>
			<a-button :disabled="disabled || limitReached">
				<LoadingOutlined v-if="loading" />
				<PlusOutlined v-else />
				{{ uploadText }}
			</a-button>
		</a-upload>

		<!-- 提示信息 -->
		<div class="upload-tip" v-if="tip">
			{{ tip }}
		</div>

		<!-- 文件预览区域 -->
		<div
			class="preview-list"
			v-if="showUploadList && fileList.length > 0"
		>
			<div
				class="preview-item"
				v-for="(file, index) in fileList"
				:key="file.uid"
			>
				<!-- 图片文件 -->
				<div
					class="image-wrapper"
					v-if="isImage(file)"
					@click="handlePreview(file)"
				>
					<img
						:src="getFileUrl(file)"
						:alt="file.name"
						class="preview-image"
					/>
					<div class="preview-mask">
						<EyeOutlined />
					</div>
				</div>

				<!-- 非图片文件 -->
				<div class="file-wrapper" v-else>
					<component
						:is="getFileIcon(file)"
						class="file-icon"
						:style="{ color: getFileColor(file) }"
					/>
					<div class="file-info">
						<a
							v-if="getFileUrl(file)"
							:href="getFileUrl(file)"
							target="_blank"
							class="file-name"
							:title="file.name"
						>
							{{ file.name }}
						</a>
						<span
							v-else
							class="file-name"
							:title="file.name"
						>
							{{ file.name }}
						</span>
					</div>
				</div>

				<!-- 上传进度 -->
				<div
					class="upload-progress"
					v-if="file.status === 'uploading'"
				>
					<a-progress
						:percent="Math.round(file.percent || 0)"
						size="small"
					/>
				</div>

				<!-- 上传失败 -->
				<div
					class="upload-error"
					v-if="file.status === 'error'"
				>
					上传失败
				</div>

				<!-- 文件操作 -->
				<div class="file-actions">
					<EyeOutlined
						v-if="preview && getFileUrl(file)"
						title="预览"
						@click="handlePreview(file)"
					/>

					<DeleteOutlined
						v-if="!disabled"
						title="删除"
						@click="handleRemove(file, index)"
					/>
				</div>
			</div>
		</div>

		<!-- 图片预览 -->
		<a-image
			v-if="previewFile && isImage(previewFile)"
			:src="getFileUrl(previewFile)"
			:preview="{
				visible: previewVisible,
				onVisibleChange: handlePreviewVisible
			}"
			:style="{ display: 'none' }"
		/>
	</div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { message, Upload } from 'ant-design-vue'
import {
	PlusOutlined,
	LoadingOutlined,
	EyeOutlined,
	DeleteOutlined,
	FileOutlined,
	FilePdfOutlined,
	FileWordOutlined,
	FileExcelOutlined,
	FilePptOutlined,
	FileZipOutlined,
	FileImageOutlined
} from '@ant-design/icons-vue'

const props = defineProps({
	// 是否禁用
	disabled: {
		type: Boolean,
		default: false
	},
	// 允许上传类型
	accept: {
		type: String,
		default: '*'
	},
	// 是否多选
	multiple: {
		type: Boolean,
		default: false
	},
	// 最大上传数量(-1表示无限制)
	maxCount: {
		type: Number,
		default: -1
	},
	// 允许上传大小(MB, -1表示不限制)
	maxSize: {
		type: Number,
		default: -1
	},
	// 是否显示文件列表
	showUploadList: {
		type: Boolean,
		default: true
	},
	// 是否开启预览
	preview: {
		type: Boolean,
		default: true
	},
	// 上传按钮文字
	uploadText: {
		type: String,
		default: '选择文件'
	},
	// 提示信息
	tip: {
		type: String,
		default: ''
	},
	// 上传前的校验
	beforeUpload: {
		type: Function,
		default: null
	}
})

// 文件地址列表
const urlList = defineModel('urlList', {
  type: Array,
  default: () => []
})

const emit = defineEmits([
	// 上传回调
	'upload',
	// 上传变化回调
	'change',
	// 删除回调
	'remove',
	// 预览回调
	'preview'
])

// 加载状态
const loading = ref(false)

// 内部文件列表，仅组件内部使用
const fileList = ref([])

// 预览文件
const previewFile = ref(null)

// 图片预览状态
const previewVisible = ref(false)

// URL列表转换为文件列表
watch(
    urlList,
    (value = []) => {
        // 保留正在上传的文件，避免 URL 列表更新时丢失上传状态
        const uploadingList = fileList.value.filter(
            item => item.status === 'uploading'
        )

        const doneList = value.map((url, index) => ({
            uid: `-${index + 1}`,
            name: url.split('/').pop() || `文件${index + 1}`,
            status: 'done',
            url
        }))

        fileList.value = [...doneList, ...uploadingList]
    },
    {
        immediate: true
    }
)

// 是否达到上传数量限制
const limitReached = computed(() => {
	if (props.maxCount === -1) {
		return false
	}

	return fileList.value.length >= props.maxCount
})

// 上传前的校验
const handleBeforeUpload = async (file) => {
	// 执行父组件自定义校验
	if (props.beforeUpload) {
		const result = await props.beforeUpload(file)

		if (result === false) {
			return Upload.LIST_IGNORE
		}
	}

	// 文件类型校验
	if (!checkFileType(file)) {
		message.error(`不允许上传该类型文件：${file.name}`)
		return Upload.LIST_IGNORE
	}

	// 文件大小校验
	const isLtMaxSize =
		file.size / 1024 / 1024 < props.maxSize ||
		props.maxSize === -1

	if (!isLtMaxSize) {
		message.error(`文件大小不能超过${props.maxSize}MB`)
		return Upload.LIST_IGNORE
	}

	return true
}

// 校验文件类型
const checkFileType = (file) => {
	if (!props.accept || props.accept === '*') {
		return true
	}

	const acceptArr = props.accept
		.split(',')
		.map(item => item.trim().toLowerCase())

	const fileName = file.name.toLowerCase()
	const fileType = (file.type || '').toLowerCase()
	const fileExt = `.${fileName.split('.').pop()}`

	return acceptArr.some(item => {
		if (item.startsWith('.')) {
			return item === fileExt
		}

		if (item.endsWith('/*')) {
			return fileType.startsWith(item.replace('*', ''))
		}

		return item === fileType
	})
}

// 上传文件
const handleUpload = (options) => {
	emit('upload', options)
}

// 文件变化
const handleChange = (info) => {
  	fileList.value = info.fileList

  	// 提取已上传成功的文件地址
  	urlList.value = info.fileList
  	  	.filter(item => item.status === 'done')
  	  	.map(item => getFileUrl(item))
  	  	.filter(Boolean)

  	// 更新加载状态
  	loading.value = info.fileList.some(
  	  	item => item.status === 'uploading'
  	)
  	emit('change', info)
}

// 删除文件
const handleRemove = (file, index) => {
  	fileList.value = fileList.value.filter(
  	  	item => item.uid !== file.uid
  	)

  	urlList.value = fileList.value
  	  	.filter(item => item.status === 'done')
  	  	.map(item => getFileUrl(item))
  	  	.filter(Boolean)

  	emit('remove', file, index)
}

// 预览文件
const handlePreview = (file) => {
	if (!props.preview) {
		return
	}

	previewFile.value = file

	emit('preview', file)

	if (isImage(file)) {
		previewVisible.value = true
	} else {
		const url = getFileUrl(file)

		if (url) {
			window.open(url, '_blank')
		}
	}
}

// 图片预览状态变化
const handlePreviewVisible = (visible) => {
	previewVisible.value = visible
}

// 判断图片类型
const isImage = (file) => {
	const ext = getFileExtension(file.name)

	return [
		'jpg', 'jpeg', 'png', 'gif',
		'bmp', 'webp', 'svg'
	].includes(ext) || file.type?.startsWith('image/')
}

// 获取文件后缀
const getFileExtension = (name = '') => {
	return name.split('.').pop()?.toLowerCase() || ''
}

// 获取文件访问地址
const getFileUrl = (file) => {
    return (
        file.url ||
        (typeof file.response === 'string' ? file.response : '') ||
        file.response?.data?.url ||
        file.response?.url ||
        file.thumbUrl ||
        ''
    )
}

// 获取文件图标
const getFileIcon = (file) => {
	const ext = getFileExtension(file.name)

	const iconMap = {
		pdf: FilePdfOutlined,

		doc: FileWordOutlined,
		docx: FileWordOutlined,

		xls: FileExcelOutlined,
		xlsx: FileExcelOutlined,
		csv: FileExcelOutlined,

		ppt: FilePptOutlined,
		pptx: FilePptOutlined,

		zip: FileZipOutlined,
		rar: FileZipOutlined,
		'7z': FileZipOutlined,

		jpg: FileImageOutlined,
		jpeg: FileImageOutlined,
		png: FileImageOutlined,
		gif: FileImageOutlined
	}

	return iconMap[ext] || FileOutlined
}

// 获取文件图标颜色
const getFileColor = (file) => {
	const ext = getFileExtension(file.name)

	const colorMap = {
		pdf: '#e5484d',
		doc: '#3985d6',
		docx: '#3985d6',
		xls: '#269b65',
		xlsx: '#269b65',
		csv: '#269b65',
		ppt: '#e87935',
		pptx: '#e87935',
		zip: '#d69e36',
		rar: '#d69e36',
		'7z': '#d69e36'
	}

	return colorMap[ext] || '#8c8c8c'
}
</script>

<style scoped>
.file-upload {
	width: 100%;
}

.upload-tip {
	margin-top: 8px;
	color: #999;
	font-size: 12px;
}

.preview-list {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	margin-top: 12px;
}

.preview-item {
	width: 150px;
	position: relative;
	min-height: 76px;
	padding: 10px;
	border: 1px solid #e8e8e8;
	border-radius: 6px;
	transition: border-color .2s;
}

.preview-item:hover {
	border-color: #1677ff;
}

.image-wrapper {
	width: 100%;
	height: 60px;
	position: relative;
	overflow: hidden;
	border-radius: 4px;
	background: #ffffff;
	cursor: pointer;
	display: flex;
	justify-content: center;
	align-items: center;
}

.preview-image {
	max-width: 100%;
	max-height: 100%;
	object-fit: cover;
}

.preview-mask {
	position: absolute;
	inset: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	background: rgba(0, 0, 0, .4);
	color: #fff;
	opacity: 0;
	transition: .25s;
}

.image-wrapper:hover .preview-mask {
	opacity: 1;
}

.preview-mask .anticon {
	font-size: 22px;
}

.file-wrapper {
	height: 60px;
	display: flex;
	align-items: center;
	gap: 10px;
	min-width: 0;
}

.file-icon {
	flex-shrink: 0;
	font-size: 32px;
}

.file-info {
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: 5px;
	min-width: 0;
}

.file-name {
	overflow: hidden;
	color: #333;
	font-size: 13px;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.file-actions {
	display: flex;
	justify-content: flex-end;
	gap: 12px;
	margin-top: 8px;
	color: #888;
}

.file-actions .anticon {
	cursor: pointer;
}

.file-actions .anticon:hover {
	color: #1677ff;
}

.upload-progress {
	margin-top: 6px;
}

.upload-error {
	margin-top: 6px;
	color: #ff4d4f;
	font-size: 12px;
}
</style>
