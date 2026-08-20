import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchOutlined } from '@ant-design/icons';
import { create } from 'zustand';
import { useProjects } from '../services/projects';
import { STATUS_LABEL } from '../constants';
import type { ProjectDTO } from '@shared/types';

interface GlobalSearchOpenStore {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useGlobalSearchOpen = create<GlobalSearchOpenStore>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

function normalize(item?: string) {
  return item ? item.trim().toLowerCase() : '';
}

export default function GlobalSearch() {
  const navigate = useNavigate();
  const { data: projects = [] } = useProjects();
  const open = useGlobalSearchOpen((s) => s.open);
  const setOpen = useGlobalSearchOpen((s) => s.setOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const kw = normalize(keyword);
    if (!kw) return [];
    return projects.filter((p: ProjectDTO) => {
      if (normalize(p.name).includes(kw)) return true;
      if (p.tags.some((t) => normalize(t.name).includes(kw))) return true;
      if (p.techStack.some((t) => normalize(t).includes(kw))) return true;
      return false;
    });
  }, [projects, keyword]);

  // Global keyboard shortcut: Cmd/Ctrl + K or Cmd/Ctrl + /. Always mounted so it stays active.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === '/')) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  // Reset + focus whenever the palette opens.
  useEffect(() => {
    if (open) {
      setKeyword('');
      setActiveIndex(0);
      inputRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const closeSearch = () => {
    setOpen(false);
    setKeyword('');
    setActiveIndex(0);
  };

  const goTo = (project: ProjectDTO) => {
    closeSearch();
    navigate(`/projects/${project.id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeSearch();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) goTo(target);
    }
  };

  return (
    <div
      className="global-search-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeSearch();
      }}
    >
      <div className="global-search-panel" onKeyDown={handleKeyDown}>
        <div className="global-search-input-wrap">
          <SearchOutlined className="cm-search-icon" />
          <input
            ref={inputRef}
            className="global-search-input"
            placeholder="搜索项目、标签或技术栈..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setActiveIndex(0);
            }}
          />
        </div>

        <div className="global-search-results">
          {!keyword.trim() ? (
            <div className="global-search-empty">输入关键词开始搜索</div>
          ) : filtered.length === 0 ? (
            <div className="global-search-empty">无匹配项目</div>
          ) : (
            filtered.map((project, i) => (
              <div
                key={project.id}
                className={`global-search-item ${i === activeIndex ? 'global-search-item--active' : ''}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => goTo(project)}
              >
                <span className="global-search-item__name">{project.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span className={`status-badge status-badge--${project.status}`}>
                    {STATUS_LABEL[project.status] || project.status}
                  </span>
                  {project.tags.length > 0 && (
                    <span className="global-search-item__tags">
                      {project.tags.slice(0, 2).map((t) => (
                        <span key={t.id} className="project-card__tag">{t.name}</span>
                      ))}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="global-search-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span><kbd>esc</kbd> 关闭</span>
        </div>
      </div>
    </div>
  );
}