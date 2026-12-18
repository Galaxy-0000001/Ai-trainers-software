import { CircleCheck, Clock } from 'lucide-react';
import Badge from '../../components/ui/Badge';

export default function CommissionStatus({ paid }) {
  return paid ? (
    <Badge tone="emerald" icon={CircleCheck}>
      Paid
    </Badge>
  ) : (
    <Badge tone="amber" icon={Clock}>
      Not paid
    </Badge>
  );
}
