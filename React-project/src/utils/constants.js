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
  { value: 'invited', label: 'Invited' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'profile_details', label: 'Profile Details' },
  { value: 'contract', label: 'Contract' },
  { value: 'training_course', label: 'Training Course' },
  { value: 'training_sessions', label: 'Training Sessions' },
  { value: 'ready_for_client', label: 'Ready for Client' },
  { value: 'active_on_client_pipeline', label: 'Active on Client Pipeline' },
  { value: 'greenlite_email_form', label: 'Greenlite Email Form' },
  { value: 'slack_invite_email', label: 'Slack Invite Email' },
  { value: 'slack_joined', label: 'Join Slack' },
  { value: 'project_assigned', label: 'Project Assigned' },
  { value: 'work_started', label: 'Work Started' },
];

export const HOSPITAL_LEAD_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'message', label: 'Message' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'ready_for_project', label: 'Ready for Project' },
  { value: 'deal_sign', label: 'Deal Sign' },
  { value: 'deal_close', label: 'Deal Close' },
  { value: 'not_deal', label: 'Not Deal' },
  { value: 'hold', label: 'Hold' },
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
