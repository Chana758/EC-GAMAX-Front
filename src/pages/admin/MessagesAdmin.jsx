import { useState } from 'react';
import { Mail, Phone, Search, Loader2, Check, RotateCcw, Reply } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import useFlash from '../../hooks/useFlash';
import { Pagination, inputCls, iconAction } from '../../components/admin/AdminUI';
import AdminTabs from '../../components/admin/AdminTabs';
import { apiError } from '../../components/admin/adminHelpers';

const date = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// Admin > Messages: everything sent from the Contact page. Reply by email, then mark it done.
export default function MessagesAdmin() {
  const [filters, setFilters] = useState({ status: 'new', search: '', page: 1 });
  const [search, setSearch] = useState('');
  const { rows, meta, loading, setRows } = useAdminList(shopAdminApi.messages, filters);
  const [busyId, setBusyId] = useState(null);
  const [flashNode, flash] = useFlash();

  const mark = async (m, handled) => {
    setBusyId(m.id);
    try {
      const res = await shopAdminApi.updateMessage(m.id, { handled });
      // Leaves the current tab (new <-> done), except on "All"
      setRows((list) => (filters.status === 'all' ? list.map((x) => (x.id === m.id ? { ...x, handled_at: res.data.handled_at } : x)) : list.filter((x) => x.id !== m.id)));
      flash(res.message);
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}
      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500">Sent from the Contact page (also emailed to the shop and sent to Telegram). Reply by email, then mark it done.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs
          value={filters.status}
          onChange={(status) => setFilters((f) => ({ ...f, status, page: 1 }))}
          tabs={[{ value: 'new', label: 'New', count: meta?.new ?? 0 }, { value: 'handled', label: 'Done' }, { value: 'all', label: 'All' }]}
        />
        <form className="relative min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, search: search.trim(), page: 1 })); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Name, email or words in the message" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : filters.status === 'new' ? 'No new messages. 🎉' : 'No messages here.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((m) => (
              <li key={m.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <a href={`mailto:${m.email}`} className="flex items-center gap-1 text-slate-500 hover:text-[#E55300]"><Mail size={14} />{m.email}</a>
                    {m.phone && <a href={`tel:${m.phone}`} className="flex items-center gap-1 text-slate-500 hover:text-[#E55300]"><Phone size={14} />{m.phone}</a>}
                    <span className="text-xs text-slate-400">{date(m.created_at)}</span>
                    {m.handled_at && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Done</span>}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{m.message}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a className={iconAction} href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to GAMMAX')}`} title="Reply by email"><Reply size={16} /></a>
                  {m.handled_at ? (
                    <button className={iconAction} disabled={busyId === m.id} onClick={() => mark(m, false)} title="Move back to new"><RotateCcw size={16} /></button>
                  ) : (
                    <button className={iconAction} disabled={busyId === m.id} onClick={() => mark(m, true)} title="Mark as done"><Check size={16} /></button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  );
}
