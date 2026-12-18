import { Link } from 'react-router-dom';
import { CircleDot, UserCheck } from 'lucide-react';
import Badge from '../../components/ui/Badge';

/** "Open", or "Converted" with a link to the trainer it became. */
export default function LeadStatus({ lead }) {
  if (!lead.isConverted) {
    return (
      <Badge tone="sky" icon={CircleDot}>
        Open
      </Badge>
    );
  }

  const badge = (
    <Badge tone="emerald" icon={UserCheck}>
      Converted
    </Badge>
  );

  return lead.convertedTrainerId ? (
    <Link to={`/admin/trainers/${lead.convertedTrainerId}`} title="Open trainer" className="hover:opacity-80">
      {badge}
    </Link>
  ) : (
    badge
  );
}
