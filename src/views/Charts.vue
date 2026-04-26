<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div>
    <!-- 顶部操作栏 -->
    <div class="dash-card toolbar" style="margin-bottom:20px">
      <div class="toolbar-left">
        <el-icon style="color:#38bdf8; font-size:20px"><PieChart /></el-icon>
        <span class="toolbar-title">可视化图表</span>
        <el-tag type="info" size="small" v-if="lastUpdated">{{ lastUpdated }}</el-tag>
      </div>
      <el-button type="primary" :loading="loading" @click="loadData" :icon="Refresh">
        刷新数据
      </el-button>
    </div>

    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" style="margin-bottom:20px" />

    <div v-if="loading" class="loading-wrap">
      <el-skeleton :rows="6" animated />
    </div>

    <template v-else-if="data">
      <!-- 第一行: 类别分布 + 热门岗位 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="14">
          <div class="dash-card">
            <div class="chart-title">岗位类别分布 Top 12</div>
            <div id="catBarChart" class="chart-box"></div>
          </div>
        </el-col>
        <el-col :span="10">
          <div class="dash-card">
            <div class="chart-title">地区限制分布</div>
            <div id="locPieChart" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第二行: 薪资区间 + 各类别平均薪资 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="12">
          <div class="dash-card">
            <div class="chart-title">薪资区间分布</div>
            <div id="salBucketChart" class="chart-box"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="dash-card">
            <div class="chart-title">各类别平均薪资（USD/年）</div>
            <div id="avgSalChart" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第三行: 技能词云 + 热门公司 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="14">
          <div class="dash-card">
            <div class="chart-title">高频技能标签 Top 30</div>
            <div id="tagCloudChart" class="chart-box"></div>
          </div>
        </el-col>
        <el-col :span="10">
          <div class="dash-card">
            <div class="chart-title">热门公司 Top 10</div>
            <div id="companyBarChart" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第四行: 热门岗位 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="24">
          <div class="dash-card">
            <div class="chart-title">热门岗位 Top 15</div>
            <div id="topJobsChart" style="width:100%; height:300px"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第五行: 月度发布趋势（全宽） -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="24">
          <div class="dash-card">
            <div class="chart-title">职位发布量月度趋势</div>
            <div id="monthlyTrendChart" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第六行: 薪资披露比例 + 各岗位薪资气泡图 -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="7">
          <div class="dash-card">
            <div class="chart-title">薪资披露比例</div>
            <div id="salCoverageChart" class="chart-box"></div>
          </div>
        </el-col>
        <el-col :span="17">
          <div class="dash-card">
            <div class="chart-title">各岗位类别：数量 vs 平均薪资气泡图</div>
            <div id="salBubbleChart" class="chart-box"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第七行: 各地区岗位类别堆叠条形（全宽） -->
      <el-row :gutter="20" style="margin-bottom:20px">
        <el-col :span="24">
          <div class="dash-card">
            <div class="chart-title">各地区岗位类别构成（堆叠条形图）</div>
            <div id="locCatStackedChart" style="width:100%; height:380px"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 第八行: 技能标签共现热力图（全宽） -->
      <el-row :gutter="20">
        <el-col :span="24">
          <div class="dash-card">
            <div class="chart-title">技能标签共现矩阵 Top 12</div>
            <div id="tagCoocChart" style="width:100%; height:420px"></div>
          </div>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { PieChart, Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import api from '../api'

const loading = ref(false)
const error = ref('')
const data = ref(null)
const lastUpdated = ref('')
const CHART_IDS = [
  'catBarChart',
  'locPieChart',
  'salBucketChart',
  'avgSalChart',
  'tagCloudChart',
  'companyBarChart',
  'topJobsChart',
  'monthlyTrendChart',
  'salCoverageChart',
  'salBubbleChart',
  'locCatStackedChart',
  'tagCoocChart',
]

const charts = []

function handleResize() {
  charts.forEach((chart) => {
    if (chart && !chart.isDisposed()) {
      chart.resize()
    }
  })
}

const COLORS = ['#38bdf8','#34d399','#fbbf24','#a78bfa','#fb7185','#60a5fa','#4ade80','#f472b6','#facc15','#818cf8']
const AXIS_COLOR = '#475569'
const LABEL_COLOR = '#94a3b8'

function baseOpts() {
  return {
    backgroundColor: 'transparent',
    title: { show: false },
    tooltip: {
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
    },
    textStyle: { color: LABEL_COLOR },
  }
}

function clearCharts() {
  while (charts.length) {
    const instance = charts.pop()
    if (instance && !instance.isDisposed()) {
      instance.dispose()
    }
  }
}

function normalizeChartsData(payload) {
  return {
    category_distribution: payload?.category_distribution || [],
    location_distribution: payload?.location_distribution || [],
    salary_bucket_distribution: payload?.salary_bucket_distribution || [],
    avg_salary_by_category: payload?.avg_salary_by_category || [],
    tag_frequency: payload?.tag_frequency || [],
    top_companies: payload?.top_companies || [],
    top_jobs: payload?.top_jobs || [],
    monthly_trend: payload?.monthly_trend || [],
    salary_coverage: payload?.salary_coverage || {},
    location_category_matrix: payload?.location_category_matrix || {},
    tag_cooccurrence: payload?.tag_cooccurrence || {},
  }
}

function createChart(domId) {
  const dom = document.getElementById(domId)
  if (!dom) {
    throw new Error(`图表容器未就绪: ${domId}`)
  }
  const chart = echarts.init(dom)
  charts.push(chart)
  return chart
}

function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve)
    })
  })
}

async function waitForChartContainers(maxFrames = 30) {
  for (let i = 0; i < maxFrames; i += 1) {
    const allReady = CHART_IDS.every((id) => document.getElementById(id))
    if (allReady) return
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  throw new Error('图表容器加载超时，请刷新页面重试')
}

function initCatBar() {
  const items = data.value.category_distribution
  const chart = createChart('catBarChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 14, bottom: 40, top: 20, containLabel: true },
    xAxis: {
      type: 'category',
      data: items.map(d => d.category),
      axisLabel: { color: LABEL_COLOR, rotate: 30, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'bar',
      data: items.map((d, i) => ({
        value: d.count,
        itemStyle: { color: COLORS[i % COLORS.length], borderRadius: [4,4,0,0] },
      })),
      label: { show: true, position: 'top', color: LABEL_COLOR, fontSize: 11 },
    }],
  })
}

function initLocPie() {
  const items = data.value.location_distribution
  const chart = createChart('locPieChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    legend: { orient: 'vertical', right: 10, top: 'center', textStyle: { color: LABEL_COLOR, fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['38%', '65%'],
      center: ['38%', '50%'],
      data: items.map((d, i) => ({
        name: d.location,
        value: d.count,
        itemStyle: { color: COLORS[i % COLORS.length] },
      })),
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 13, color: '#f1f5f9' } },
    }],
  })
}

function initSalBucket() {
  const items = data.value.salary_bucket_distribution
  const chart = createChart('salBucketChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 14, bottom: 40, top: 20, containLabel: true },
    xAxis: {
      type: 'category',
      data: items.map(d => d.salary_bucket),
      axisLabel: { color: LABEL_COLOR, rotate: 20, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'bar',
      data: items.map((d) => ({
        value: d.count,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#38bdf8' },
            { offset: 1, color: '#0ea5e9' },
          ]),
          borderRadius: [4,4,0,0],
        },
      })),
    }],
  })
}

function initAvgSal() {
  const items = data.value.avg_salary_by_category.slice(0, 10)
  const chart = createChart('avgSalChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 50, bottom: 40, top: 10, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR, formatter: v => `$${(v/1000).toFixed(0)}k` },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    yAxis: {
      type: 'category',
      data: items.map(d => d.category).reverse(),
      axisLabel: { color: LABEL_COLOR, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    series: [{
      type: 'bar',
      data: items.map(d => d.salary_avg).reverse(),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
          { offset: 0, color: '#34d399' },
          { offset: 1, color: '#059669' },
        ]),
        borderRadius: [0,4,4,0],
      },
      label: { show: true, position: 'right', color: LABEL_COLOR, formatter: v => `$${(v.value/1000).toFixed(0)}k` },
    }],
  })
}

function initTagCloud() {
  const items = data.value.tag_frequency
  const chart = createChart('tagCloudChart')
  if (!chart) return
  // Fallback: 横向条形图展示标签频率
  chart.setOption({
    ...baseOpts(),
    grid: { left: 10, right: 10, bottom: 10, top: 10, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    yAxis: {
      type: 'category',
      data: items.slice(0, 20).map(d => d.tag).reverse(),
      axisLabel: { color: LABEL_COLOR, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    series: [{
      type: 'bar',
      data: items.slice(0, 20).map((d, i) => ({
        value: d.count,
        itemStyle: { color: COLORS[i % COLORS.length], borderRadius: [0,4,4,0] },
      })).reverse(),
      label: { show: true, position: 'right', color: LABEL_COLOR },
    }],
  })
}

function initCompanyBar() {
  const items = data.value.top_companies
  const chart = createChart('companyBarChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 10, right: 50, bottom: 10, top: 10, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    yAxis: {
      type: 'category',
      data: items.map(d => d.company).reverse(),
      axisLabel: { color: LABEL_COLOR, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    series: [{
      type: 'bar',
      data: items.map((d, i) => ({
        value: d.count,
        itemStyle: { color: COLORS[i % COLORS.length], borderRadius: [0,4,4,0] },
      })).reverse(),
      label: { show: true, position: 'right', color: LABEL_COLOR },
    }],
  })
}

function initTopJobs() {
  const items = data.value.top_jobs
  const chart = createChart('topJobsChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 14, bottom: 60, top: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: items.map(d => d.job_title),
      axisLabel: { color: LABEL_COLOR, rotate: 25, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'bar',
      data: items.map((d, i) => ({
        value: d.count,
        itemStyle: { color: COLORS[i % COLORS.length], borderRadius: [4,4,0,0] },
      })),
      label: { show: true, position: 'top', color: LABEL_COLOR, fontSize: 10 },
    }],
  })
}

// ── 图5：月度发布趋势折线图 ──────────────────────────────────────────────
function initMonthlyTrend() {
  const items = data.value.monthly_trend
  if (!items || items.length === 0) return
  const chart = createChart('monthlyTrendChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 30, bottom: 40, top: 20, containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
    },
    xAxis: {
      type: 'category',
      data: items.map(d => d.month),
      axisLabel: { color: LABEL_COLOR, rotate: 20, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'line',
      data: items.map(d => d.count),
      smooth: true,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: { color: '#38bdf8', width: 2.5 },
      itemStyle: { color: '#fb7185' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(56,189,248,0.3)' },
          { offset: 1, color: 'rgba(56,189,248,0.02)' },
        ]),
      },
      label: { show: true, position: 'top', color: LABEL_COLOR, fontSize: 10 },
    }],
  })
}

// ── 图6a：薪资披露比例环形图 ─────────────────────────────────────────────
function initSalCoverage() {
  const cov = data.value.salary_coverage
  if (!cov || (!cov.disclosed && !cov.undisclosed)) return
  const chart = createChart('salCoverageChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
      formatter: '{b}: {c}条 ({d}%)',
    },
    legend: { bottom: 10, textStyle: { color: LABEL_COLOR, fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['48%', '72%'],
      center: ['50%', '45%'],
      data: [
        { name: '已披露薪资', value: cov.disclosed, itemStyle: { color: '#38bdf8' } },
        { name: '未披露薪资', value: cov.undisclosed, itemStyle: { color: '#334155' } },
      ],
      label: { show: true, formatter: '{d}%', color: '#f1f5f9', fontSize: 12 },
      emphasis: { label: { fontSize: 14, fontWeight: 'bold' } },
    }],
  })
}

// ── 图6b：岗位类别 数量 vs 平均薪资 气泡图 ───────────────────────────────
function initSalBubble() {
  const catDist = data.value.category_distribution
  const salData = data.value.avg_salary_by_category
  if (!catDist.length || !salData.length) return
  const salMap = Object.fromEntries(salData.map(d => [d.category, d.salary_avg]))
  const bubbles = catDist
    .filter(d => salMap[d.category] > 0)
    .map((d, i) => ({
      name: d.category,
      value: [
        Math.round((salMap[d.category] || 0) / 1000),
        d.count,
        d.count,
      ],
      itemStyle: { color: COLORS[i % COLORS.length], opacity: 0.8 },
    }))

  const chart = createChart('salBubbleChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    grid: { left: 14, right: 30, bottom: 40, top: 10, containLabel: true },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
      formatter: p => `${p.data.name}<br/>平均年薪: $${p.data.value[0]}k<br/>岗位数: ${p.data.value[1]}`,
    },
    xAxis: {
      type: 'value',
      name: '平均年薪（千美元）',
      nameTextStyle: { color: LABEL_COLOR },
      axisLabel: { color: LABEL_COLOR, formatter: v => `$${v}k` },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    yAxis: {
      type: 'value',
      name: '岗位数量',
      nameTextStyle: { color: LABEL_COLOR },
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: [{
      type: 'scatter',
      data: bubbles,
      symbolSize: d => Math.max(18, Math.sqrt(d[2]) * 5),
      label: {
        show: true,
        formatter: p => p.data.name,
        color: '#f1f5f9',
        fontSize: 10,
        position: 'right',
      },
    }],
  })
}

// ── 图7：各地区岗位类别堆叠条形图 ──────────────────────────────────────
function initLocCatStacked() {
  const mat = data.value.location_category_matrix
  if (!mat.locations || !mat.categories) return
  const chart = createChart('locCatStackedChart')
  if (!chart) return
  chart.setOption({
    ...baseOpts(),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
    },
    legend: {
      top: 8,
      left: 10,
      textStyle: { color: LABEL_COLOR, fontSize: 11 },
      data: mat.categories,
    },
    grid: { left: 14, right: 14, bottom: 40, top: 48, containLabel: true },
    xAxis: {
      type: 'category',
      data: mat.locations,
      axisLabel: { color: LABEL_COLOR, rotate: 15, fontSize: 11 },
      axisLine: { lineStyle: { color: AXIS_COLOR } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: LABEL_COLOR },
      splitLine: { lineStyle: { color: '#1e293b' } },
    },
    series: mat.categories.map((cat, i) => ({
      name: cat,
      type: 'bar',
      stack: 'total',
      data: mat.data.map(row => row[i]),
      itemStyle: { color: COLORS[i % COLORS.length] },
      emphasis: { focus: 'series' },
    })),
  })
}

// ── 图8：技能标签共现热力图 ──────────────────────────────────────────────
function initTagCooc() {
  const cooc = data.value.tag_cooccurrence
  if (!cooc.tags || !cooc.matrix) return
  const chart = createChart('tagCoocChart')
  if (!chart) return
  const tags = cooc.tags
  const flatData = []
  cooc.matrix.forEach((row, ri) => {
    row.forEach((val, ci) => {
      if (ri !== ci) flatData.push([ci, ri, val])
    })
  })
  const maxVal = Math.max(...flatData.map(d => d[2]))

  chart.setOption({
    ...baseOpts(),
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0f172a',
      borderColor: '#334155',
      textStyle: { color: '#e2e8f0' },
      formatter: p => `${tags[p.data[1]]} & ${tags[p.data[0]]}<br/>共现次数: ${p.data[2]}`,
    },
    grid: { left: 80, right: 40, bottom: 80, top: 10, containLabel: false },
    xAxis: {
      type: 'category',
      data: tags,
      axisLabel: { color: LABEL_COLOR, rotate: 40, fontSize: 11 },
      splitArea: { show: true, areaStyle: { color: ['rgba(255,255,255,0.02)', 'transparent'] } },
    },
    yAxis: {
      type: 'category',
      data: tags,
      axisLabel: { color: LABEL_COLOR, fontSize: 11 },
      splitArea: { show: true, areaStyle: { color: ['rgba(255,255,255,0.02)', 'transparent'] } },
    },
    visualMap: {
      min: 0, max: maxVal,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: { color: ['#0f172a', '#0ea5e9', '#38bdf8'] },
      textStyle: { color: LABEL_COLOR },
    },
    series: [{
      type: 'heatmap',
      data: flatData,
      label: { show: true, color: '#f1f5f9', fontSize: 10 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } },
    }],
  })
}

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const { data: d } = await api.getChartsData()
    if (d?.success === false) {
      throw new Error(d.message || '后端返回图表数据失败')
    }

    data.value = normalizeChartsData(d)
    lastUpdated.value = `更新于 ${new Date().toLocaleTimeString()}`
    loading.value = false
    await nextTick()
    await waitForPaint()
    await waitForChartContainers()

    clearCharts()
    initCatBar()
    initLocPie()
    initSalBucket()
    initAvgSal()
    initTagCloud()
    initCompanyBar()
    initTopJobs()
    initMonthlyTrend()
    initSalCoverage()
    initSalBubble()
    initLocCatStacked()
    initTagCooc()
  } catch (err) {
    const backendMsg = err.response?.data?.message
    const localMsg = err.message
    error.value = backendMsg || localMsg || '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  loadData()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  clearCharts()
})
</script>

<style scoped>
.toolbar { display: flex; align-items: center; justify-content: space-between; }
.toolbar-left { display: flex; align-items: center; gap: 10px; }
.toolbar-title { font-size: 16px; font-weight: 600; color: #f1f5f9; }
.chart-title {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 12px;
  letter-spacing: 0.3px;
}
.loading-wrap { padding: 40px 0; }
</style>
