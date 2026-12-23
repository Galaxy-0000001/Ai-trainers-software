import { useMemo, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { leadsApi } from '../../api/leadsApi';
import { trainersApi } from '../../api/trainersApi';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import { useFetch } from '../../hooks/useFetch';
import { LEAD_STATUSES, TRAINER_STATUSES } from '../../utils/constants';

function csvValue(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csvEscape(row) {
  return row.map(csvValue).join(',');
}

function downloadCsv(filename, headers, rows) {
  const content = '\uFEFF' + [csvEscape(headers), ...rows.map(csvEscape)].join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      row.push(value);
      value = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(value);
      if (row.some((item) => item.trim() !== '')) rows.push(row);
      row = [];
      value = '';
    } else {
      value += character;
    }
  }

  row.push(value);
  if (row.some((item) => item.trim() !== '')) rows.push(row);
  return rows;
}

export default function ExportDataPage() {
  const fileInput = useRef(null);
  const [importRows, setImportRows] = useState([]);
  const [importError, setImportError] = useState('');
  const [importFileName, setImportFileName] = useState('');

  const { data: trainers, loading: trainersLoading, error: trainersError } = useFetch(
    () => trainersApi.list(),
    [],
  );
  const { data: leads, loading: leadsLoading, error: leadsError } = useFetch(
    () => leadsApi.list(),
    [],
  );

  const trainerStatusLabel = useMemo(
    () => Object.fromEntries(TRAINER_STATUSES.map((item) => [item.value, item.label])),
    [],
  );
  const leadStatusLabel = useMemo(
    () => Object.fromEntries(LEAD_STATUSES.map((item) => [item.value, item.label])),
    [],
  );

  function exportTrainers() {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Status', 'Role', 'Referral name', 'Project name', 'LinkedIn', 'Check-in number', 'Check-in status', 'Check-in date'];
    const rows = (trainers || []).map((trainer) => [
      trainer.trainerCode,
      trainer.name,
      trainer.email,
      trainer.phone,
      trainerStatusLabel[trainer.status] || trainer.status,
      trainer.role,
      trainer.referralName,
      trainer.optional1,
      trainer.linkedinId,
      trainer.checkInNumber,
      trainer.checkInStatus,
      trainer.checkInDate,
    ]);
    downloadCsv('trainers.csv', headers, rows);
  }

  function exportLeads() {
    const headers = ['Name', 'Email', 'Phone', 'Status', 'LinkedIn', 'Converted', 'Can login'];
    const rows = (leads || []).map((lead) => [
      lead.name,
      lead.email,
      lead.phone,
      leadStatusLabel[lead.status] || lead.status,
      lead.linkedinId,
      lead.isConverted ? 'Yes' : 'No',
      lead.canLogin ? 'Yes' : 'No',
    ]);
    downloadCsv('leads.csv', headers, rows);
  }

  function exportAll() {
    const trainerHeaders = ['Record type', 'Name', 'Email', 'Phone', 'Status'];
    const rows = [
      ...(trainers || []).map((trainer) => [
        'Trainer',
        trainer.name,
        trainer.email,
        trainer.phone,
        trainerStatusLabel[trainer.status] || trainer.status,
      ]),
      ...(leads || []).map((lead) => [
        'Lead',
        lead.name,
        lead.email,
        lead.phone,
        leadStatusLabel[lead.status] || lead.status,
      ]),
    ];
    downloadCsv('all-trainers-and-leads.csv', trainerHeaders, rows);
  }

  function downloadLeadTemplate() {
    downloadCsv(
      'lead-import-template.csv',
      ['Name', 'Email', 'Phone', 'Status'],
      [['Example Name', 'example@email.com', '9876543210', 'Onboarding mail received']],
    );
  }

  async function handleImport(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImportFileName(file.name);
    setImportError('');
    try {
      const rows = parseCsv(await file.text());
      if (rows.length < 2) {
        setImportRows([]);
        setImportError('The CSV must contain a header row and at least one lead.');
        return;
      }

      const headers = rows[0].map((header) => header.trim().toLowerCase());
      const required = ['name', 'email'];
      const missing = required.filter((name) => !headers.includes(name));
      if (missing.length > 0) {
        setImportRows([]);
        setImportError(`Missing required columns: ${missing.join(', ')}`);
        return;
      }

      const index = Object.fromEntries(headers.map((header, position) => [header, position]));
      const statusLabels = Object.fromEntries(LEAD_STATUSES.map((item) => [item.label.toLowerCase(), item.value]));

      setImportRows(rows.slice(1).map((columns) => {
        const statusText = (columns[index.status] || '').trim();
        const statusKey = statusText.toLowerCase();
        return {
          name: (columns[index.name] || '').trim(),
          email: (columns[index.email] || '').trim(),
          phone: (columns[index.phone] || '').trim(),
          status: statusLabels[statusKey] || 'onboarding_mail_received',
          statusLabel: statusLabels[statusKey]
            ? LEAD_STATUSES.find((item) => item.value === statusLabels[statusKey])?.label
            : statusText || 'Onboarding mail received',
        };
      }));
    } catch {
      setImportError('Could not read the selected CSV file.');
      setImportRows([]);
    }
  }

  const loading = trainersLoading || leadsLoading;
  const error = trainersError || leadsError;

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Export data"
        description="Download Excel-compatible CSV files or preview a lead import."
      />

      {error && <Alert>{error.message}</Alert>}
      {loading && <Loader />}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader title="Trainer data" description={`${trainers?.length || 0} trainers`} />
          <Button icon={FileSpreadsheet} onClick={exportTrainers} disabled={loading || !trainers}>
            Export trainers
          </Button>
        </Card>

        <Card>
          <CardHeader title="Lead data" description={`${leads?.length || 0} leads`} />
          <Button icon={FileSpreadsheet} onClick={exportLeads} disabled={loading || !leads}>
            Export leads
          </Button>
        </Card>

        <Card>
          <CardHeader title="All data" description="Trainers and leads in one file" />
          <Button icon={Download} onClick={exportAll} disabled={loading || (!trainers && !leads)}>
            Export all data
          </Button>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Import leads"
          description="Upload a CSV with Name, Email, Phone and Status columns. This is a preview only; it does not save data."
          action={
            <Button variant="secondary" size="sm" icon={Download} onClick={downloadLeadTemplate}>
              Template
            </Button>
          }
        />

        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          onChange={handleImport}
          className="hidden"
        />
        <Button
          variant="secondary"
          icon={Upload}
          onClick={() => fileInput.current?.click()}
        >
          Choose CSV
        </Button>

        {importError && <div className="mt-3"><Alert>{importError}</Alert></div>}
        {importFileName && !importError && (
          <p className="mt-3 text-xs text-slate-500">
            Preview for <span className="font-semibold text-slate-700">{importFileName}</span>
          </p>
        )}

        {importRows.length > 0 && (
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {importRows.map((row, index) => (
                  <tr key={`${row.email}-${index}`}>
                    <td>{row.name || '—'}</td>
                    <td>{row.email || '—'}</td>
                    <td>{row.phone || '—'}</td>
                    <td>{row.statusLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
