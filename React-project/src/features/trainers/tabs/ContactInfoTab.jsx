import { Card, CardHeader } from '../../../components/ui/Card';
import InfoList from '../../../components/ui/InfoList';
import SecretText from '../../../components/ui/SecretText';
import Button from '../../../components/ui/Button';
import { Pencil } from 'lucide-react';

function PlatformAccount({ title, account, action }) {
  return (
    <Card>
      <CardHeader title={title} action={action} />
      {account ? (
        <InfoList
          items={[
            { label: 'Email', value: account.email },
            { label: 'Password', value: <SecretText value={account.password} /> },
          ]}
        />
      ) : (
        <p className="text-xs text-slate-500">No account added.</p>
      )}
    </Card>
  );
}

export default function ContactInfoTab({ trainer, onEditGreenlite, onEditHirepower }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <PlatformAccount
          title="Greenlite account"
          account={trainer.greenlite}
          action={onEditGreenlite && (
            <Button variant="secondary" size="sm" icon={Pencil} onClick={onEditGreenlite}>
              Edit
            </Button>
          )}
        />
        <PlatformAccount
          title="Hirepower account"
          account={trainer.hirepower}
          action={onEditHirepower && (
            <Button variant="secondary" size="sm" icon={Pencil} onClick={onEditHirepower}>
              Edit
            </Button>
          )}
        />
      </div>
    </div>
  );
}
