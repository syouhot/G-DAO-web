import { lazy } from 'react'

// 懒加载页面组件
const Home = lazy(() => import('../pages/Home'))
const About = lazy(() => import('../pages/About'))
const Shop = lazy(() => import('../pages/Shop'))
const My = lazy(() => import('../pages/My'))
const Club = lazy(() => import('../pages/Club'))
const Assets = lazy(() => import('../pages/Assets'))

// 路由配置
export const routes = [
  {
    path: '/',
    element: Assets,
    title: '资产',
    exact: true,
    useNewLayout: true // 新增页面使用新布局
  },
  {
    path: '/home',
    element: Home,
    title: '首页',
    exact: true,
    useNewLayout: false // 原有页面使用旧布局
  },
  {
    path: '/about',
    element: About,
    title: '关于我们',
    exact: true,
    useNewLayout: false // 原有页面使用旧布局
  },
  {
    path: '/shop',
    element: Shop,
    title: '商城',
    exact: true,
    useNewLayout: true // 新增页面使用新布局
  },
  {
    path: '/my',
    element: My,
    title: '我的',
    exact: true,
    useNewLayout: true // 新增页面使用新布局
  },
  {
    path: '/club',
    element: Club,
    title: '俱乐部',
    exact: true,
    useNewLayout: true // 新增页面使用新布局
  },
  {
    path: '/assets',
    element: Assets,
    title: '资产',
    exact: true,
    useNewLayout: true // 新增页面使用新布局
  }
]

// 路由类型定义
export interface RouteConfig {
  path: string
  element: React.LazyExoticComponent<React.ComponentType<any>>
  title: string
  exact?: boolean
  useNewLayout?: boolean // 新增字段，标识是否使用新布局
}
