import { useState, useRef, useCallback } from 'react';
import { Spin, Button, Input, App } from 'antd';
import { PlusOutlined, DeleteOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from '../services/notes';
import NoteEditor from './NoteEditor';

interface Props {
  projectId: number;
}

export default function NotesTab({ projectId }: Props) {
  const { data: notes = [], isLoading } = useNotes(projectId);
  const createNote = useCreateNote(projectId);
  const updateNote = useUpdateNote(projectId);
  const deleteNote = useDeleteNote(projectId);
  const { modal } = App.useApp();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;

  const handleSelect = (noteId: number) => {
    const note = notes.find((n) => n.id === noteId);
    if (note) {
      setSelectedId(noteId);
      setTitle(note.title);
      setContent(note.content);
      setSaveStatus('saved');
    }
  };

  const handleCreate = async () => {
    const result = await createNote.mutateAsync({ title: '新笔记', content: '' });
    setSelectedId(result.id);
    setTitle(result.title);
    setContent(result.content);
    setSaveStatus('saved');
  };

  const handleDelete = (e: React.MouseEvent, noteId: number) => {
    e.stopPropagation();
    modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确认要删除该笔记吗？',
      okButtonProps: { shape: 'round' },
      cancelButtonProps: { shape: 'round' },
      onOk: () => {
        deleteNote.mutate(noteId);
        if (selectedId === noteId) {
          setSelectedId(null);
          setTitle('');
          setContent('');
        }
      },
    });
  };

  const doSave = useCallback(
    async (id: number, t: string, c: string) => {
      setSaveStatus('saving');
      await updateNote.mutateAsync({ id, title: t, content: c });
      setSaveStatus('saved');
    },
    [updateNote],
  );

  const handleContentChange = (html: string) => {
    setContent(html);
    setSaveStatus('unsaved');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (selectedId) {
      saveTimerRef.current = setTimeout(() => doSave(selectedId, title, html), 3000);
    }
  };

  const handleTitleBlur = () => {
    if (selectedId && title !== selectedNote?.title) {
      doSave(selectedId, title, content);
    }
  };

  const handleManualSave = () => {
    if (selectedId && saveStatus === 'unsaved') {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      doSave(selectedId, title, content);
    }
  };

  if (isLoading) return <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>;

  const saveStatusLabel = saveStatus === 'saved' ? '已保存' : saveStatus === 'saving' ? '保存中...' : '未保存';
  const saveStatusColor = saveStatus === 'saved' ? '#34c759' : saveStatus === 'saving' ? '#ff9500' : '#86868b';

  return (
    <div style={{ display: 'flex', gap: 0, minHeight: 400, marginLeft: -24, marginRight: -24, marginBottom: -24 }}>
      {/* Left sidebar - note list */}
      <div style={{
        width: 240,
        borderRight: '1px solid var(--color-border-light)',
        padding: '16px 12px',
        overflowY: 'auto',
        flexShrink: 0,
      }}>
        <button
          className="apple-btn apple-btn--secondary"
          style={{ width: '100%', marginBottom: 12, justifyContent: 'center' }}
          onClick={handleCreate}
          disabled={createNote.isPending}
        >
          <PlusOutlined /> 新建笔记
        </button>
        {notes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-tertiary)', fontSize: 13 }}>
            暂无笔记
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`note-list-item ${note.id === selectedId ? 'note-list-item--active' : ''}`}
              onClick={() => handleSelect(note.id)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="note-list-item__title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {note.title}
                </div>
                <div className="note-list-item__time">
                  {dayjs(note.updatedAt).format('MM-DD HH:mm')}
                </div>
              </div>
              <DeleteOutlined
                style={{ fontSize: 12, color: 'var(--color-text-tertiary)', cursor: 'pointer', flexShrink: 0, marginTop: 2 }}
                onClick={(e) => handleDelete(e, note.id)}
              />
            </div>
          ))
        )}
      </div>

      {/* Right editor area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px 24px' }}>
        {selectedNote ? (
          <>
            <div style={{ marginBottom: 12 }}>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                variant="borderless"
                placeholder="未命名笔记"
                style={{
                  fontWeight: 600,
                  fontSize: 18,
                  color: 'var(--color-text)',
                  padding: 0,
                }}
              />
            </div>
            <div style={{ borderBottom: '1px solid var(--color-border-light)', marginBottom: 12 }} />
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <NoteEditor content={content} onUpdate={handleContentChange} />
            </div>
            {/* Bottom status bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 12,
              borderTop: '1px solid var(--color-border-light)',
              marginTop: 12,
            }}>
              <span style={{ fontSize: 12, color: saveStatusColor }}>
                {saveStatusLabel}
              </span>
              {saveStatus === 'unsaved' && (
                <Button
                  size="small"
                  shape="round"
                  onClick={handleManualSave}
                  style={{ fontSize: 12, height: 24 }}
                >
                  保存
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state" style={{ padding: '60px 24px' }}>
            <FileTextOutlined className="empty-state__icon" />
            <div className="empty-state__text">请选择或新建笔记</div>
          </div>
        )}
      </div>
    </div>
  );
}
