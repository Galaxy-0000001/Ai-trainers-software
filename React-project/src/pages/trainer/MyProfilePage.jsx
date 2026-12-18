import { useAuth } from '../../auth/AuthContext';
import TrainerProfile from '../../features/trainers/TrainerProfile';

/** What a logged-in AI trainer sees: their own details, view-only. */
export default function MyProfilePage() {
  const { user } = useAuth();
  return <TrainerProfile trainerId={user.id} isAdmin={false} />;
}
