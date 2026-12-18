import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import TrainerProfile from '../../features/trainers/TrainerProfile';

export default function TrainerDetailPage() {
  const { trainerId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 gap-4">
      <Link to="/admin/trainers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500">
        <ArrowLeft className="size-4" /> All AI trainers
      </Link>
      <TrainerProfile
        key={trainerId}
        trainerId={Number(trainerId)}
        isAdmin
        onDeleted={() => navigate('/admin/trainers', { replace: true })}
      />
    </div>
  );
}
