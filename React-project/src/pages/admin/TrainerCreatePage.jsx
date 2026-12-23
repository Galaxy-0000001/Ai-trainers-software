import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import { trainersApi } from '../../api/trainersApi';
import TrainerForm from '../../features/trainers/TrainerForm';
import { emptyTrainer } from '../../features/trainers/trainerFormValues';

export default function TrainerCreatePage() {
  const navigate = useNavigate();

  async function createTrainer(values) {
    const trainer = await trainersApi.create(values);
    navigate(`/admin/trainers/${trainer.id}`, { replace: true });
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader title="Add AI trainer" description="Fill in the trainer's details. Fields with * are required." />
      <TrainerForm initialValues={emptyTrainer} onSubmit={createTrainer} onCancel={() => navigate(-1)} />
    </div>
  );
}
