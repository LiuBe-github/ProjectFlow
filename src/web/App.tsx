import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, App as AntApp, Button, theme } from 'antd';
import {
  PlusOutlined,
  AppstoreOutlined,
  SunOutlined,
  MoonOutlined,
  DesktopOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';
import ProjectListPage from './pages/ProjectListPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import { useState, type ReactNode } from 'react';
import ProjectFormModal from './components/ProjectFormModal';
import GlobalSearch, { useGlobalSearchOpen } from './components/GlobalSearch';
import { useThemeStore, type ThemeMode } from './stores/themeStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

const themeModes: { key: ThemeMode; icon: ReactNode; title: string }[] = [
  { key: 'light', icon: <SunOutlined />, title: '浅色' },
  { key: 'dark', icon: <MoonOutlined />, title: '深色' },
  { key: 'system', icon: <DesktopOutlined />, title: '系统' },
];

function ThemeSwitch() {
  const { mode, setMode } = useThemeStore();
  return (
    <div className="filter-capsules">
      {themeModes.map((m) => (
        <button
          key={m.key}
          title={m.title}
          aria-label={m.title}
          className={`filter-capsules__item ${mode === m.key ? 'filter-capsules__item--active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 10px' }}
          onClick={() => setMode(m.key)}
        >
          {m.icon}
        </button>
      ))}
    </div>
  );
}

function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formOpen, setFormOpen] = useState(false);

  const isDetailPage = location.pathname.startsWith('/projects/');

  return (
    <>
      <nav className="glass-nav">
        <div className="glass-nav-inner">
          <div className="glass-nav-logo" onClick={() => navigate('/')}>
            <span className="logo-icon">
              <AppstoreOutlined />
            </span>
            ProjectFlow
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="cm-search-trigger" onClick={() => useGlobalSearchOpen.getState().setOpen(true)}>
              <SearchOutlined />
              <span>搜索项目</span>
              <kbd>Ctrl K</kbd>
            </button>
            <ThemeSwitch />
            {!isDetailPage && (
              <Button
                type="primary"
                shape="round"
                icon={<PlusOutlined />}
                onClick={() => setFormOpen(true)}
                style={{ height: 36, fontSize: 13, fontWeight: 500, display: 'inline-flex' }}
              >
                新建项目
              </Button>
            )}
          </div>
        </div>
      </nav>
      <ProjectFormModal
        open={formOpen}
        project={null}
        onClose={() => setFormOpen(false)}
      />
      <GlobalSearch />
    </>
  );
}

export default function App() {
  const resolved = useThemeStore((s) => s.resolved);

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          algorithm: resolved === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#0071e3',
            borderRadius: 12,
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontSize: 14,
          },
          components: {
            Button: { borderRadius: 20, controlHeight: 40 },
            Input: { borderRadius: 10, controlHeight: 44 },
            Select: { borderRadius: 10, controlHeight: 44 },
            Modal: { borderRadius: 20 },
            Card: { borderRadiusLG: 20 },
            Tabs: { borderRadius: 20 },
          },
        }}
        locale={zhCN}
      >
        <AntApp>
          <BrowserRouter>
            <NavBar />
            <Routes>
              <Route path="/" element={<ProjectListPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
            </Routes>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
