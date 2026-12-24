/** Admin home: headline numbers and charts for trainers, leads, money and projects. */
import { ArrowDownToLine, CalendarCheck, CircleAlert, FolderKanban, HandCoins, Landmark, ListChecks, PartyPopper, UserPlus, Users, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { dashboardApi } from '../../api/dashboardApi';
import CommissionDueCard from '../../features/dashboard/CommissionDueCard';
import GrowthChart from '../../features/dashboard/GrowthChart';
import MoneyFlowChart from '../../features/dashboard/MoneyFlowChart';
import StatusChart from '../../features/dashboard/StatusChart';
import TopEarnersChart from '../../features/dashboard/TopEarnersChart';
import TypeChart from '../../features/dashboard/TypeChart';
import { useAuth } from '../../auth/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { formatMoney, formatNumber, formatPercent } from '../../utils/format';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(() => dashboardApi.get(), []);

  if (loading && !data) return <Loader />;
  if (error) return <Alert>{error.message}</Alert>;

  const { trainers, leads, payments, projects, monthly } = data;
  const needsYouToday = data.needsYouToday ?? {
    paymentsToFollowUp: 0,
    checkInsDueToday: 0,
    checkInsDue: 0,
  };

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} description="Here is how your AI trainers are doing." />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Users} tone="indigo" label="AI trainers" value={formatNumber(trainers.total)} hint={`${trainers.active} active`} />
        <StatCard
          icon={UserPlus}
          tone="sky"
          label="Leads"
          value={formatNumber(leads.total)}
          hint={`${leads.converted} converted · ${formatPercent(leads.conversionRate)} conversion`}
        />
        <StatCard icon={ArrowDownToLine} tone="indigo" label="Withdrawn from Greenlite" value={formatMoney(payments.totalWithdrawn)} />
        <StatCard icon={Landmark} tone="emerald" label="Received in bank" value={formatMoney(payments.totalReceived)} />
        <StatCard icon={HandCoins} tone="violet" label="Commission paid to us" value={formatMoney(payments.totalCommissionPaid)} />
        <StatCard
          icon={CircleAlert}
          tone={payments.awaitingCommissionCount > 0 ? 'amber' : 'slate'}
          label="Payments awaiting commission"
          value={formatNumber(payments.awaitingCommissionCount)}
        />
        <StatCard
          icon={ListChecks}
          tone="sky"
          label="Tasks completed"
          value={formatNumber(projects.tasksCompleted)}
          hint={`${formatNumber(projects.tasksPaid)} paid`}
        />
        <StatCard
          icon={FolderKanban}
          tone="emerald"
          label="Active projects"
          value={formatNumber(projects.active)}
          hint={`${formatNumber(projects.total)} in total`}
        />
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Needs you today</h2>
        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          <Link
            to="/admin/trainers"
            className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Wallet className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">Payments to follow up</p>
              <p className="mt-0.5 text-xs text-slate-500">Approved, not in bank yet</p>
            </div>
            <strong className="ml-auto text-lg tabular-nums text-slate-900">
              {formatNumber(needsYouToday.paymentsToFollowUp)}
            </strong>
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${needsYouToday.checkInsDue === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-violet-50 text-violet-600'}`}>
              {needsYouToday.checkInsDue === 0
                ? <PartyPopper className="size-5" aria-hidden="true" />
                : <CalendarCheck className="size-5" aria-hidden="true" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                {needsYouToday.checkInsDue === 0 ? 'All commission collected' : 'Check-ins due'}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {needsYouToday.checkInsDue === 0
                  ? 'Nothing pending from trainers'
                  : `${formatNumber(needsYouToday.checkInsDue)} check-ins pending`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <MoneyFlowChart data={monthly.money} className="xl:col-span-2" />
        <TypeChart data={trainers.byType} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <StatusChart data={trainers.byStatus} />
        <GrowthChart data={monthly.growth} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TopEarnersChart data={data.topEarners} />
        <CommissionDueCard data={data.commissionDue} />
      </div>
    </div>
  );
}
