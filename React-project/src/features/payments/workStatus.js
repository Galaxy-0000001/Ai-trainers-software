export const WORK_STATUSES = [
  { value: 'this_week', label: 'This Week' },
  { value: 'not_done', label: 'Not done any work' },
  { value: 'work_done', label: 'Work done' },
];

export function getWorkStatusLabel(status) {
  return WORK_STATUSES.find((option) => option.value === status)?.label ?? 'Work done';
}

export function getWorkStatusTone(status) {
  if (status === 'not_done') return 'amber';
  if (status === 'work_done') return 'emerald';
  return 'indigo';
}
