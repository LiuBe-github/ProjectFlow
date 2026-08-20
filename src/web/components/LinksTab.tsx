import { useState } from 'react';
import { Modal, Form, Input, App, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useLinks, useCreateLink, useUpdateLink, useDeleteLink } from '../services/links';
import type { LinkDTO } from '@shared/types';

interface Props {
  projectId: number;
}

export default function LinksTab({ projectId }: Props) {
  const { data: links = [], isLoading } = useLinks(projectId);
  const createLink = useCreateLink(projectId);
  const updateLink = useUpdateLink(projectId);
  const deleteLink = useDeleteLink(projectId);
  const { modal } = App.useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkDTO | null>(null);
  const [form] = Form.useForm();

  const handleOpenCreate = () => {
    setEditingLink(null);
    form.resetFields();
    setFormOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, link: LinkDTO) => {
    e.stopPropagation();
    setEditingLink(link);
    form.setFieldsValue({ title: link.title, url: link.url });
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editingLink) {
      await updateLink.mutateAsync({ id: editingLink.id, ...values });
    } else {
      await createLink.mutateAsync(values);
    }
    setFormOpen(false);
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    modal.confirm({
      title: '确认删除',
      content: '确认要删除该链接吗？',
      okButtonProps: { shape: 'round' },
      cancelButtonProps: { shape: 'round' },
      onOk: () => deleteLink.mutate(id),
    });
  };

  if (isLoading) return <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>;

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <button className="apple-btn apple-btn--primary" onClick={handleOpenCreate}>
          <PlusOutlined /> 新建链接
        </button>
      </div>

      {links.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--color-text-tertiary)', fontSize: 13 }}>
          暂无链接
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {links.map((link) => (
            <div key={link.id} className="link-card">
              <div className="link-card__icon">
                <LinkOutlined />
              </div>
              <div className="link-card__info">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="link-card__title">
                  {link.title}
                </a>
                <div className="link-card__url">{link.url}</div>
              </div>
              <div className="link-card__actions">
                <button className="link-card__action-btn" onClick={(e) => handleOpenEdit(e, link)}>
                  <EditOutlined />
                </button>
                <button className="link-card__action-btn link-card__action-btn--danger" onClick={(e) => handleDelete(e, link.id)}>
                  <DeleteOutlined />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={editingLink ? '编辑链接' : '新建链接'}
        open={formOpen}
        onOk={handleSubmit}
        onCancel={() => setFormOpen(false)}
        confirmLoading={createLink.isPending || updateLink.isPending}
        destroyOnHidden
        centered
        className="apple-modal"
        okButtonProps={{ shape: 'round', style: { fontWeight: 500 } }}
        cancelButtonProps={{ shape: 'round' }}
      >
        <Form form={form} layout="vertical" className="apple-form" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入链接标题" size="large" />
          </Form.Item>
          <Form.Item
            name="url"
            label="URL"
            rules={[
              { required: true, message: '请输入 URL' },
              { pattern: /^https?:\/\/.+/, message: '请输入有效的 http/https URL' },
            ]}
          >
            <Input placeholder="https://example.com" size="large" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
