export const WORK_STATUSES = [
  { value: 'not_done', label: 'Not done any work' },
  { value: 'work_done', label: 'Work done' },
  { value: 'greenlight', label: 'Work done in Greenlight portal' },
];

export function getWorkStatusLabel(status) {
  if (status === 'this_week') return 'This Week';
  return WORK_STATUSES.find((option) => option.value === status)?.label ?? 'Work done';
}

export function getWorkStatusTone(status) {
  if (status === 'not_done') return 'amber';
  if (status === 'work_done') return 'emerald';
  if (status === 'greenlight') return 'sky';
  return 'indigo';
}
