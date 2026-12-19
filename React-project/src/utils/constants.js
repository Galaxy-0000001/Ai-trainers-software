/** Labels for values that come from the API. Keep in sync with the backend enums. */
export const TRAINER_TYPES = [
  { value: 'tasker', label: 'AI Trainer · Tasker' },
  { value: 'reviewer', label: 'AI Trainer · Task Reviewer' },
  { value: 'both', label: 'Tasker & Reviewer' },
];

/** A trainer's journey, in order. Icons and colours are in TrainerStatusBadge. */
export const TRAINER_STATUSES = [
  { value: 'greenlite_verified', label: 'Greenlite verified' },
  { value: 'project_assigned', label: 'Project assigned' },
  { value: 'project_assigned_no_tasks', label: 'Project assigned, no tasks yet' },
  { value: 'work_assigned', label: 'Work assigned' },
  { value: 'task_done', label: 'At least one task done' },
  { value: 'offboarded', label: 'Offboarded' },
  { value: 'inactive', label: 'Inactive' },
];

/** A lead's onboarding steps, in order. Keep in sync with the backend LEAD_STATUSES. */
export const LEAD_STATUSES = [
  { value: 'onboarding_mail_received', label: 'Onboarding mail received' },
  { value: 'hirepower_account_received', label: 'Hirepower account received' },
  { value: 'session_link_received', label: 'Session link received' },
  { value: 'ready_to_client', label: 'Ready to client' },
  { value: 'slack_joined', label: 'Slack joined' },
  { value: 'greenlight_email_received', label: 'Email from Greenlight' },
];

export const PLATFORMS = [
  { value: 'greenlite', label: 'Greenlite' },
  { value: 'hirepower', label: 'Hirepower' },
];

export const PROJECT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
];

export function labelOf(options, value) {
  return options.find((option) => option.value === value)?.label ?? value ?? '—';
}
