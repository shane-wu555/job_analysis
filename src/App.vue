<template>
  <el-container class="layout-wrap">
    <!-- 侧边栏 -->
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <el-icon class="logo-icon"><DataAnalysis /></el-icon>
        <span class="logo-text">远程招聘分析</span>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="#0f172a"
        text-color="#94a3b8"
        active-text-color="#38bdf8"
        class="side-menu"
      >
        <el-menu-item index="/">
          <el-icon><Odometer /></el-icon>
          <span>数据概览</span>
        </el-menu-item>
        <el-menu-item index="/crawl">
          <el-icon><Download /></el-icon>
          <span>数据采集</span>
        </el-menu-item>
        <el-menu-item index="/charts">
          <el-icon><PieChart /></el-icon>
          <span>可视化图表</span>
        </el-menu-item>
        <el-menu-item index="/report">
          <el-icon><Document /></el-icon>
          <span>分析报告</span>
        </el-menu-item>
      </el-menu>
      <div class="sidebar-footer">
        <el-icon><Connection /></el-icon>
        <span>Remote OK · 2026</span>
      </div>
    </el-aside>

    <!-- 主内容区 -->
    <el-container>
      <el-header class="topbar">
        <div class="topbar-left">
          <span class="page-title">{{ pageTitle }}</span>
        </div>
        <div class="topbar-right">
          <el-tag type="success" size="small" effect="dark">系统运行中</el-tag>
          <span class="api-url">API: 127.0.0.1:5000</span>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const titleMap = {
  '/': '数据概览 Dashboard',
  '/crawl': '数据采集 Crawl',
  '/charts': '可视化图表 Charts',
  '/report': '分析报告 Report',
}
const pageTitle = computed(() => titleMap[route.path] || '远程招聘数据分析')
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: #0f172a;
  color: #e2e8f0;
}

.layout-wrap {
  min-height: 100vh;
}

.sidebar {
  background: #0f172a;
  border-right: 1px solid #1e293b;
  display: flex;
  flex-direction: column;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 22px 20px 18px;
  border-bottom: 1px solid #1e293b;
}
.logo-icon { font-size: 26px; color: #38bdf8; }
.logo-text {
  font-size: 15px;
  font-weight: 700;
  color: #f1f5f9;
  letter-spacing: 0.5px;
}

.side-menu { border-right: none !important; flex: 1; padding-top: 8px; }
.side-menu .el-menu-item {
  height: 48px;
  line-height: 48px;
  margin: 2px 10px;
  border-radius: 8px;
  font-size: 14px;
}
.side-menu .el-menu-item:hover {
  background: #1e293b !important;
  color: #e2e8f0 !important;
}
.side-menu .el-menu-item.is-active {
  background: linear-gradient(90deg, #0ea5e91a, #38bdf81a) !important;
  color: #38bdf8 !important;
  border-left: 3px solid #38bdf8;
}

.sidebar-footer {
  padding: 16px 20px;
  font-size: 12px;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 6px;
  border-top: 1px solid #1e293b;
}

.topbar {
  background: #0f172a;
  border-bottom: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  height: 60px;
}
.page-title { font-size: 17px; font-weight: 600; color: #f1f5f9; }
.topbar-right { display: flex; align-items: center; gap: 14px; }
.api-url { font-size: 12px; color: #475569; font-family: monospace; }

.main-content {
  background: #0f172a;
  padding: 28px;
  min-height: calc(100vh - 60px);
}

.dash-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 24px;
  transition: border-color 0.2s;
}
.dash-card:hover { border-color: #38bdf840; }

.chart-box { width: 100%; height: 360px; }
</style>

