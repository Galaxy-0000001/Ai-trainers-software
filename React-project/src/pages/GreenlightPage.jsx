/** Greenlight page (sidebar link for admins, trainers and leads). */
import PageHeader from '../components/ui/PageHeader';
import GreenlightLauncher from '../features/greenlight/GreenlightLauncher';

export default function GreenlightPage() {
  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader title="Greenlight" description="Open the Greenlight portal to log in and work on tasks." />
      <GreenlightLauncher />
    </div>
  );
}
