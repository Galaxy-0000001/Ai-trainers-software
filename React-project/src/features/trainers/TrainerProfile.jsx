/**
 * The trainer details page, shared by both roles:
 *  - admin:   can press Edit (all details become a form), add payments, set commission, manage projects
 *  - trainer: sees everything read-only, and can only raise project tasks / amount
 */
import { useState } from 'react';
import { AppWindow, FolderKanban, HandCoins, Pencil, Phone, Trash2, UserRound, Wallet } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import Tabs from '../../components/ui/Tabs';
import { paymentsApi } from '../../api/paymentsApi';
import { trainersApi } from '../../api/trainersApi';
import { useFetch } from '../../hooks/useFetch';
import GreenlightLauncher from '../greenlight/GreenlightLauncher';
import CommissionTab from '../payments/CommissionTab';
import PaymentsTab from '../payments/PaymentsTab';
import ProjectsTab from '../projects/ProjectsTab';
import BasicInfoTab from './tabs/BasicInfoTab';
import ContactInfoTab from './tabs/ContactInfoTab';
import TrainerForm from './TrainerForm';
import TrainerHeader from './TrainerHeader';
import { trainerToFormValues } from './trainerFormValues';

const TABS = [
  { key: 'basic', label: 'Basic info', icon: UserRound },
  { key: 'contact', label: 'Contact info', icon: Phone },
  { key: 'payments', label: 'Payments', icon: Wallet },
  { key: 'commission', label: 'Commission', icon: HandCoins },
  { key: 'projects', label: 'Project history', icon: FolderKanban },
  { key: 'greenlight', label: 'Greenlight', icon: AppWindow },
];

export default function TrainerProfile({ trainerId, isAdmin, onDeleted }) {
  const [activeTab, setActiveTab] = useState('basic');
  const [editing, setEditing] = useState(false);

  const trainer = useFetch(() => trainersApi.get(trainerId), [trainerId]);
  const payments = useFetch(() => paymentsApi.list(trainerId), [trainerId]);

  if (trainer.loading && !trainer.data) return <Loader />;
  if (trainer.error) return <Alert>{trainer.error.message}</Alert>;

  async function saveTrainer(values) {
    await trainersApi.update(trainerId, values);
    setEditing(false);
    trainer.reload();
  }

  async function deleteTrainer() {
    const confirmed = window.confirm(
      `Delete ${trainer.data.name}? All their payments and projects will be deleted too. This cannot be undone.`,
    );
    if (!confirmed) return;
    try {
      await trainersApi.remove(trainerId);
      onDeleted?.();
    } catch (error) {
      window.alert(error.message);
    }
  }

  if (editing) {
    return (
      <div className="grid grid-cols-1 gap-6">
        <PageHeader title={`Edit ${trainer.data.name}`} description="Change any detail, then save." />
        <TrainerForm
          isEdit
          initialValues={trainerToFormValues(trainer.data)}
          onSubmit={saveTrainer}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  const adminActions = isAdmin && (
    <>
      <Button icon={Pencil} onClick={() => setEditing(true)}>
        Edit details
      </Button>
      <Button variant="danger" icon={Trash2} onClick={deleteTrainer} aria-label="Delete trainer" />
    </>
  );

  function renderPaymentTab(Tab) {
    if (payments.error) return <Alert>{payments.error.message}</Alert>;
    if (!payments.data) return <Loader />;
    return <Tab trainerId={trainerId} data={payments.data} reload={payments.reload} canEdit={isAdmin} />;
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <TrainerHeader trainer={trainer.data} actions={adminActions} />
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {activeTab === 'basic' && <BasicInfoTab trainer={trainer.data} />}
      {activeTab === 'contact' && <ContactInfoTab trainer={trainer.data} />}
      {activeTab === 'payments' && renderPaymentTab(PaymentsTab)}
      {activeTab === 'commission' && renderPaymentTab(CommissionTab)}
      {activeTab === 'projects' && <ProjectsTab trainerId={trainerId} isAdmin={isAdmin} />}
      {activeTab === 'greenlight' && <GreenlightLauncher loginEmail={trainer.data.greenlite?.email} />}
    </div>
  );
}
