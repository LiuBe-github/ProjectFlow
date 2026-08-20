import { Modal, Form, Input, Select } from 'antd';
import { useCreateTask, useUpdateTask } from '../services/tasks';
import type { TaskDTO } from '@shared/types';

interface Props {
  projectId: number;
  open: boolean;
  task?: TaskDTO | null;
  onClose: () => void;
}

export default function TaskFormModal({ projectId, open, task, onClose }: Props) {
  const [form] = Form.useForm();
  const createTask = useCreateTask(projectId);
  const updateTask = useUpdateTask(projectId);
  const isEdit = !!task;

  const handleOpen = () => {
    if (task) {
      form.setFieldsValue({
        title: task.title,
        priority: task.priority,
        status: task.status,
        description: task.description || '',
      });
    } else {
      form.resetFields();
    }
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const input = {
      title: values.title,
      priority: values.priority || 'medium',
      status: values.status,
      description: values.description || null,
    };

    if (isEdit) {
      await updateTask.mutateAsync({ id: task!.id, ...input });
    } else {
      await createTask.mutateAsync(input);
    }
    onClose();
  };

  return (
    <Modal
      title={isEdit ? '编辑任务' : '新建任务'}
      open={open}
      afterOpenChange={(v) => v && handleOpen()}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={createTask.isPending || updateTask.isPending}
      destroyOnHidden
      centered
      className="apple-modal"
      okButtonProps={{ shape: 'round', style: { fontWeight: 500 } }}
      cancelButtonProps={{ shape: 'round' }}
    >
      <Form form={form} layout="vertical" className="apple-form" style={{ marginTop: 16 }}>
        <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入任务标题' }]}>
          <Input placeholder="请输入任务标题" size="large" />
        </Form.Item>
        <Form.Item name="priority" label="优先级" initialValue="medium">
          <Select
            size="large"
            options={[
              { value: 'high', label: '高' },
              { value: 'medium', label: '中' },
              { value: 'low', label: '低' },
            ]}
          />
        </Form.Item>
        <Form.Item name="status" label="状态">
          <Select
            size="large"
            options={[
              { value: 'todo', label: '待办' },
              { value: 'in_progress', label: '进行中' },
              { value: 'done', label: '已完成' },
            ]}
          />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="请输入任务描述" style={{ borderRadius: 12 }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
