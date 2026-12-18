import LinkedinLink from '../../../components/LinkedinLink';
import { Card, CardHeader } from '../../../components/ui/Card';
import InfoList from '../../../components/ui/InfoList';
import SecretText from '../../../components/ui/SecretText';

function PlatformAccount({ title, account }) {
  return (
    <Card>
      <CardHeader title={title} />
      {account ? (
        <InfoList
          items={[
            { label: 'Email', value: account.email },
            { label: 'Password', value: <SecretText value={account.password} /> },
          ]}
        />
      ) : (
        <p className="text-sm text-slate-500">No account added.</p>
      )}
    </Card>
  );
}

export default function ContactInfoTab({ trainer }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <Card>
        <CardHeader title="Contact" />
        <InfoList
          items={[
            { label: 'Email ID', value: trainer.email },
            { label: 'Phone no.', value: <a href={`tel:${trainer.phone}`} className="font-medium text-indigo-600">{trainer.phone}</a> },
            { label: 'LinkedIn ID', value: trainer.linkedinId && <LinkedinLink value={trainer.linkedinId} /> },
          ]}
        />
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <PlatformAccount title="Greenlite account" account={trainer.greenlite} />
        <PlatformAccount title="Hirepower account" account={trainer.hirepower} />
      </div>
    </div>
  );
}
