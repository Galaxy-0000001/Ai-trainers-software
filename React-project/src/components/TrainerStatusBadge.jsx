import { BadgeCheck, Briefcase, CircleCheckBig, CirclePause, ClipboardList, Hourglass, UserX } from 'lucide-react';
import { labelOf, TRAINER_STATUSES } from '../utils/constants';
import Badge from './ui/Badge';

/** Colour + icon for each trainer status, so it is never shown by colour alone. */
export const STATUS_STYLE = {
  greenlite_verified: { tone: 'sky', icon: BadgeCheck },
  project_assigned: { tone: 'indigo', icon: Briefcase },
  project_assigned_no_tasks: { tone: 'amber', icon: Hourglass },
  work_assigned: { tone: 'violet', icon: ClipboardList },
  task_done: { tone: 'emerald', icon: CircleCheckBig },
  offboarded: { tone: 'rose', icon: UserX },
  inactive: { tone: 'slate', icon: CirclePause },
};

export default function TrainerStatusBadge({ status, size }) {
  const style = STATUS_STYLE[status] ?? STATUS_STYLE.inactive;
  return (
    <Badge tone={style.tone} icon={style.icon} size={size}>
      {labelOf(TRAINER_STATUSES, status)}
    </Badge>
  );
}
