/**
 * The trainer details page, shared by both roles:
 *  - admin:   can press Edit (all details become a form), add payments and set commission
 *  - trainer: sees trainer details read-only
 */
import { useState } from 'react';
import { HandCoins, KeyRound, Pencil, Trash2, UserRound, Wallet } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import Tabs from '../../components/ui/Tabs';
import { paymentsApi } from '../../api/paymentsApi';
import { trainersApi } from '../../api/trainersApi';
import { useFetch } from '../../hooks/useFetch';
import CommissionTab from '../payments/CommissionTab';
import PaymentsTab from '../payments/PaymentsTab';
import DetailsInfoTab from './tabs/DetailsInfoTab';
import ContactInfoTab from './tabs/ContactInfoTab';
import TrainerForm from './TrainerForm';
import TrainerHeader from './TrainerHeader';
import AccountUpdateForm from './AccountUpdateForm';
import { trainerToFormValues } from './trainerFormValues';

const TABS = [
  { key: 'payments', label: 'Payments', icon: Wallet },
  { key: 'details', label: 'Details', icon: UserRound },
  { key: 'logins', label: 'Logins', icon: KeyRound },
  { key: 'commission', label: 'Commission', icon: HandCoins },
];

export default function TrainerProfile({ trainerId, isAdmin, onDeleted }) {
  const [activeTab, setActiveTab] = useState('payments');
  const [editing, setEditing] = useState(false);
  const [editingAccount, setEditingAccount] = useState(false);

  const trainer = useFetch(() => trainersApi.get(trainerId), [trainerId]);
  const payments = useFetch(() => paymentsApi.list(trainerId), [trainerId]);

  if (trainer.loading && !trainer.data) return <Loader />;
  if (trainer.error) return <Alert>{trainer.error.message}</Alert>;

  async function saveTrainer(values) {
    await trainersApi.update(trainerId, values);
    setEditing(false);
    trainer.reload();
  }

  async function saveAccount(values) {
    await trainersApi.update(trainerId, {
      linkedinId: values.linkedinId,
      greenlite: { password: values.greenlite.password },
      hirepower: { password: values.hirepower.password },
    });
    setEditingAccount(false);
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
      <div className="grid grid-cols-1 gap-5">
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

  if (editingAccount) {
    return (
      <div className="grid grid-cols-1 gap-5">
        <PageHeader title="Update your account" description="Update your LinkedIn and platform account passwords." />
        <AccountUpdateForm
          trainer={trainer.data}
          onSubmit={saveAccount}
          onCancel={() => setEditingAccount(false)}
        />
      </div>
    );
  }

  const adminActions = isAdmin && (
    <>
      <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditing(true)} aria-label="Edit trainer details" title="Edit details" />
      <Button variant="danger" size="sm" icon={Trash2} onClick={deleteTrainer} aria-label="Delete trainer" title="Delete trainer" />
    </>
  );

  const trainerActions = !isAdmin && (
    <Button
      variant="secondary"
      size="sm"
      icon={Pencil}
      onClick={() => setEditingAccount(true)}
      aria-label="Update account"
      title="Update account"
    />
  );

  function renderPaymentTab(Tab, permissions = {}) {
    if (payments.error) return <Alert>{payments.error.message}</Alert>;
    if (!payments.data) return <Loader />;
    const canEdit = permissions.canEdit ?? isAdmin;
    const canDelete = permissions.canDelete ?? isAdmin;
    const canEditFinancials = permissions.canEditFinancials ?? isAdmin;
    return (
      <Tab
        trainerId={trainerId}
        trainer={trainer.data}
        data={payments.data}
        reload={payments.reload}
        canEdit={canEdit}
        canDelete={canDelete}
        canEditFinancials={canEditFinancials}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <TrainerHeader trainer={trainer.data} actions={isAdmin ? adminActions : trainerActions} />
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {activeTab === 'details' && <DetailsInfoTab trainer={trainer.data} />}
      {activeTab === 'logins' && (
        <ContactInfoTab
          trainer={trainer.data}
          onEditGreenlite={isAdmin
            ? () => setEditing(true)
            : () => setEditingAccount(true)}
          onEditHirepower={isAdmin
            ? () => setEditing(true)
            : () => setEditingAccount(true)}
        />
      )}
      {activeTab === 'payments' && renderPaymentTab(PaymentsTab, { canEdit: true, canDelete: isAdmin, canEditFinancials: isAdmin })}
      {activeTab === 'commission' && renderPaymentTab(CommissionTab, { trainer: trainer.data })}
    </div>
  );
}
