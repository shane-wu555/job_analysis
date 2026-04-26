<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <!-- 顶部 -->
    <div class="dash-card toolbar" style="margin-bottom:20px">
      <div class="toolbar-left">
        <el-icon style="color:#38bdf8; font-size:20px"><Document /></el-icon>
        <span class="toolbar-title">数据分析报告</span>
      </div>
      <el-button type="primary" :loading="loading" @click="loadReport" :icon="Refresh">
        重新生成
      </el-button>
    </div>

    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" style="margin-bottom:20px" />

    <div v-if="loading" class="loading-wrap">
      <el-skeleton :rows="8" animated />
    </div>

    <template v-else-if="stats">
      <!-- 核心统计卡片 -->
      <el-row :gutter="16" style="margin-bottom:20px">
        <el-col :span="6">
          <div class="dash-card kpi-card">
            <div class="kpi-value" style="color:#38bdf8">{{ stats.total.toLocaleString() }}</div>
            <div class="kpi-label">有效职位数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dash-card kpi-card">
            <div class="kpi-value" style="color:#34d399">{{ stats.paid_count.toLocaleString() }}</div>
            <div class="kpi-label">披露薪资职位</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dash-card kpi-card">
            <div class="kpi-value" style="color:#fbbf24">
              ${{ stats.avg_salary ? (stats.avg_salary / 1000).toFixed(1) + 'k' : 'N/A' }}
            </div>
            <div class="kpi-label">平均年薪（USD）</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dash-card kpi-card">
            <div class="kpi-value" style="color:#a78bfa">
              {{ stats.paid_count && stats.total ? ((stats.paid_count / stats.total) * 100).toFixed(1) + '%' : 'N/A' }}
            </div>
            <div class="kpi-label">薪资披露率</div>
          </div>
        </el-col>
      </el-row>

      <!-- 热门类别 & 热门标签 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="12">
          <div class="dash-card">
            <div class="section-title">Top 5 岗位类别</div>
            <div class="tag-list" style="margin-top:12px">
              <el-tag
                v-for="(cat, i) in stats.top_categories"
                :key="cat"
                :color="tagColors[i % tagColors.length]"
                style="color:#f1f5f9; border:none; margin:4px 4px 4px 0; font-size:13px"
                size="large"
              >{{ cat }}</el-tag>
            </div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="dash-card">
            <div class="section-title">Top 10 热门技能</div>
            <div class="tag-list" style="margin-top:12px">
              <el-tag
                v-for="(tag, i) in stats.top_tags"
                :key="tag"
                :color="tagColors[(i + 3) % tagColors.length]"
                style="color:#f1f5f9; border:none; margin:4px 4px 4px 0; font-size:13px"
                size="large"
              >{{ tag }}</el-tag>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 文字分析报告 -->
      <div class="dash-card">
        <div class="section-title">完整分析结论</div>
        <div class="report-text">
          <pre>{{ summary }}</pre>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Document, Refresh } from '@element-plus/icons-vue'
import api from '../api'

const loading = ref(false)
const error = ref('')
const summary = ref('')
const stats = ref(null)

const tagColors = [
  '#0ea5e9', '#0891b2', '#059669', '#d97706',
  '#7c3aed', '#db2777', '#dc2626', '#16a34a', '#ca8a04', '#6d28d9',
]

async function loadReport() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await api.analyze()
    summary.value = data.summary
    stats.value = data.stats
  } catch (err) {
    error.value = err.response?.data?.message || '生成失败，请先完成数据采集和清洗'
  } finally {
    loading.value = false
  }
}

onMounted(loadReport)
</script>

<style scoped>
.toolbar { display: flex; align-items: center; justify-content: space-between; }
.toolbar-left { display: flex; align-items: center; gap: 10px; }
.toolbar-title { font-size: 16px; font-weight: 600; color: #f1f5f9; }

.kpi-card { text-align: center; padding: 20px; }
.kpi-value { font-size: 28px; font-weight: 800; }
.kpi-label { font-size: 12px; color: #64748b; margin-top: 6px; }

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.3px;
}

.report-text {
  margin-top: 16px;
  background: #0a1628;
  border-radius: 8px;
  padding: 20px;
}
.report-text pre {
  font-family: 'PingFang SC', 'Microsoft YaHei', monospace;
  font-size: 13px;
  line-height: 1.9;
  color: #94a3b8;
  white-space: pre-wrap;
  word-break: break-word;
}

.loading-wrap { padding: 40px 0; }
</style>
