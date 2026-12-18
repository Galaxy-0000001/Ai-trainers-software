import RoleBadge from '../../../components/RoleBadge';
import TrainerStatusBadge from '../../../components/TrainerStatusBadge';
import { Card, CardHeader } from '../../../components/ui/Card';
import InfoList from '../../../components/ui/InfoList';
import { formatDate } from '../../../utils/format';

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
          { label: 'Referral name', value: trainer.referralName },
          { label: 'Description', value: trainer.description },
          { label: 'Optional 1', value: trainer.optional1 },
          { label: 'Optional 2', value: trainer.optional2 },
          { label: 'Added on', value: formatDate(trainer.createdAt) },
        ]}
      />
    </Card>
  );
}
