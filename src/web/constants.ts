// ─── Project metadata constants ───

export const PROJECT_STATUSES = [
  { value: 'research', label: '调研中' },
  { value: 'developing', label: '开发中' },
  { value: 'testing', label: '测试中' },
  { value: 'completed', label: '已完成' },
  { value: 'maintaining', label: '维护中' },
  { value: 'archived', label: '已搁置' },
] as const;

export const STATUS_LABEL: Record<string, string> = Object.fromEntries(
  PROJECT_STATUSES.map((s) => [s.value, s.label]),
);

// Dot / badge color per status (matches the CSS status badges).
export const STATUS_COLOR: Record<string, string> = {
  research: '#a855f7',
  developing: '#0071e3',
  testing: '#ff9500',
  completed: '#34c759',
  maintaining: '#0a84ff',
  archived: '#98989d',
};

export const TAG_PRESETS = [
  'Web 应用',
  'Windows 桌面应用',
  'iOS App',
  'Android App',
  '游戏',
  '嵌入式开发',
  '工具库',
  '学习项目',
];