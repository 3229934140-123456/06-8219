import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  ProjectOutlined,
} from '@ant-design/icons'
import { Link, useLocation } from 'react-router-dom'
import DesignerList from './pages/DesignerList'
import Designer from './pages/Designer'
import Workbench from './pages/Workbench'
import InstanceDetail from './pages/InstanceDetail'

const { Header, Content, Sider } = Layout

const App: React.FC = () => {
  const location = useLocation()

  const selectedKey = location.pathname.startsWith('/designer')
    ? '/designer'
    : location.pathname

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={200} theme="dark">
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          工作流平台
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={[
            {
              key: '/',
              icon: <DashboardOutlined />,
              label: <Link to="/">工作台</Link>,
            },
            {
              key: '/designer',
              icon: <ProjectOutlined />,
              label: <Link to="/designer">流程设计器</Link>,
            },
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px' }} />
        <Content style={{ margin: 24, padding: 24, background: '#fff', minHeight: 280 }}>
          <Routes>
            <Route path="/" element={<Workbench />} />
            <Route path="/designer" element={<DesignerList />} />
            <Route path="/designer/:id" element={<Designer />} />
            <Route path="/instance/:id" element={<InstanceDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
