import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import type { ProjectDTO } from '@shared/types';
import { STATUS_COLOR } from '../constants';

interface Props {
  projects: ProjectDTO[];
}

const WEEKDAY_NAMES = ['一', '二', '三', '四', '五', '六', '日'];
const MAX_PER_CELL = 4;

export default function ProjectCalendar({ projects }: Props) {
  const navigate = useNavigate();
  const [cursor, setCursor] = useState<Dayjs>(() => dayjs().startOf('month'));
  const today = dayjs().startOf('day');

  const unscheduled = useMemo(() => projects.filter((p) => !p.dueDate), [projects]);

  const events = useMemo(() => {
    return projects
      .filter((p) => p.dueDate)
      .map((p) => ({
        id: p.id,
        name: p.name,
        status: p.status,
        start: dayjs(p.startDate).startOf('day'),
        end: dayjs(p.dueDate!).startOf('day'),
      }));
  }, [projects]);

  const goByMonth = (delta: number) => setCursor((c) => c.add(delta, 'month'));
  const goToday = () => setCursor(dayjs().startOf('month'));

  const grid = useMemo(() => {
    const firstOfMonth = cursor.startOf('month');
    const startOffset = (firstOfMonth.day() + 6) % 7;
    const gridStart = firstOfMonth.subtract(startOffset, 'day');
    const lastOfMonth = cursor.endOf('month');
    const endOffset = (lastOfMonth.day() + 6) % 7;
    const gridEnd = lastOfMonth.add(6 - endOffset, 'day');
    const weeks = Math.ceil((gridEnd.diff(gridStart, 'day') + 1) / 7);
    return { gridStart, weeks };
  }, [cursor]);

  return (
    <div className="project-calendar-card">
      <div className="pf-cal-header">
        <div className="pf-cal-header__title">{cursor.format('YYYY年M月')}</div>
        <div className="pf-cal-header__controls">
          <div className="filter-capsules">
            <button className="filter-capsules__item" onClick={() => goToday()} title="回到今天">今天</button>
            <button className="filter-capsules__item" onClick={() => goByMonth(-1)} title="上个月"><LeftOutlined /></button>
            <button className="filter-capsules__item" onClick={() => goByMonth(1)} title="下个月"><RightOutlined /></button>
          </div>
        </div>
      </div>

      <div className="pf-grid__dow">
        {WEEKDAY_NAMES.map((n) => (
          <div key={n} className="pf-grid__dow-cell">{n}</div>
        ))}
      </div>

      <div className="pf-grid">
        {Array.from({ length: grid.weeks }).map((_, w) => {
          const rowStart = grid.gridStart.add(w * 7, 'day');
          const rowEnd = rowStart.add(6, 'day');
          const rowEvents = events
            .map((e, slot) => ({ e, slot }))
            .filter(({ e }) => !e.start.isAfter(rowEnd, 'day') && !e.end.isBefore(rowStart, 'day'))
            .slice(0, MAX_PER_CELL);

          return (
            <div className="pf-grid__row" key={w}>
              {Array.from({ length: 7 }).map((_, c) => {
                const d = rowStart.add(c, 'day');
                const inMonth = d.month() === cursor.month();
                const isToday = d.isSame(today, 'day');
                return (
                  <div
                    key={c}
                    className={`pf-grid__day ${inMonth ? '' : 'pf-grid__day--dim'} ${isToday ? 'pf-grid__day--today' : ''}`}
                  >
                    <span className="pf-grid__daynum">{d.date()}</span>
                  </div>
                );
              })}

              {rowEvents.map(({ e, slot }) => {
                const segStart = e.start.isBefore(rowStart, 'day') ? rowStart : e.start;
                const segEnd = e.end.isAfter(rowEnd, 'day') ? rowEnd : e.end;
                const startCol = segStart.diff(rowStart, 'day');
                const endCol = segEnd.diff(rowStart, 'day');
                const isRealStart = segStart.isSame(e.start, 'day');
                const overdue = e.end.isBefore(today, 'day');
                const color = STATUS_COLOR[e.status] || '#86868b';
                return (
                  <button
                    key={e.id}
                    type="button"
                    className="pf-apple-event"
                    style={{
                      top: 32 + slot * 26,
                      left: `${(startCol / 7) * 100}%`,
                      width: `${((endCol - startCol + 1) / 7) * 100}%`,
                      background: overdue
                        ? 'repeating-linear-gradient(45deg, #ff453a, #ff453a 4px, #ff6961 4px, #ff6961 8px)'
                        : color,
                      opacity: isRealStart ? 1 : 0.55,
                    }}
                    title={`${e.name}（${e.start.format('MM-DD')} → ${e.end.format('MM-DD')}）`}
                    onClick={() => navigate(`/projects/${e.id}`)}
                  >
                    {isRealStart ? e.name : '·'}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {unscheduled.length > 0 && (
        <div className="pf-unscheduled">
          <div className="pf-unscheduled__title">未安排（{unscheduled.length}）</div>
          <div className="pf-unscheduled__list">
            {unscheduled.map((p) => (
              <div key={p.id} className="pf-unscheduled__card" onClick={() => navigate(`/projects/${p.id}`)}>
                <span className="pf-cal-card__dot" style={{ background: STATUS_COLOR[p.status] || '#86868b' }} />
                <span className="pf-unscheduled__name">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}