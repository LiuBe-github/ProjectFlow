import type { TaskDTO } from '@shared/types';

interface Props {
  task: TaskDTO;
  onClick: () => void;
}

const priorityLabelMap: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

export default function TaskCard({ task, onClick }: Props) {
  return (
    <div
      className={`task-card task-card--${task.priority}`}
      onClick={onClick}
    >
      <div className="task-card__title">{task.title}</div>
      <span className={`task-card__priority task-card__priority--${task.priority}`}>
        {priorityLabelMap[task.priority] || '中'}
      </span>
    </div>
  );
}
