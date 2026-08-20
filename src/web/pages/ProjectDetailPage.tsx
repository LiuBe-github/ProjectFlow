import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, App, Spin } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  FolderOpenOutlined,
  WarningOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useProject, useDeleteProject } from '../services/projects';
import { STATUS_LABEL } from '../constants';
import ProjectFormModal from '../components/ProjectFormModal';
import TaskBoard from '../components/TaskBoard';
import GitInfoTab from '../components/GitInfoTab';
import NotesTab from '../components/NotesTab';
import LinksTab from '../components/LinksTab';

const tabItems = [
  { key: 'tasks', label: '任务' },
  { key: 'git', label: 'Git 信息' },
  { key: 'notes', label: '笔记' },
  { key: 'links', label: '链接' },
] as const;

function gitHost(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch {
    return url;
  }
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = Number(id);
  const { data: project, isLoading } = useProject(projectId);
  const deleteProject = useDeleteProject();
  const { modal } = App.useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('tasks');

  const handleDelete = () => {
    modal.confirm({
      title: '确认删除',
      content: `确认要删除项目「${project?.name}」吗？删除后不可恢复。`,
      okType: 'danger',
      okButtonProps: { shape: 'round' },
      cancelButtonProps: { shape: 'round' },
      onOk: async () => {
        await deleteProject.mutateAsync(projectId);
        navigate('/');
      },
    });
  };

  if (isLoading) return <div style={{ textAlign: 'center', padding: 120 }}><Spin size="large" /></div>;
  if (!project) return <div className="page-container"><div className="empty-state"><div className="empty-state__text">项目不存在</div></div></div>;

  return (
    <div className="page-container">
      {/* Breadcrumb */}
      <div className="apple-breadcrumb">
        <a onClick={() => navigate('/')}>项目</a>
        <span className="apple-breadcrumb__separator">/</span>
        <span className="apple-breadcrumb__current">{project.name}</span>
      </div>

      {/* Hero Section */}
      <div className="hero-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="hero-section__name">{project.name}</h1>
            <div className="hero-section__meta">
              <span className={`status-badge status-badge--${project.status}`}>
                {STATUS_LABEL[project.status] || project.status}
              </span>
              {project.techStack && project.techStack.length > 0 && (
                <>
                  {project.techStack.map((tech, i) => (
                    <span key={i} className="project-card__tech">{tech}</span>
                  ))}
                </>
              )}
              {project.tags.map((t) => (
                <span key={t.id} className="project-card__tag">{t.name}</span>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10, fontSize: 13, color: 'var(--color-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FolderOpenOutlined style={{ fontSize: 13, flexShrink: 0 }} />
                <span style={{ fontFamily: "'SFMono-Regular', Consolas, monospace", fontSize: 12 }}>
                  {project.localPath}
                </span>
              </div>
              {project.gitRepoUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LinkOutlined style={{ fontSize: 13, flexShrink: 0 }} />
                  <a
                    href={project.gitRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {gitHost(project.gitRepoUrl)}
                  </a>
                </div>
              )}
            </div>
            {!project.pathExists && (
              <div className="hero-section__warning">
                <WarningOutlined /> 路径已失效
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <Button
              shape="round"
              icon={<EditOutlined />}
              onClick={() => setFormOpen(true)}
              style={{ fontWeight: 500 }}
            >
              编辑
            </Button>
            <Button
              shape="round"
              danger
              icon={<DeleteOutlined />}
              onClick={handleDelete}
              style={{ fontWeight: 500 }}
            >
              删除
            </Button>
          </div>
        </div>
      </div>

      {/* Tab Capsule Group */}
      <div style={{ marginBottom: 20 }}>
        <div className="tab-capsules">
          {tabItems.map((tab) => (
            <button
              key={tab.key}
              className={`tab-capsules__item ${activeTab === tab.key ? 'tab-capsules__item--active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="content-card">
        {activeTab === 'tasks' && <TaskBoard projectId={projectId} />}
        {activeTab === 'git' && <GitInfoTab projectId={projectId} pathExists={project.pathExists} isGitRepo={project.isGitRepo} />}
        {activeTab === 'notes' && <NotesTab projectId={projectId} />}
        {activeTab === 'links' && <LinksTab projectId={projectId} />}
      </div>

      <ProjectFormModal
        open={formOpen}
        project={project}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
