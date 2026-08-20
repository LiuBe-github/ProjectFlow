import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  CodeOutlined,
} from '@ant-design/icons';
import type { Editor } from '@tiptap/react';

interface Props {
  content: string;
  onUpdate: (html: string) => void;
}

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  const items = [
    { label: 'H1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
    { label: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
    { label: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
    { type: 'divider' as const },
    { icon: <BoldOutlined />, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
    { icon: <ItalicOutlined />, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
    { icon: <CodeOutlined />, action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive('codeBlock') },
    { type: 'divider' as const },
    { icon: <OrderedListOutlined />, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
    { icon: <UnorderedListOutlined />, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
  ];

  return (
    <div className="editor-toolbar">
      {items.map((item, i) => {
        if ('type' in item && item.type === 'divider') {
          return <div key={i} className="editor-toolbar__divider" />;
        }
        return (
          <button
            key={i}
            className={`editor-toolbar__btn ${item.active ? 'editor-toolbar__btn--active' : ''}`}
            onClick={item.action}
            title={item.label || ''}
          >
            {'icon' in item ? item.icon : item.label}
          </button>
        );
      })}
    </div>
  );
}

export default function NoteEditor({ content, onUpdate }: Props) {
  const [localContent, setLocalContent] = useState(content);

  const editor = useEditor({
    extensions: [StarterKit],
    content: localContent,
    onUpdate: ({ editor: e }) => {
      onUpdate(e.getHTML());
    },
  });

  // Sync content from outside (when switching notes)
  if (content !== localContent) {
    setLocalContent(content);
    if (editor) {
      editor.commands.setContent(content);
    }
  }

  return (
    <div className="note-editor">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} className="note-editor-content" />
    </div>
  );
}
