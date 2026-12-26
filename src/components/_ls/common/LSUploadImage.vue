<!-- 上传图片组件 -->
<template>
	<a-upload
	    :showUploadList="false"
	    :beforeUpload="handleBeforeUpload"
		:customRequest="handleUpload"
	    @change="handleChange"
		:disabled="disabled"
		:accept="accept"
  	>
		<slot v-if="$slots.default" />
		<template v-else>
			<div
				v-if="src && src !== ''"
				class="wrapper"
				:style="{
					width: width,
					height: width,
				}"
			>
		        <img :src="src" class="img" />
				<!-- 预览图片 -->
				<a-image
		      		:preview="{
		        		visible: previewVisible,
		        		onVisibleChange: handlePreview,
			      	}"
			      	:src="src"
		      		:style="{ display: 'none' }"
			    />
		        <div class="mask">
		            <EyeOutlined @click.stop="handlePreview(true)" :title="src" />
		            <DeleteOutlined
		                v-if="!disabled"
		                @click.stop="handleRemove"
		                style="margin-left:20px"
		            />
		        </div>
		    </div>
		    <div
				v-else
				class="wrapper"
				:style="{
					width: width,
					height: width,
				}"
			>
		      	<loading-outlined v-if="loading"></loading-outlined>
		      	<plus-outlined v-else></plus-outlined>
		      	<div class="ant-upload-text">上传头像</div>
		    </div>
		</template>
		<!-- 裁剪图片 -->
		 <LSImageCropperModal
		 	v-if="cropper"
		    v-model:open="cropVisible"
		    :file="cropFile"
		    :free="free"
		    :aspectRatio="aspectRatio"
		    :round="round"
		    :outputType="outputType"
		    :outputQuality="outputQuality"
		    @confirm="handleCropConfirm"
		    @cancel="handleCropCancel"
		/>
	</a-upload>
</template>

<script setup>
import { ref, defineModel } from 'vue'
import { message } from 'ant-design-vue'

// 组件
import LSImageCropperModal from './LSImageCropperModal.vue'

const props = defineProps({
	// 禁用
	disabled: {
		type: Boolean,
		default: false
	},
	// 允许上传类型
	accept: {
		type: String,
		default: '.jpg,.jpeg,.png,.gif,.bmp'
	},
	// 允许上传大小(kb, -1表示不限制)
	maxSize: {
		type: Number,
		default: -1
	},
	// 上传前的校验
	beforeUpload: {
		type: Function,
		default: null
	},
	// 宽度
	width: {
		type: String,
		default: '100px'
	},
	// ========== 图片裁剪 ==========
	// 是否开启图片裁剪
	cropper: {
	    type: Boolean,
	    default: false
	},
	// 是否自由裁剪
	free: {
	    type: Boolean,
	    default: false
	},
	// 裁剪比例
	aspectRatio: {
	    type: Number,
	    default: 1
	},
	// 是否圆形输出
	round: {
	    type: Boolean,
	    default: false
	},
	// 输出图片格式
	outputType: {
	    type: String,
	    default: 'jpeg'
	},
	// 输出图片质量
	outputQuality: {
	    type: Number,
	    default: 0.9
	},
})

// 图片地址
const src = defineModel('src', { type: String, default: '' })

const emit = defineEmits([
	// 上传回调
	'upload',
	// 上传变化回调
	'change',
	// 删除回调
	'remove'
])

// 加载
const loading = ref(false)

// 裁剪弹窗
const cropVisible = ref(false)

// 待裁剪文件
const cropFile = ref(null)

// 预览图片
const previewVisible = ref(false)

// 预览
const handlePreview = (value) => {
	previewVisible.value = value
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

// 上传头像前的校验
const handleBeforeUpload = async (file) => {
	// 执行父组件自定义校验
	if (props.beforeUpload) {
		const result = await props.beforeUpload(file)

		if (result === false) {
		  return false
		}
	}

	if (!checkFileType(file)) {
		message.error(`不允许上传该类型文件：${file.name}`)
		return Upload.LIST_IGNORE
	}

    if (!checkFileSize(file)) {
        return false
    }

	// 开启裁剪
    if (props.cropper) {
        cropFile.value = file
        cropVisible.value = true
        // 阻止原始文件直接上传
        return false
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

// 校验文件大小
const checkFileSize = (file) => {
    const valid = props.maxSize === -1 ||
        file.size / 1024 <= props.maxSize

    if (!valid) {
        message.error(`图片必须小于${props.maxSize}KB`)
    }
    return valid
}

// 上传图片
const handleUpload = async (options) => {
	emit('upload', options)
}

// 上传图片变化
const handleChange = (info) => {
	if (info.file.status === 'uploading') {
		// console.log('上传中...')
        loading.value = true
    } else if (info.file.status === 'done') {
		// message.success('上传成功')
		src.value = getFileUrl(info.file)
        loading.value = false
    } else if (info.file.status === 'error') {
		// message.error('上传失败')
		loading.value = false
	}
	emit('change', info)
}

// 删除图片
const handleRemove = () => {
	src.value = null
	emit('remove')
}

// ========== 裁剪图片 ==========
// 裁剪完成
const handleCropConfirm = (file) => {
    // 再次校验裁剪后的文件大小
    if (!checkFileSize(file)) {
        return
    }

    cropVisible.value = false
    // 开始上传
    loading.value = true
    const options = {
        file,
        onProgress: (event) => {
            // 预留上传进度回调
        },
        onSuccess: (response) => {
            src.value = getFileUrl({
                response
            })
            loading.value = false
            emit('change', {
                file: {
                    ...file,
                    status: 'done',
                    response,
                    url: src.value
                },
                fileList: []
            })
        },

        onError: (error) => {
            loading.value = false
            emit('change', {
                file: {
                    ...file,
                    status: 'error',
                    error
                },
                fileList: []
            })
        }
    }
    emit('upload', options)
}

// 取消裁剪
const handleCropCancel = () => {
    cropFile.value = null
}
</script>

<style scoped>
.wrapper {
    width: 100%;
    height: 100%;
    position: relative;
	display: flex;
	justify-content: center;
	align-items: center;
	background-color: rgba(0, 0, 0, 0.02);
    border: 1px dashed #d9d9d9;
	border-radius: 5px;
}

.wrapper:hover {
	border-color: #2f54eb;
}

.img {
    max-width: 100%;
    max-height: 100%;
    object-fit: cover;
}

.mask {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(0,0,0,.45);
    color: #fff;
    opacity: 0;
    transition: .25s;
}

.wrapper:hover .mask {
    opacity: 1;
}

.mask .anticon {
    font-size: 20px;
    cursor: pointer;
}
</style>
