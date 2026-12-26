<template>
	<a-popover
        title="Quartz Cron 表达式说明"
        trigger="click"
        placement="bottomRight"
        overlay-class-name="cron-help-popover"
    >
        <template #content>
            <div class="cron-help">
                <div class="cron-help-desc">
                    Quartz Cron 表达式由 7 个字段组成，字段之间使用空格分隔。
                </div>
                <div class="cron-help-example">
                    <div class="cron-help-example-title">表达式示例</div>
                    <code>0 0 12 * * ? *</code>
                    <div class="cron-help-example-desc">
                        每天中午 12:00 执行一次
                    </div>
                </div>
                <div class="cron-help-title">字段说明</div>
                <a-table
                    :columns="cronHelpColumns"
                    :data-source="cronHelpData"
                    :pagination="false"
                    :show-header="true"
                    size="small"
                    :row-key="record => record.field"
                />
                <div class="cron-help-title">常用特殊字符</div>
                <div class="cron-help-special">
                    <div><code>*</code><span>任意值，例如每秒、每分钟</span></div>
                    <div><code>?</code><span>不指定值，仅用于日和星期字段</span></div>
                    <div><code>-</code><span>范围，例如 1-5</span></div>
                    <div><code>,</code><span>指定多个值，例如 1,5,10</span></div>
                    <div><code>/</code><span>间隔，例如 0/5</span></div>
                    <div><code>L</code><span>最后，例如当月最后一天</span></div>
                    <div><code>W</code><span>最近的工作日，15W 在日字段中表示离 15 号最近的工作日（周一到周五）</span></div>
                    <div><code>#</code><span>第几个星期几，例如 6#3表示每月第 3 个星期六</span></div>
                </div>
                <div class="cron-help-footer">
                    注意：日和星期字段通常需要一个使用 ? 表示不指定。
                </div>
            </div>
        </template>

        <a-button type="text" size="small">
            <template #icon>
                <QuestionCircleOutlined />
            </template>
            帮助
        </a-button>
    </a-popover>
</template>

<script setup>
const cronHelpColumns = [
    {
        title: '字段',
        dataIndex: 'field',
        width: 70
    },
    {
        title: '允许值',
        dataIndex: 'range'
    },
    {
        title: '特殊字符',
        dataIndex: 'special'
    }
]

const cronHelpData = [
    { field: '秒', range: '0-59', special: '* , - /' },
    { field: '分钟', range: '0-59', special: '* , - /' },
    { field: '小时', range: '0-23', special: '* , - /' },
    { field: '日', range: '1-31', special: '* , - / ? L W' },
    { field: '月', range: '1-12', special: '* , - /' },
    { field: '星期', range: '1-7', special: '* , - / ? L #' },
    { field: '年', range: '1970-2999', special: '* , - /' }
]
</script>

<style scoped>
.cron-help {
    width: 360px;
    max-width: 80vw;
}

.cron-help-desc {
    color: #666;
    margin-bottom: 12px;
}

.cron-help-example {
    padding: 10px;
    background: #f5f5f5;
    border-radius: 6px;
    margin-bottom: 16px;
}

.cron-help-example-title,
.cron-help-title {
    font-weight: 600;
    margin-bottom: 8px;
}

.cron-help-example code {
    display: block;
    margin: 8px 0;
    color: #1677ff;
    font-size: 14px;
}

.cron-help-example-desc {
    color: #888;
    font-size: 12px;
}

.cron-help-special {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.cron-help-special > div {
    display: flex;
    align-items: center;
    gap: 12px;
}

.cron-help-special code {
    width: 24px;
    color: #1677ff;
    font-weight: 600;
}

.cron-help-special span {
    color: #666;
    font-size: 12px;
}

.cron-help-footer {
    margin-top: 16px;
    padding-top: 10px;
    border-top: 1px solid #eee;
    color: #fa8c16;
    font-size: 12px;
}
</style>
