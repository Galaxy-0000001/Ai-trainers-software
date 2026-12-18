import { Layers, ListChecks, ScanSearch } from 'lucide-react';
import { labelOf, TRAINER_TYPES } from '../utils/constants';
import Badge from './ui/Badge';

const ROLE_STYLE = {
  tasker: { tone: 'indigo', icon: ListChecks },
  reviewer: { tone: 'violet', icon: ScanSearch },
  both: { tone: 'emerald', icon: Layers },
};

export default function RoleBadge({ role, size }) {
  const style = ROLE_STYLE[role] ?? ROLE_STYLE.tasker;
  return (
    <Badge tone={style.tone} icon={style.icon} size={size}>
      {labelOf(TRAINER_TYPES, role)}
    </Badge>
  );
}
