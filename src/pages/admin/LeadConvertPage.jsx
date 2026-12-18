/** Turns a lead into a trainer: the trainer form starts filled with the lead's details. */
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRightLeft } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import { leadsApi } from '../../api/leadsApi';
import TrainerForm from '../../features/trainers/TrainerForm';
import { leadToFormValues } from '../../features/trainers/trainerFormValues';
import { useFetch } from '../../hooks/useFetch';

export default function LeadConvertPage() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const { data: lead, loading, error } = useFetch(() => leadsApi.get(leadId), [leadId]);

  async function convert(values) {
    const trainer = await leadsApi.convert(leadId, values);
    navigate(`/admin/trainers/${trainer.id}`, { replace: true });
  }

  if (loading) return <Loader />;
  if (error) return <Alert>{error.message}</Alert>;

  return (
    <div className="grid grid-cols-1 gap-6">
      <Link to="/admin/leads" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500">
        <ArrowLeft className="size-4" /> All leads
      </Link>

      <PageHeader
        title={`Convert ${lead.name} to AI trainer`}
        description="Their name, email, phone and LinkedIn are filled in. Add the rest and save."
      />

      {lead.isConverted ? (
        <Alert>This lead has already been converted to a trainer.</Alert>
      ) : (
        <>
          <Alert type="info">
            <span className="inline-flex items-center gap-1.5">
              <ArrowRightLeft className="size-4" /> Saving creates the trainer and marks this lead as converted.
            </span>
          </Alert>
          <TrainerForm
            initialValues={leadToFormValues(lead)}
            submitLabel="Convert to trainer"
            onSubmit={convert}
            onCancel={() => navigate('/admin/leads')}
          />
        </>
      )}
    </div>
  );
}
