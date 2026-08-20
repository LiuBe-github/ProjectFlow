import { useState, useCallback } from 'react';
import { Spin, Empty } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useTasks, useUpdateTask, useReorderTasks } from '../services/tasks';
import TaskCard from './TaskCard';
import TaskFormModal from './TaskFormModal';
import type { TaskDTO } from '@shared/types';

const COLUMNS: { key: TaskDTO['status']; label: string }[] = [
  { key: 'todo', label: '待办' },
  { key: 'in_progress', label: '进行中' },
  { key: 'done', label: '已完成' },
];

const statusLabelMap: Record<string, string> = {
  todo: '待办',
  in_progress: '进行中',
  done: '已完成',
};

interface Props {
  projectId: number;
}

export default function TaskBoard({ projectId }: Props) {
  const { data: tasks = [], isLoading } = useTasks(projectId);
  const updateTask = useUpdateTask(projectId);
  const reorderTasks = useReorderTasks(projectId);

  const [editingTask, setEditingTask] = useState<TaskDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<TaskDTO | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const tasksByStatus = useCallback(
    (status: TaskDTO['status']) => tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order),
    [tasks],
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    let targetStatus: TaskDTO['status'] | null = null;
    if (COLUMNS.some((c) => c.key === over.id)) {
      targetStatus = over.id as TaskDTO['status'];
    } else {
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) targetStatus = overTask.status;
    }

    if (targetStatus && activeTask.status !== targetStatus) {
      updateTask.mutate({ id: activeTask.id, status: targetStatus });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    let targetStatus = activeTask.status;
    if (COLUMNS.some((c) => c.key === over.id)) {
      targetStatus = over.id as TaskDTO['status'];
    } else {
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) targetStatus = overTask.status;
    }

    const columnTasks = tasks
      .filter((t) => t.status === targetStatus && t.id !== activeTask.id)
      .sort((a, b) => a.order - b.order);

    const overIndex = columnTasks.findIndex((t) => t.id === over.id);
    const insertIndex = overIndex >= 0 ? overIndex + 1 : columnTasks.length;

    columnTasks.splice(insertIndex, 0, activeTask);

    const items = columnTasks.map((t, i) => ({ id: t.id, order: i + 1 }));
    if (items.length > 0) {
      reorderTasks.mutate(items);
    }
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleEditTask = (task: TaskDTO) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  if (isLoading) return <div style={{ textAlign: 'center', padding: 60 }}><Spin /></div>;

  return (
    <div style={{ display: 'flex', gap: 20, minHeight: 400 }}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {COLUMNS.map((col) => {
          const colTasks = tasksByStatus(col.key);
          return (
            <div key={col.key} className="kanban-column">
              <div className="kanban-column__header">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span className="kanban-column__title">{col.label}</span>
                  <span className="kanban-column__count">{colTasks.length}</span>
                </div>
                {col.key === 'todo' && (
                  <button
                    className="apple-btn apple-btn--secondary"
                    style={{ height: 28, fontSize: 12, padding: '4px 12px' }}
                    onClick={handleCreateTask}
                  >
                    <PlusOutlined style={{ fontSize: 12 }} /> 新建
                  </button>
                )}
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <SortableContext items={colTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                  {colTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--color-text-tertiary)', fontSize: 13 }}>
                      暂无任务
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard key={task.id} task={task} onClick={() => handleEditTask(task)} />
                    ))
                  )}
                </SortableContext>
              </div>
            </div>
          );
        })}
        <DragOverlay>
          {activeTask ? (
            <div className="task-card--dragging">
              <TaskCard task={activeTask} onClick={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskFormModal
        projectId={projectId}
        open={formOpen}
        task={editingTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
      />
    </div>
  );
}
