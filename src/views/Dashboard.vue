<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <!-- 统计卡片行 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="card in statCards" :key="card.label">
        <div class="dash-card stat-card">
          <div class="stat-icon" :style="{ background: card.iconBg }">
            <el-icon :size="22"><component :is="card.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 流程步骤 -->
    <div class="dash-card step-card" style="margin-top:20px">
      <div class="section-title">数据处理流程</div>
      <el-steps :active="pipelineStep" align-center finish-status="success" style="margin-top:18px">
        <el-step title="数据采集" description="从 Remote OK API 抓取职位数据" />
        <el-step title="数据清洗" description="去重、标准化、字段补全" />
        <el-step title="分析生成" description="统计分析，生成可视化数据" />
        <el-step title="可视化展示" description="多维度图表可视化" />
      </el-steps>
    </div>

    <!-- 快捷操作 -->
    <el-row :gutter="20" style="margin-top:20px">
      <el-col :span="12">
        <div class="dash-card">
          <div class="section-title">快捷操作</div>
          <div class="quick-actions">
            <el-button type="primary" @click="$router.push('/crawl')" :icon="Download">
              开始采集数据
            </el-button>
            <el-button type="success" @click="handleClean" :loading="cleaning" :icon="Refresh">
              一键清洗数据
            </el-button>
            <el-button type="warning" @click="$router.push('/charts')" :icon="PieChart">
              查看图表
            </el-button>
            <el-button type="info" @click="$router.push('/report')" :icon="Document">
              分析报告
            </el-button>
          </div>
          <el-alert v-if="actionMsg" :title="actionMsg" :type="actionType" show-icon style="margin-top:14px" />
        </div>
      </el-col>
      <el-col :span="12">
        <div class="dash-card">
          <div class="section-title">数据状态</div>
          <div class="status-list">
            <div class="status-row">
              <span>原始数据</span>
              <el-tag :type="status.has_raw ? 'success' : 'info'" effect="dark" size="small">
                {{ status.has_raw ? `已就绪 (${status.raw_count} 条)` : '未采集' }}
              </el-tag>
            </div>
            <div class="status-row">
              <span>清洗数据</span>
              <el-tag :type="status.has_clean ? 'success' : 'info'" effect="dark" size="small">
                {{ status.has_clean ? `已就绪 (${status.clean_count} 条)` : '未处理' }}
              </el-tag>
            </div>
            <div class="status-row">
              <span>后端服务</span>
              <el-tag type="success" effect="dark" size="small">运行中 :5000</el-tag>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Download, Refresh, PieChart, Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import api from '../api'

const status = ref({ has_raw: false, has_clean: false, raw_count: 0, clean_count: 0 })
const cleaning = ref(false)
const actionMsg = ref('')
const actionType = ref('success')

const pipelineStep = computed(() => {
  if (status.value.has_clean) return 3
  if (status.value.has_raw) return 1
  return 0
})

const statCards = computed(() => [
  {
    label: '原始数据',
    value: status.value.raw_count || '—',
    icon: 'Files',
    iconBg: 'rgba(56,189,248,0.15)',
  },
  {
    label: '有效数据',
    value: status.value.clean_count || '—',
    icon: 'DataLine',
    iconBg: 'rgba(52,211,153,0.15)',
  },
  {
    label: '数据来源',
    value: 'Remote OK',
    icon: 'Monitor',
    iconBg: 'rgba(251,191,36,0.15)',
  },
  {
    label: '系统状态',
    value: '运行中',
    icon: 'CircleCheck',
    iconBg: 'rgba(167,139,250,0.15)',
  },
])

async function loadStatus() {
  try {
    const { data } = await api.getStatus()
    status.value = data
  } catch {
    ElMessage.error('无法连接后端，请确认 Flask 服务已启动')
  }
}

async function handleClean() {
  cleaning.value = true
  actionMsg.value = ''
  try {
    const { data } = await api.clean()
    actionMsg.value = data.message
    actionType.value = 'success'
    await loadStatus()
  } catch (err) {
    actionMsg.value = err.response?.data?.message || '清洗失败，请先采集数据'
    actionType.value = 'error'
  } finally {
    cleaning.value = false
  }
}

onMounted(loadStatus)
</script>

<style scoped>
.stat-row .stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e2e8f0;
  flex-shrink: 0;
}
.stat-info { flex: 1; }
.stat-value { font-size: 22px; font-weight: 700; color: #f1f5f9; }
.stat-label { font-size: 12px; color: #64748b; margin-top: 2px; }

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.status-list { margin-top: 14px; display: flex; flex-direction: column; gap: 12px; }
.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  color: #94a3b8;
}

.step-card .el-step__title { color: #e2e8f0 !important; }
</style>
