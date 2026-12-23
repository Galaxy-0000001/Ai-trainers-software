import RoleBadge from '../../../components/RoleBadge';
import TrainerStatusBadge from '../../../components/TrainerStatusBadge';
import { Card, CardHeader } from '../../../components/ui/Card';
import InfoList from '../../../components/ui/InfoList';
import { formatCheckInDate, formatDate } from '../../../utils/format';

export default function BasicInfoTab({ trainer }) {
  return (
    <Card>
      <CardHeader title="Basic info" />
      <InfoList
        items={[
          { label: 'ID', value: trainer.trainerCode },
          { label: 'Name', value: trainer.name },
          { label: 'Trainer type', value: <RoleBadge role={trainer.role} /> },
          { label: 'Trainer status', value: <TrainerStatusBadge status={trainer.status} /> },
          {
            label: 'Check-in',
            value: trainer.checkInNumber
              ? `${trainer.checkInNumber} - Check-in`
              : 'Check-in',
          },
          {
            label: 'Check-in status',
            value: trainer.checkInStatus
              ? trainer.checkInStatus.charAt(0).toUpperCase() + trainer.checkInStatus.slice(1)
              : 'Pending',
          },
          { label: 'Check-in date', value: formatCheckInDate(trainer.checkInDate) },
          { label: 'Referral name', value: trainer.referralName },
          { label: 'Description', value: trainer.description },
          { label: 'Project name', value: trainer.optional1 },
          { label: 'Optional 2', value: trainer.optional2 },
          { label: 'Added on', value: formatDate(trainer.createdAt) },
        ]}
      />
    </Card>
  );
}
