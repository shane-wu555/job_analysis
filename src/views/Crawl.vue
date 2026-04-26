<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <div class="dash-card">
      <div class="form-header">
        <el-icon class="form-icon"><Download /></el-icon>
        <div>
          <div class="form-title">数据采集配置</div>
          <div class="form-sub">从 Remote OK 公开 API 抓取远程职位数据</div>
        </div>
      </div>

      <el-form :model="form" label-position="top" class="crawl-form" style="margin-top:24px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采集模式">
              <el-select v-model="form.mode" style="width:100%">
                <el-option value="all" label="全量采集（推荐）" />
                <el-option value="tags" label="标签分类采集" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大采集条数">
              <el-input-number
                v-model="form.max_jobs"
                :min="50"
                :max="5000"
                :step="50"
                style="width:100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="分类标签（仅标签模式生效，逗号分隔）">
          <el-input
            v-model="form.tags"
            type="textarea"
            :rows="3"
            placeholder="如：python,react,devops,data"
          />
          <div class="tips">标签越多，采集数据越丰富。全量模式忽略此字段。</div>
        </el-form-item>

        <div class="mode-tip">
          <el-alert
            :title="form.mode === 'all' ? '全量采集：遍历所有分类标签，合并去重，覆盖职位最广（速度较慢）。' : '标签采集：按下方指定标签分别请求，适合聚焦特定领域。'"
            type="info"
            show-icon
            :closable="false"
          />
        </div>

        <el-button
          type="primary"
          size="large"
          :loading="loading"
          style="width:100%; margin-top:20px; height:46px; font-size:15px"
          @click="handleCrawl"
        >
          {{ loading ? '采集中，请稍候...' : '开始采集数据' }}
        </el-button>
      </el-form>
    </div>

    <!-- 结果卡片 -->
    <div class="dash-card" style="margin-top:20px" v-if="result">
      <div class="result-header">
        <el-icon style="color:#34d399; font-size:22px"><CircleCheck /></el-icon>
        <span class="result-title">采集完成</span>
      </div>
      <el-descriptions :column="2" style="margin-top:14px" border>
        <el-descriptions-item label="采集条数">
          <el-tag type="success">{{ result.count }} 条</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="采集模式">{{ form.mode === 'all' ? '全量采集' : '标签采集' }}</el-descriptions-item>
      </el-descriptions>
      <el-divider />
      <div style="display:flex; gap:12px">
        <el-button type="success" @click="handleClean" :loading="cleaning">
          立即执行数据清洗
        </el-button>
        <el-button @click="$router.push('/charts')">查看图表</el-button>
      </div>
      <el-alert v-if="cleanMsg" :title="cleanMsg" type="success" show-icon style="margin-top:12px" :closable="false" />
    </div>

    <!-- 进度日志 -->
    <div class="dash-card log-card" style="margin-top:20px" v-if="loading">
      <div class="section-title">采集进度</div>
      <div class="log-box">
        <div v-for="(log, i) in logs" :key="i" class="log-line">
          <span class="log-time">{{ log.time }}</span>
          <span :class="['log-msg', log.type]">{{ log.msg }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Download, CircleCheck } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import api from '../api'

const form = ref({
  mode: 'all',
  max_jobs: 2000,
  tags: 'python,react,devops,data,machine-learning,nodejs,golang',
})

const loading = ref(false)
const cleaning = ref(false)
const result = ref(null)
const cleanMsg = ref('')
const logs = ref([])

function addLog(msg, type = 'info') {
  const now = new Date()
  const time = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`
  logs.value.push({ time, msg, type })
}

async function handleCrawl() {
  loading.value = true
  result.value = null
  cleanMsg.value = ''
  logs.value = []
  addLog('正在连接 Remote OK API...', 'info')
  addLog(`采集模式：${form.value.mode === 'all' ? '全量采集' : '标签采集'}, 最大条数：${form.value.max_jobs}`, 'info')

  try {
    addLog('开始抓取数据，请耐心等待...', 'warn')
    const { data } = await api.crawl({
      mode: form.value.mode,
      max_jobs: form.value.max_jobs,
      tags: form.value.tags,
    })
    addLog(data.message, 'success')
    result.value = data
    ElMessage.success(`采集完成：${data.count} 条`)
  } catch (err) {
    addLog('采集失败：' + (err.response?.data?.message || err.message), 'error')
    ElMessage.error('采集失败')
  } finally {
    loading.value = false
  }
}

async function handleClean() {
  cleaning.value = true
  cleanMsg.value = ''
  try {
    const { data } = await api.clean()
    cleanMsg.value = data.message
    ElMessage.success(data.message)
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '清洗失败')
  } finally {
    cleaning.value = false
  }
}
</script>

<style scoped>
.form-header { display: flex; align-items: center; gap: 14px; }
.form-icon { font-size: 32px; color: #38bdf8; }
.form-title { font-size: 16px; font-weight: 700; color: #f1f5f9; }
.form-sub { font-size: 13px; color: #64748b; margin-top: 3px; }

.crawl-form :deep(.el-form-item__label) {
  color: #94a3b8;
  font-size: 13px;
}
.crawl-form :deep(.el-input__wrapper),
.crawl-form :deep(.el-textarea__inner),
.crawl-form :deep(.el-select .el-input__wrapper) {
  background: #0f172a !important;
  border-color: #334155 !important;
  color: #e2e8f0 !important;
  box-shadow: none !important;
}
.crawl-form :deep(.el-input-number__wrapper) {
  background: #0f172a !important;
  border-color: #334155 !important;
}

.tips { font-size: 12px; color: #475569; margin-top: 6px; }

.result-header { display: flex; align-items: center; gap: 10px; }
.result-title { font-size: 16px; font-weight: 600; color: #34d399; }

.log-card .section-title { margin-bottom: 10px; }
.log-box {
  background: #0a1628;
  border-radius: 8px;
  padding: 14px;
  font-family: monospace;
  font-size: 13px;
  max-height: 200px;
  overflow-y: auto;
}
.log-line { display: flex; gap: 10px; margin-bottom: 4px; }
.log-time { color: #475569; flex-shrink: 0; }
.log-msg.info { color: #94a3b8; }
.log-msg.success { color: #34d399; }
.log-msg.warn { color: #fbbf24; }
.log-msg.error { color: #f87171; }
</style>
