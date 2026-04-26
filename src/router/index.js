import { createRouter, createWebHashHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Crawl from '../views/Crawl.vue'
import Charts from '../views/Charts.vue'
import Report from '../views/Report.vue'

const routes = [
  { path: '/', name: 'Dashboard', component: Dashboard },
  { path: '/crawl', name: 'Crawl', component: Crawl },
  { path: '/charts', name: 'Charts', component: Charts },
  { path: '/report', name: 'Report', component: Report },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
})
