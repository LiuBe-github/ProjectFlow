import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Select, App, Spin, Table } from 'antd';
import type { TableProps } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, FolderOpenOutlined, ProjectOutlined, TagsOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useProjects, useDeleteProject, useTags } from '../services/projects';
import { useProjectStore } from '../stores/projectStore';
import { PROJECT_STATUSES, STATUS_LABEL } from '../constants';
import ProjectFormModal from '../components/ProjectFormModal';
import ProjectCalendar from '../components/ProjectCalendar';
import TagManagerModal from '../components/TagManagerModal';
import type { ProjectDTO } from '@shared/types';

export default function ProjectListPage() {
  const navigate = useNavigate();
  const { filter, setFilter } = useProjectStore();
  const { data: projects = [], isLoading } = useProjects(filter);
  const deleteProject = useDeleteProject();
  const { data: tags = [] } = useTags();
  const { modal } = App.useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDTO | null>(null);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);

  const handleDelete = (e: React.MouseEvent, project: ProjectDTO) => {
    e.stopPropagation();
    modal.confirm({
      title: '确认删除',
      content: `确认要删除项目「${project.name}」吗？删除后不可恢复。`,
      okType: 'danger',
      okButtonProps: { shape: 'round' },
      cancelButtonProps: { shape: 'round' },
      onOk: () => deleteProject.mutate(project.id),
    });
  };

  const handleEdit = (e: React.MouseEvent, project: ProjectDTO) => {
    e.stopPropagation();
    setEditingProject(project);
    setFormOpen(true);
  };

  const statusFilterOptions = [
    { value: '', label: '全部' },
    ...PROJECT_STATUSES.map((s) => ({ value: s.value, label: s.label })),
  ];

  const renderPath = (project: ProjectDTO) => (
    <>
      <FolderOpenOutlined
        style={{ fontSize: 12, color: project.pathExists ? 'var(--color-text-tertiary)' : 'var(--color-danger)', marginRight: 6 }}
      />
      <span className={`project-table__path ${!project.pathExists ? 'project-table__path--invalid' : ''}`}>
        {!project.pathExists ? '路径已失效 · ' : ''}{project.localPath}
      </span>
    </>
  );

  const columns: TableProps<ProjectDTO>['columns'] = useMemo(() => [
    {
      title: '名称',
      key: 'name',
      render: (_, p) => <span className="project-table__name">{p.name}</span>,
    },
    {
      title: '状态',
      key: 'status',
      width: 110,
      render: (_, p) => (
        <span className={`status-badge status-badge--${p.status}`}>
          {STATUS_LABEL[p.status] || p.status}
        </span>
      ),
    },
    {
      title: '标签',
      key: 'tags',
      width: 220,
      render: (_, p) => (
        <div className="project-table__tags">
          {p.tags.length === 0
            ? <span style={{ color: 'var(--color-text-tertiary)', fontSize: 12 }}>—</span>
            : p.tags.slice(0, 3).map((t) => (
                <span key={t.id} className="project-card__tag">{t.name}</span>
              ))}
          {p.tags.length > 3 && (
            <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>+{p.tags.length - 3}</span>
          )}
        </div>
      ),
    },
    {
      title: '本地路径',
      key: 'localPath',
      width: 260,
      render: (_, p) => renderPath(p),
    },
    {
      title: '开始时间',
      key: 'startDate',
      width: 120,
      render: (_, p) => (
        <span className="project-table__time">{dayjs(p.startDate).format('YYYY-MM-DD')}</span>
      ),
    },
    {
      title: '预期结束',
      key: 'dueDate',
      width: 120,
      render: (_, p) => (
        <span className="project-table__time">{p.dueDate ? dayjs(p.dueDate).format('YYYY-MM-DD') : '—'}</span>
      ),
    },
    {
      title: '更新时间',
      key: 'updatedAt',
      width: 140,
      render: (_, p) => (
        <span className="project-table__time">{dayjs(p.updatedAt).format('YYYY-MM-DD')}</span>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 90,
      render: (_, p) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            className="apple-btn apple-btn--secondary"
            style={{ width: 28, height: 28, padding: 0, borderRadius: 999, fontSize: 13 }}
            onClick={(e) => handleEdit(e, p)}
          >
            <EditOutlined />
          </button>
          <button
            className="apple-btn apple-btn--danger"
            style={{ width: 28, height: 28, padding: 0, borderRadius: 999, fontSize: 13 }}
            onClick={(e) => handleDelete(e, p)}
          >
            <DeleteOutlined />
          </button>
        </div>
      ),
    },
  ], []);

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title-gradient">项目</h1>
        <div style={{ color: 'var(--color-text-secondary)', marginTop: 6, fontSize: 14 }}>
          集中管理本地项目的进度、时间线与开发上下文
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="filter-capsules">
          {statusFilterOptions.map((opt) => (
            <button
              key={opt.value}
              className={`filter-capsules__item ${(filter.status || '') === opt.value ? 'filter-capsules__item--active' : ''}`}
              onClick={() => setFilter({ status: opt.value || undefined })}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Select
          placeholder="标签筛选"
          allowClear
          style={{ width: 150, height: 34 }}
          value={filter.tag || undefined}
          onChange={(v) => setFilter({ tag: v || undefined })}
          options={tags.map((t) => ({ value: t.name, label: t.name }))}
        />

        <Button
          shape="round"
          icon={<TagsOutlined />}
          onClick={() => setTagManagerOpen(true)}
          style={{ height: 34 }}
        >
          管理标签
        </Button>

        <div className="apple-search" style={{ width: 220 }}>
          <SearchOutlined className="apple-search__icon" />
          <input
            placeholder="搜索项目..."
            value={filter.keyword || ''}
            onChange={(e) => setFilter({ keyword: e.target.value || undefined })}
          />
        </div>

        <div style={{ flex: 1 }} />

        <Button
          type="primary"
          shape="round"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
          style={{ height: 36, fontWeight: 500 }}
        >
          新建项目
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <Spin size="large" />
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <ProjectOutlined className="empty-state__icon" />
          <div className="empty-state__text">暂无项目，点击「新建项目」开始</div>
          <Button
            type="primary"
            shape="round"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingProject(null);
              setFormOpen(true);
            }}
            style={{ height: 40, fontWeight: 500 }}
          >
            新建项目
          </Button>
        </div>
      ) : (
        <>
          {/* 卡片视图 */}
          <section className="view-section">
            <h2 className="view-section__title">项目概览</h2>
            <div className="project-grid">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="project-card"
                  onClick={() => navigate(`/projects/${p.id}`)}
                >
                  <div className="project-card__header">
                    <span className="project-card__name">{p.name}</span>
                    <span className={`status-badge status-badge--${p.status}`}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                  </div>
                  {p.description && <div className="project-card__desc">{p.description}</div>}
                  <div className="project-card__tags">
                    {p.techStack.map((t, i) => (
                      <span key={i} className="project-card__tech">{t}</span>
                    ))}
                    {p.tags.map((t) => (
                      <span key={t.id} className="project-card__tag">{t.name}</span>
                    ))}
                  </div>
                  <div className={`project-card__path ${!p.pathExists ? 'project-card__path--invalid' : ''}`}>
                    {!p.pathExists ? '路径已失效 · ' : ''}{p.localPath}
                  </div>
                  <div className="project-card__meta">
                    {dayjs(p.startDate).format('YYYY-MM-DD')}
                    {p.dueDate ? `  →  ${dayjs(p.dueDate).format('YYYY-MM-DD')}` : ''}
                  </div>
                  <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                    <button
                      className="apple-btn apple-btn--secondary"
                      style={{ width: 28, height: 28, padding: 0, borderRadius: 999, fontSize: 13 }}
                      onClick={(e) => handleEdit(e, p)}
                    >
                      <EditOutlined />
                    </button>
                    <button
                      className="apple-btn apple-btn--danger"
                      style={{ width: 28, height: 28, padding: 0, borderRadius: 999, fontSize: 13 }}
                      onClick={(e) => handleDelete(e, p)}
                    >
                      <DeleteOutlined />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 表格视图 */}
          <section className="view-section">
            <h2 className="view-section__title">表格视图</h2>
            <div className="project-table-card">
              <Table<ProjectDTO>
                rowKey="id"
                columns={columns}
                dataSource={projects}
                pagination={false}
                onRow={(record) => ({
                  onClick: () => navigate(`/projects/${record.id}`),
                })}
              />
            </div>
          </section>

          {/* 日历视图 */}
          <section className="view-section">
            <h2 className="view-section__title">日历视图</h2>
            <ProjectCalendar projects={projects} />
          </section>
        </>
      )}

      <ProjectFormModal
        open={formOpen}
        project={editingProject}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
        }}
      />

      <TagManagerModal open={tagManagerOpen} onClose={() => setTagManagerOpen(false)} />
    </div>
  );
}