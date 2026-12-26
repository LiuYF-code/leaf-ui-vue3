
<template>
    <a-modal
        v-model:open="visible"
        title="图片裁剪"
        :width="650"
        :confirmLoading="loading"
        :maskClosable="false"
        destroyOnClose
        @cancel="handleCancel"
    >
        <div class="crop-container">
            <VueCropper
                v-if="visible && imageUrl"
                ref="cropperRef"
                :img="imageUrl"
                :outputSize="outputQuality"
                :outputType="outputType"
                :info="true"
                :autoCrop="true"
                :autoCropWidth="400"
                :autoCropHeight="400 / aspectRatio"
                :fixed="!free"
                :fixedNumber="fixedNumber"
                :fixedBox="false"
                :canMove="true"
                :canMoveBox="true"
                :canScale="true"
                :centerBox="true"
                :high="true"
                mode="contain"
            />
        </div>
        <template #footer>
            <a-space>
                <a-button @click="handleRotateLeft"><RotateLeftOutlined />左旋转</a-button>
                <a-button @click="handleRotateRight"><RotateRightOutlined />右旋转</a-button>
                <a-button @click="handleScale(-1)"><MinusOutlined /></a-button>
                <a-button @click="handleScale(1)"><PlusOutlined />
                </a-button>
                <a-button @click="handleCancel">取消</a-button>
                <a-button
                    type="primary"
                    :loading="loading"
                    @click="handleConfirm"
                >确认</a-button>
            </a-space>
        </template>
    </a-modal>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { message } from 'ant-design-vue'
import { VueCropper } from 'vue-cropper'
import 'vue-cropper/dist/index.css'

const props = defineProps({
    // 原始图片文件
    file: {
        type: Object,
        default: null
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
    // 输出格式
    outputType: {
        type: String,
        default: 'jpeg'
    },
    // 输出质量
    outputQuality: {
        type: Number,
        default: 0.9
    }
})

const visible = defineModel('open', {
    type: Boolean,
    default: false
})

const emit = defineEmits([
    'confirm',
    'cancel'
])

const cropperRef = ref(null)
const imageUrl = ref('')
const loading = ref(false)

// 裁剪比例
const fixedNumber = computed(() => {
    return [props.aspectRatio, 1]
})

// 释放图片地址
const releaseImageUrl = () => {
    if (imageUrl.value) {
        URL.revokeObjectURL(imageUrl.value)
        imageUrl.value = ''
    }
}

// 初始化图片
watch(
    () => [visible.value, props.file],
    ([open, file]) => {
        releaseImageUrl()

        if (open && file) {
            imageUrl.value = URL.createObjectURL(file)
        }
    },
    {
        immediate: true
    }
)

// 图片缩放
const handleScale = (value) => {
    cropperRef.value?.changeScale(value)
}

// 左旋转
const handleRotateLeft = () => {
    cropperRef.value?.rotateLeft()
}

// 右旋转
const handleRotateRight = () => {
    cropperRef.value?.rotateRight()
}

// 获取裁剪 Blob
const getCropBlob = () => {
    return new Promise((resolve, reject) => {
        cropperRef.value.getCropBlob(blob => {
            if (blob) {
                resolve(blob)
            } else {
                reject(new Error('获取裁剪图片失败'))
            }
        })
    })
}

// 圆形裁剪
const makeRoundImage = (blob) => {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blob)
        const image = new Image()

        image.onload = () => {
            const size = Math.min(image.width, image.height)

            const canvas = document.createElement('canvas')
            canvas.width = size
            canvas.height = size

            const ctx = canvas.getContext('2d')

            // JPEG 不支持透明背景
            if (props.outputType === 'jpeg') {
                ctx.fillStyle = '#ffffff'
                ctx.fillRect(0, 0, size, size)
            }

            ctx.beginPath()
            ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
            ctx.clip()

            ctx.drawImage(
                image,
                (image.width - size) / 2,
                (image.height - size) / 2,
                size,
                size,
                0,
                0,
                size,
                size
            )

            canvas.toBlob(
                result => {
                    URL.revokeObjectURL(url)

                    if (result) {
                        resolve(result)
                    } else {
                        reject(new Error('圆形图片生成失败'))
                    }
                },
                `image/${props.outputType}`,
                props.outputQuality
            )
        }

        image.onerror = () => {
            URL.revokeObjectURL(url)
            reject(new Error('图片加载失败'))
        }

        image.src = url
    })
}

// Blob 转 File
const blobToFile = (blob) => {
    const extension = props.outputType === 'jpeg'
        ? 'jpg'
        : props.outputType

    const name = props.file?.name || 'image'

    return new File(
        [blob],
        `${name.replace(/\.[^.]+$/, '')}_crop.${extension}`,
        {
            type: `image/${props.outputType}`,
            lastModified: Date.now()
        }
    )
}

// 确认裁剪
const handleConfirm = async () => {
    if (!cropperRef.value || loading.value) {
        return
    }

    if (props.round && !props.free && props.aspectRatio !== 1) {
        message.error('圆形裁剪必须使用 1:1 比例')
        return
    }

    loading.value = true

    try {
        let blob = await getCropBlob()

        if (props.round) {
            blob = await makeRoundImage(blob)
        }

        const file = blobToFile(blob)
        // 返回裁剪后的文件
        emit('confirm', file)
        visible.value = false
        releaseImageUrl()

    } catch (error) {
        console.error('图片裁剪失败：', error)
        message.error('图片裁剪失败')
    } finally {
        loading.value = false
    }
}

// 取消裁剪
const handleCancel = () => {
    visible.value = false
    releaseImageUrl()
    emit('cancel')
}

onBeforeUnmount(() => {
    releaseImageUrl()
})
</script>

<style scoped>
.crop-container {
    width: 100%;
    height: 400px;
}
</style>
