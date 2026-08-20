import { Spin, Button } from 'antd';
import { SyncOutlined, CheckCircleOutlined, EditOutlined, WarningOutlined, BranchesOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import { useGitStatus, useGitLog, useGitRefresh } from '../services/git';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

interface Props {
  projectId: number;
  pathExists: boolean;
  isGitRepo: boolean;
}

export default function GitInfoTab({ projectId, pathExists, isGitRepo }: Props) {
  const { data: status, isLoading: statusLoading } = useGitStatus(projectId);
  const { data: logResult, isLoading: logLoading } = useGitLog(projectId, 10);
  const refresh = useGitRefresh(projectId);

  if (!pathExists) {
    return (
      <div className="empty-state" style={{ padding: '40px 24px' }}>
        <WarningOutlined className="empty-state__icon" style={{ color: 'var(--color-danger)' }} />
        <div className="empty-state__text">路径已失效，无法读取 Git 信息</div>
      </div>
    );
  }

  if (!isGitRepo) {
    return (
      <div className="empty-state" style={{ padding: '40px 24px' }}>
        <BranchesOutlined className="empty-state__icon" />
        <div className="empty-state__text">该项目不是 Git 仓库</div>
      </div>
    );
  }

  if (statusLoading || logLoading) return <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>;

  return (
    <div>
      {/* Top status bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>
            {status?.branch || 'unknown'}
          </span>
          {status?.isClean ? (
            <span className="status-badge status-badge--done" style={{ background: 'rgba(52, 199, 89, 0.1)', color: '#34c759' }}>
              <CheckCircleOutlined style={{ fontSize: 11, marginRight: 4 }} /> 干净
            </span>
          ) : (
            <span className="status-badge status-badge--in_progress" style={{ background: 'rgba(255, 149, 0, 0.1)', color: '#ff9500' }}>
              <EditOutlined style={{ fontSize: 11, marginRight: 4 }} /> 有改动
            </span>
          )}
        </div>
        <Button
          shape="round"
          icon={<SyncOutlined spin={refresh.isPending} />}
          onClick={() => refresh.mutate()}
          loading={refresh.isPending}
          style={{ fontWeight: 500, height: 32, fontSize: 13 }}
        >
          刷新
        </Button>
      </div>

      {/* Change stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <span className="stat-card__number">{status?.modifiedCount ?? 0}</span>
          <span className="stat-card__label">修改</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__number">{status?.stagedCount ?? 0}</span>
          <span className="stat-card__label">暂存</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__number">{status?.untrackedCount ?? 0}</span>
          <span className="stat-card__label">未跟踪</span>
        </div>
      </div>

      {/* Recent commits */}
      <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>
        最近提交
      </div>
      <div>
        {(logResult?.commits ?? []).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--color-text-tertiary)', fontSize: 13 }}>
            暂无提交
          </div>
        ) : (
          (logResult?.commits ?? []).map((commit) => (
            <div key={commit.hash} className="commit-item">
              <span className="commit-item__hash">{commit.hash.slice(0, 7)}</span>
              <span className="commit-item__message">{commit.message}</span>
              <span className="commit-item__time">{dayjs(commit.date).fromNow()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
