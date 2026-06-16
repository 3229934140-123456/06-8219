import React, { useState } from 'react'
import { Tabs, Avatar, Dropdown, Card, Space, Typography, Badge, Select } from 'antd'
import {
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  FormOutlined,
  SwapOutlined,
  BellOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import TodoList from '../components/workbench/TodoList'
import DoneList from '../components/workbench/DoneList'
import MyInstances from '../components/workbench/MyInstances'

const { Title, Text } = Typography

interface User {
  id: string
  name: string
  role: string
  avatar?: string
}

const mockUsers: User[] = [
  { id: '1', name: '张三', role: '部门经理' },
  { id: '2', name: '李四', role: '财务主管' },
  { id: '3', name: '王五', role: '普通员工' },
]

const Workbench: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0])
  const [activeKey, setActiveKey] = useState('todo')

  const userMenuItems: MenuProps['items'] = mockUsers.map((user) => ({
    key: user.id,
    icon: <UserOutlined />,
    label: (
      <Space>
        <span>{user.name}</span>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {user.role}
        </Text>
      </Space>
    ),
    disabled: user.id === currentUser.id,
  }))

  const handleUserChange = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId)
    if (user) {
      setCurrentUser(user)
    }
  }

  const userMenu: MenuProps = {
    items: userMenuItems,
    onClick: ({ key }) => handleUserChange(key),
  }

  const items = [
    {
      key: 'todo',
      label: (
        <Space>
          <Badge count={3} size="small">
            <ClockCircleOutlined />
          </Badge>
          待办事项
        </Space>
      ),
      children: <TodoList />,
    },
    {
      key: 'done',
      label: (
        <Space>
          <CheckCircleOutlined />
          已办事项
        </Space>
      ),
      children: <DoneList />,
    },
    {
      key: 'mine',
      label: (
        <Space>
          <FormOutlined />
          我发起的流程
        </Space>
      ),
      children: <MyInstances />,
    },
  ]

  return (
    <div>
      <Card
        style={{ marginBottom: 16 }}
        styles={{ body: { padding: 16 } }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <Space size={16} wrap>
            <Avatar
              size={48}
              icon={<UserOutlined />}
              style={{ backgroundColor: '#1890ff' }}
            />
            <div>
              <Title level={4} style={{ margin: 0 }}>
                {currentUser.name}
              </Title>
              <Text type="secondary">{currentUser.role}</Text>
            </div>
          </Space>

          <Space size={16} wrap>
            <Select
              style={{ minWidth: 160 }}
              placeholder="切换用户"
              value={currentUser.id}
              onChange={handleUserChange}
              suffixIcon={<SwapOutlined />}
              options={mockUsers.map((u) => ({
                value: u.id,
                label: `${u.name} - ${u.role}`,
              }))}
            />
            <Dropdown menu={userMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer', padding: '4px 8px' }}>
                <BellOutlined style={{ fontSize: 18, color: '#666' }} />
              </Space>
            </Dropdown>
          </Space>
        </div>
      </Card>

      <Card styles={{ body: { padding: 0 } }}>
        <Tabs
          activeKey={activeKey}
          onChange={setActiveKey}
          items={items}
          size="large"
          style={{ padding: '0 16px' }}
          tabBarStyle={{
            marginBottom: 0,
            borderBottom: '1px solid #f0f0f0',
          }}
        />
      </Card>
    </div>
  )
}

export default Workbench
