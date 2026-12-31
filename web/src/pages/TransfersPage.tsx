import { useState } from 'react'
import { api, type Transfer } from '../lib/api'
import { dateTime, eur, ibanGroups } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { LoadError } from '../components/LoadError'
import { reason, t, td } from '../lib/i18n'

export const STATUS_LABEL = (s: Transfer['status']) =>
  ({ COMPLETED: t('Concluída', 'Completed'), PENDING_REVIEW: t('Em análise', 'Under review'), REJECTED: t('Recusada', 'Declined') })[s]

export function StatusPill({ status }: { status: Transfer['status'] }) {
  return <span className={`pill status-${status.toLowerCase()}`}>{STATUS_LABEL(status)}</span>
}

export function TransfersPage() {
  const transfers = useAsync(() => api<Transfer[]>('/api/transfers?limit=100'))
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Transfer['status'] | ''>('')
  // O IBAN procura-se com ou sem espaços, e o descritivo como aparece no ecrã
  const words = query.trim().toLowerCase()
  const compact = words.replace(/\s/g, '')
  const shown = (transfers.data ?? []).filter(
    (x) =>
      (!status || x.status === status) &&
      (!words || [x.beneficiaryName, td(x.description)].some((v) => v.toLowerCase().includes(words)) || x.destinationIban.toLowerCase().includes(compact)),
  )
  return (
    <div className="page">
      <h1>{t('Histórico de transferências', 'Transfer history')}</h1>
      <section className="card">
        {transfers.error && <LoadError retry={transfers.reload} />}
        {!transfers.data && !transfers.error && <div className="skeleton" style={{ height: 300 }} />}
        {transfers.data?.length === 0 && <p className="muted">{t('Ainda não fez transferências.', 'You have not made any transfers yet.')}</p>}
        {!!transfers.data?.length && (
          <div className="filters">
            <input type="search" aria-label={t('Procurar transferências', 'Search transfers')} placeholder={t('Nome, descritivo ou IBAN', 'Name, reference or IBAN')} value={query} onChange={(e) => setQuery(e.target.value)} />
            <select aria-label={t('Estado', 'Status')} value={status} onChange={(e) => setStatus(e.target.value as Transfer['status'] | '')}>
              <option value="">{t('Todos os estados', 'All statuses')}</option>
              {(['COMPLETED', 'PENDING_REVIEW', 'REJECTED'] as const).map((s) => <option key={s} value={s}>{STATUS_LABEL(s)}</option>)}
            </select>
          </div>
        )}
        {!!transfers.data?.length && shown.length === 0 && <p className="muted empty" role="status">{t('Nenhuma transferência corresponde à procura.', 'No transfer matches your search.')}</p>}
        {shown.length > 0 && (
          <table className="table stack">
            <thead>
              <tr>
                <th>{t('Data', 'Date')}</th>
                <th>{t('Beneficiário', 'Beneficiary')}</th>
                <th>{t('Descritivo', 'Reference')}</th>
                <th className="num">{t('Valor', 'Amount')}</th>
                <th>{t('Estado', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((t) => (
                <tr key={t.id}>
                  <td>{dateTime(t.createdAt)}</td>
                  <td>
                    <strong>{t.beneficiaryName}</strong>
                    <div className="muted small mono">{ibanGroups(t.destinationIban)}</div>
                  </td>
                  <td>{td(t.description)}</td>
                  <td className="num">{eur(t.amount)}</td>
                  <td>
                    <StatusPill status={t.status} />
                    {t.reasons.length > 0 && t.status !== 'COMPLETED' && (
                      <div className="muted small">{t.reasons.map(reason).join(' · ')}</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
