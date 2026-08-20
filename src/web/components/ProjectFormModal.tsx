import { useEffect, useMemo } from 'react';
import { Modal, Form, Input, Select, DatePicker } from 'antd';
import { FolderOpenOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useCreateProject, useUpdateProject, useProjects, useTags } from '../services/projects';
import { PROJECT_STATUSES, TAG_PRESETS } from '../constants';
import type { ProjectDTO } from '@shared/types';

const TECH_STACK_PRESETS = [
  // 语言
  'TypeScript',
  'JavaScript',
  'Python',
  'Go',
  'Rust',
  'Java',
  'Kotlin',
  'Swift',
  'C',
  'C++',
  'C#',
  '.NET',
  'PHP',
  'Ruby',
  'Dart',
  'Scala',
  'Zig',
  // 前端框架
  'React',
  'Vue',
  'Angular',
  'Svelte',
  'Next.js',
  'Nuxt',
  'Remix',
  'Astro',
  'Vite',
  'Tailwind CSS',
  'jQuery',
  // 后端框架
  'Node.js',
  'Express',
  'NestJS',
  'Fastify',
  'Django',
  'Flask',
  'FastAPI',
  'Spring Boot',
  'Laravel',
  'Rails',
  'Gin',
  'Axum',
  'GraphQL',
  'REST API',
  // 移动 / 桌面
  'Flutter',
  'React Native',
  'iOS',
  'Android',
  'Electron',
  'Tauri',
  'UniApp',
  '微信小程序',
  // 数据库
  'SQLite',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'Redis',
  'Elasticsearch',
  'SQL Server',
  // DevOps / 基础设施
  'Docker',
  'Docker Compose',
  'Kubernetes',
  'Nginx',
  'Git',
  'GitHub Actions',
  'Linux',
  'AWS',
  '阿里云',
  'Snowflake',
  // 机器学习 / 数据
  'PyTorch',
  'TensorFlow',
  'OpenCV',
  'scikit-learn',
  'LangChain',
  'Pandas',
  'NumPy',
  // 游戏
  'Unity',
  'Unreal Engine',
  'Godot',
  'Three.js',
  'WebGL',
];

interface Props {
  open: boolean;
  project?: ProjectDTO | null;
  onClose: () => void;
}

export default function ProjectFormModal({ open, project, onClose }: Props) {
  const [form] = Form.useForm();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const { data: allProjects = [] } = useProjects();
  const { data: existingTags = [] } = useTags();
  const isEdit = !!project;

  // Aggregated tech-stack history from all existing projects (deduplicated).
  const historyTechStack = useMemo(() => {
    const seen = new Set<string>();
    allProjects.forEach((p) => {
      (p.techStack || []).forEach((t) => {
        const name = t.trim();
        if (name) seen.add(name);
      });
    });
    return Array.from(seen);
  }, [allProjects]);

  const techStackOptions = useMemo(() => {
    const seen = new Set<string>();
    const names = [...TECH_STACK_PRESETS, ...historyTechStack];
    return names
      .filter((n) => (seen.has(n) ? false : (seen.add(n), true)))
      .map((n) => ({ value: n, label: n }));
  }, [historyTechStack]);

  // Tag options: presets merged with tag names already in use (deduplicated).
  // mode="tags" still lets the user type a brand-new tag.
  const tagOptions = useMemo(() => {
    const seen = new Set<string>();
    const names = [...TAG_PRESETS, ...existingTags.map((t) => t.name)];
    return names
      .filter((n) => (seen.has(n) ? false : (seen.add(n), true)))
      .map((n) => ({ value: n, label: n }));
  }, [existingTags]);

  useEffect(() => {
    if (open) {
      if (project) {
        form.setFieldsValue({
          name: project.name,
          localPath: project.localPath,
          status: project.status,
          startDate: dayjs(project.startDate),
          dueDate: project.dueDate ? dayjs(project.dueDate) : undefined,
          tagNames: project.tags.map((t) => t.name),
          techStack: project.techStack || [],
          gitRepoUrl: project.gitRepoUrl || '',
          description: project.description || '',
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ startDate: dayjs() });
      }
    }
  }, [open, project, form]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const start = values.startDate ? dayjs(values.startDate).startOf('day') : dayjs().startOf('day');
    const input = {
      name: values.name,
      localPath: values.localPath,
      status: values.status || 'developing',
      startDate: start.valueOf(),
      dueDate: values.dueDate ? dayjs(values.dueDate).startOf('day').valueOf() : null,
      tagNames: values.tagNames || [],
      techStack: values.techStack && values.techStack.length ? values.techStack : null,
      gitRepoUrl: values.gitRepoUrl ? values.gitRepoUrl.trim() : null,
      description: values.description || null,
    };

    if (isEdit) {
      await updateProject.mutateAsync({ id: project!.id, ...input });
    } else {
      await createProject.mutateAsync(input);
    }
    onClose();
  };

  return (
    <Modal
      title={isEdit ? '编辑项目' : '新建项目'}
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={createProject.isPending || updateProject.isPending}
      destroyOnHidden
      centered
      className="apple-modal"
      okButtonProps={{ shape: 'round', style: { fontWeight: 500 } }}
      cancelButtonProps={{ shape: 'round' }}
    >
      <Form form={form} layout="vertical" className="apple-form" style={{ marginTop: 16 }}>
        <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
          <Input placeholder="请输入项目名称" size="large" />
        </Form.Item>
        <Form.Item name="localPath" label="本地路径" rules={[{ required: true, message: '请输入本地路径' }]}>
          <Input
            placeholder="例如：D:/Projects/my-project"
            size="large"
            suffix={<FolderOpenOutlined style={{ color: 'var(--color-text-tertiary)' }} />}
          />
        </Form.Item>
        <Form.Item
          name="gitRepoUrl"
          label="Git 仓库地址"
          rules={[
            {
              pattern: /^(https?:\/\/).+/i,
              message: '请输入以 http:// 或 https:// 开头的合法地址',
            },
          ]}
        >
          <Input placeholder="例如：https://github.com/yourname/repo.git" size="large" />
        </Form.Item>
        <Form.Item name="status" label="状态" initialValue="developing">
          <Select
            size="large"
            options={PROJECT_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          />
        </Form.Item>
        <div style={{ display: 'flex', gap: 12 }}>
          <Form.Item
            name="startDate"
            label="开始时间"
            style={{ flex: 1 }}
            rules={[{ required: true, message: '请选择开始时间' }]}
          >
            <DatePicker style={{ width: '100%' }} size="large" />
          </Form.Item>
          <Form.Item
            name="dueDate"
            label="预期结束时间"
            style={{ flex: 1 }}
            dependencies={['startDate']}
            rules={[
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const start = form.getFieldValue('startDate');
                  if (start && dayjs(value).startOf('day').isBefore(dayjs(start).startOf('day'))) {
                    return Promise.reject(new Error('预期结束时间不能早于开始时间'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <DatePicker style={{ width: '100%' }} size="large" placeholder="可选" allowClear />
          </Form.Item>
        </div>
        <Form.Item
          name="tagNames"
          label="标签"
          rules={[{ type: 'array', max: 6, message: '最多选择 6 个标签' }]}
        >
          <Select
            mode="tags"
            placeholder="选择或输入标签，最多 6 项"
            size="large"
            allowClear
            maxTagCount={4}
            options={tagOptions}
          />
        </Form.Item>
        <Form.Item
          name="techStack"
          label="技术栈"
          rules={[{ type: 'array', max: 8, message: '最多选择 8 项' }]}
        >
          <Select
            mode="tags"
            placeholder="选择或输入技术栈，最多 8 项"
            size="large"
            allowClear
            maxTagCount={4}
            options={techStackOptions}
          />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="请输入项目描述" style={{ borderRadius: 12 }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}