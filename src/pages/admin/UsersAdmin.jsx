import { useState } from 'react';
import { Search, Loader2, Ban, CheckCircle2, MailCheck, Send } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import useFlash from '../../hooks/useFlash';
import usePermission from '../../hooks/usePermission';
import { ConfirmDialog, Pagination, inputCls, iconAction } from '../../components/admin/AdminUI';
import AdminTabs from '../../components/admin/AdminTabs';
import { apiError } from '../../components/admin/adminHelpers';
import { formatCurrency } from '../../../utils/formatCurrency';

const ROLE_CLS = {
  admin: 'bg-[#E55300]/10 text-[#E55300]',
  staff: 'bg-sky-50 text-sky-700',
  customer: 'bg-slate-100 text-slate-600',
};

const ALL_TABS = [
  { value: '', label: 'All' },
  { value: 'admin', label: 'Admins' },
  { value: 'staff', label: 'Staff' },
  { value: 'customer', label: 'Customers' },
  
];
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Admin > Users. Staff only look at customers; admins see everyone, block accounts (signs out everywhere) and change roles.
export default function UsersAdmin() {
  const { hasPermission } = usePermission();
  const canEdit = hasPermission('user.update');

  const [filters, setFilters] = useState({ role: '', status: '', search: '', page: 1 });
  const [search, setSearch] = useState('');
  const { rows, meta, loading, setRows } = useAdminList(shopAdminApi.users, {
    ...filters,
    role: filters.role || undefined,
    status: filters.status || undefined,
    search: filters.search || undefined,
  });
  const [busyId, setBusyId] = useState(null);
  const [blocking, setBlocking] = useState(null);
  const [flashNode, flash] = useFlash();

  const save = async (u, body, okText) => {
    setBusyId(u.id);
    try {
      const res = await shopAdminApi.updateUser(u.id, body);
      setRows((list) => list.map((x) => (x.id === u.id ? { ...x, ...res.data } : x)));
      flash(okText);
      setBlocking(null);
    } catch (err) {
      flash(err?.response?.status === 403 ? 'Only admins can do this.' : apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}
      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Users</h1>
        <p className="text-sm text-slate-500">
          {canEdit
            ? 'Customers and staff. Blocking signs the account out everywhere and stops it from logging in.'
            : 'Your customers and their orders.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {canEdit && (
          <AdminTabs
            value={filters.role}
            onChange={(role) => setFilters((f) => ({ ...f, role, page: 1 }))}
            tabs={ALL_TABS}
          />
        )}
        <select className={`${inputCls} w-auto`} value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="">Active and blocked</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
        <form className="relative min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, search: search.trim(), page: 1 })); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3 text-right">Orders</th>
              <th className="px-5 py-3 text-right">Spent</th>
              <th className="px-5 py-3">Joined</th>
              {canEdit && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr><td colSpan={canEdit ? 6 : 5} className="px-5 py-14 text-center text-slate-400">{loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : 'No users found.'}</td></tr>
            ) : rows.map((u) => (
              <tr key={u.id} className={u.is_active ? '' : 'bg-red-50/40'}>
                <td className="px-5 py-3">
                  <p className="flex items-center gap-2 font-bold text-slate-900">
                    {u.name}
                    {!u.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">Blocked</span>}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">{u.email}{u.email_verified && <MailCheck size={13} className="text-emerald-500" aria-label="Email confirmed" />}</span>
                    {u.phone && <span>{u.phone}</span>}
                    {u.telegram && <span className="flex items-center gap-1 text-sky-600"><Send size={12} />Telegram</span>}
                  </p>
                </td>
                <td className="px-5 py-3">
                  {canEdit ? (
                    <select
                      className={`rounded-lg px-2 py-1 text-xs font-bold ${ROLE_CLS[u.role] ?? ROLE_CLS.customer}`}
                      value={u.role}
                      disabled={busyId === u.id}
                      onChange={(e) => save(u, { role: e.target.value }, `${u.name} is now ${e.target.value}.`)}
                    >
                      <option value="customer">Customer</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className={`rounded-lg px-2 py-1 text-xs font-bold capitalize ${ROLE_CLS[u.role] ?? ROLE_CLS.customer}`}>{u.role}</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right tabular-nums">{u.orders_count}</td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatCurrency(u.spent)}</td>
                <td className="px-5 py-3 text-slate-500">{day(u.created_at)}</td>
                {canEdit && (
                  <td className="px-5 py-3 text-right">
                    {u.is_active ? (
                      <button className={iconAction} title="Block" disabled={busyId === u.id} onClick={() => setBlocking(u)}><Ban size={16} /></button>
                    ) : (
                      <button className={iconAction} title="Unblock" disabled={busyId === u.id} onClick={() => save(u, { is_active: true }, `${u.name} can log in again.`)}><CheckCircle2 size={16} /></button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>

      {blocking && (
        <ConfirmDialog
          title={`Block ${blocking.name}?`}
          message="They are signed out everywhere and can't log in until you unblock them. Their orders stay."
          confirmLabel="Block"
          busy={busyId === blocking.id}
          onConfirm={() => save(blocking, { is_active: false }, `${blocking.name} is blocked.`)}
          onClose={() => setBlocking(null)}
        />
      )}
    </div>
  );
}