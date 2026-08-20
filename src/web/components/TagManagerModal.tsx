import { useMemo, useState } from 'react';
import { Modal, Input, Button, Select, App } from 'antd';
import { DeleteOutlined, PlusOutlined, TagOutlined, WarningOutlined } from '@ant-design/icons';
import { useTags, useCreateTag, useDeleteTag, useMergeTag } from '../services/projects';
import { TAG_PRESETS } from '../constants';
import type { TagDTO } from '@shared/types';

const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function TagManagerModal({ open, onClose }: Props) {
  const { message, modal } = App.useApp();
  const { data: tags = [] } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();
  const mergeTag = useMergeTag();
  const [newName, setNewName] = useState('');
  const [mergeTargets, setMergeTargets] = useState<Record<string, string>>({});

  const presetSet = useMemo(() => new Set<string>(TAG_PRESETS), []);

  // 重复检测：按「去掉所有空格」的名称分组，并把默认预设纳入比对，
  // 以捕获 "Web应用" vs "Web 应用" 这类近似重复
  const dupGroups = useMemo(() => {
    const keyOf = (s: string) => normalize(s).replace(/\s+/g, '');
    const map = new Map<string, { db: TagDTO[]; names: Set<string> }>();
    const touch = (key: string) => {
      if (!map.has(key)) map.set(key, { db: [], names: new Set() });
      return map.get(key)!;
    };
    for (const p of TAG_PRESETS) touch(keyOf(p)).names.add(p);
    for (const t of tags) {
      const g = touch(keyOf(t.name));
      g.db.push(t);
      g.names.add(t.name);
    }
    const groups: { key: string; dbTags: TagDTO[]; targetOptions: string[]; recommended: string }[] = [];
    for (const [key, g] of map) {
      if (g.db.length === 0 || g.names.size <= 1) continue;
      const options = Array.from(g.names);
      const recommended =
        options.find((n) => presetSet.has(n)) ??
        [...g.db].sort((a, b) => (b.usedCount || 0) - (a.usedCount || 0))[0].name;
      groups.push({ key, dbTags: g.db, targetOptions: options, recommended });
    }
    return groups;
  }, [tags, presetSet]);

  // 列表展示：默认预设 ∪ 数据库标签（预设按预设顺序在前）
  const displayList = useMemo(() => {
    const rows: { id?: number; name: string; isPreset: boolean; usedCount: number }[] = [];
    const seen = new Set<string>();
    for (const p of TAG_PRESETS) {
      const dbTag = tags.find((t) => t.name === p);
      rows.push({ id: dbTag?.id, name: p, isPreset: true, usedCount: dbTag?.usedCount || 0 });
      seen.add(p);
    }
    for (const t of tags) {
      if (seen.has(t.name)) continue;
      rows.push({ id: t.id, name: t.name, isPreset: false, usedCount: t.usedCount || 0 });
    }
    return rows;
  }, [tags]);

  const handleAdd = async () => {
    const name = normalize(newName);
    if (!name) return;
    if (name.length > 20) {
      message.error('标签名最多 20 个字符');
      return;
    }
    try {
      await createTag.mutateAsync(name);
      setNewName('');
      message.success(`已添加标签「${name}」`);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '添加失败');
    }
  };

  const handleDelete = (tag: TagDTO) => {
    modal.confirm({
      title: '删除标签',
      content:
        (tag.usedCount || 0) > 0
          ? `「${tag.name}」正被 ${tag.usedCount} 个项目使用，删除后这些项目将同时移除该标签。确认删除？`
          : `确认删除标签「${tag.name}」？`,
      okType: 'danger',
      okButtonProps: { shape: 'round' },
      cancelButtonProps: { shape: 'round' },
      onOk: () => deleteTag.mutateAsync(tag.id).then(() => message.success('已删除')),
    });
  };

  const handleMerge = async (group: { key: string; dbTags: TagDTO[]; recommended: string }) => {
    const targetName = mergeTargets[group.key] || group.recommended;
    const sources = group.dbTags.filter((t) => t.name !== targetName);
    try {
      for (const s of sources) {
        await mergeTag.mutateAsync({ sourceId: s.id, targetName });
      }
      message.success(`已合并到「${targetName}」`);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '合并失败');
    }
  };

  return (
    <Modal
      title="标签管理"
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      destroyOnHidden
      className="apple-modal"
      width={520}
    >
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onPressEnter={handleAdd}
            placeholder="输入新标签名称，回车添加"
            maxLength={20}
            allowClear
          />
          <Button
            type="primary"
            shape="round"
            icon={<PlusOutlined />}
            loading={createTag.isPending}
            onClick={handleAdd}
          >
            添加
          </Button>
        </div>

        {dupGroups.length > 0 && (
          <div className="tag-manager__dup">
            <div className="tag-manager__dup-title">
              <WarningOutlined /> 检测到重复标签，建议合并：
            </div>
            {dupGroups.map((g) => (
              <div key={g.key} className="tag-manager__dup-row">
                <span className="tag-manager__dup-names">
                  {g.targetOptions.map((n) => `「${n}」`).join('、')}
                </span>
                <Select
                  size="small"
                  style={{ width: 150 }}
                  value={mergeTargets[g.key] || g.recommended}
                  onChange={(v) => setMergeTargets((m) => ({ ...m, [g.key]: v }))}
                  options={g.targetOptions.map((n) => ({ value: n, label: n }))}
                />
                <Button
                  size="small"
                  shape="round"
                  loading={mergeTag.isPending}
                  onClick={() => handleMerge(g)}
                >
                  合并
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="tag-manager__list">
          {displayList.map((row) => (
            <div key={row.id ?? row.name} className="tag-manager__row">
              <TagOutlined style={{ color: 'var(--color-text-tertiary)' }} />
              <span className="tag-manager__name">{row.name}</span>
              {row.isPreset && <span className="tag-manager__badge">默认</span>}
              <span className="tag-manager__count">
                {row.usedCount > 0 ? `${row.usedCount} 个项目` : '未使用'}
              </span>
              {!row.isPreset && row.id != null && (
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete({ id: row.id!, name: row.name, usedCount: row.usedCount })}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
