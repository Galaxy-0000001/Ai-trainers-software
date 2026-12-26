/** A lead's onboarding status as a badge. */
import { CircleDashed } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { LEAD_STATUSES } from '../../utils/constants';

const TONES = ['sky', 'sky', 'indigo', 'indigo', 'violet', 'violet', 'emerald', 'emerald', 'emerald', 'emerald', 'emerald', 'emerald', 'emerald'];

export default function LeadStage({ status }) {
  const index = LEAD_STATUSES.findIndex((step) => step.value === status);
  if (index === -1) {
    return (
      <Badge tone="slate" icon={CircleDashed}>
        Not set
      </Badge>
    );
  }
  return (
    <Badge tone={TONES[index]}>
      {index + 1}/{LEAD_STATUSES.length} · {LEAD_STATUSES[index].label}
    </Badge>
  );
}
