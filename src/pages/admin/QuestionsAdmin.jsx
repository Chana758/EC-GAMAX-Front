import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Trash2, Search, Loader2, Send } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import useFlash from '../../hooks/useFlash';
import { ConfirmDialog, Pagination, inputCls, iconAction, btnPrimary } from '../../components/admin/AdminUI';
import AdminTabs from '../../components/admin/AdminTabs';
import { apiError, toImageUrl } from '../../components/admin/adminHelpers';

const date = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Admin > Questions: answer what customers ask on product pages.
// The answer is shown on the product page, and the customer gets an email and a bell message.
export default function QuestionsAdmin() {
  const [filters, setFilters] = useState({ status: 'waiting', search: '', page: 1 });
  const [search, setSearch] = useState('');
  const { rows, meta, loading, setRows, reload } = useAdminList(shopAdminApi.questions, filters);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [flashNode, flash] = useFlash();

  const save = async (q, body) => {
    setBusyId(q.id);
    try {
      const res = await shopAdminApi.updateQuestion(q.id, body);
      setRows((list) => list.map((x) => (x.id === q.id ? res.data : x)));
      setDrafts((d) => ({ ...d, [q.id]: undefined }));
      flash(res.message);
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    setBusyId(deleting.id);
    try {
      await shopAdminApi.deleteQuestion(deleting.id);
      flash('Question deleted.');
      setDeleting(null);
      reload();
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
        <h1 className="text-3xl font-extrabold italic text-slate-900">Questions</h1>
        <p className="text-sm text-slate-500">Customers ask on product pages. Answer here: it appears on the page and the customer is told.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs
          value={filters.status}
          onChange={(status) => setFilters((f) => ({ ...f, status, page: 1 }))}
          tabs={[{ value: 'waiting', label: 'Waiting', count: meta?.waiting ?? 0 }, { value: 'answered', label: 'Answered' }, { value: 'all', label: 'All' }]}
        />
        <form className="relative min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, search: search.trim(), page: 1 })); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Product or words in the question" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : filters.status === 'waiting' ? 'No questions waiting. 🎉' : 'No questions here.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((q) => {
              const draft = drafts[q.id] ?? q.answer ?? '';
              return (
                <li key={q.id} className="space-y-3 p-4">
                  <div className="flex gap-4">
                    {q.product?.image && <img src={toImageUrl(q.product.image)} alt="" className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-contain p-1" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400">
                        {q.product && <Link to={`/product/${q.product.slug}`} target="_blank" className="font-semibold text-[#E55300] hover:underline">{q.product.name}</Link>}
                        {' · '}{q.customer?.name} ({q.customer?.email}) · {date(q.asked_at)}
                        {!q.is_visible && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600">Hidden</span>}
                      </p>
                      <p className="mt-1 whitespace-pre-line font-semibold text-slate-900">{q.question}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button className={iconAction} onClick={() => save(q, { is_visible: !q.is_visible })} disabled={busyId === q.id} title={q.is_visible ? 'Hide from the product page' : 'Show on the product page'}>
                        {q.is_visible ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button className={iconAction} onClick={() => setDeleting(q)} title="Delete (admins only)"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <textarea
                      className={`${inputCls} min-h-[70px] flex-1`}
                      placeholder="Write the answer customers will see…"
                      value={draft}
                      onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                    />
                    <button
                      className={btnPrimary}
                      disabled={busyId === q.id || draft.trim().length < 2 || draft === q.answer}
                      onClick={() => save(q, { answer: draft.trim() })}
                    >
                      <Send size={16} /> {q.answered_at ? 'Update answer' : 'Answer'}
                    </button>
                  </div>
                  {q.answered_at && <p className="text-xs text-slate-400">Answered by {q.answered_by ?? 'staff'} · {date(q.answered_at)}</p>}
                </li>
              );
            })}
          </ul>
        )}
        <Pagination meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>

      {deleting && (
        <ConfirmDialog
          title="Delete this question?"
          message="It and its answer are removed for good."
          busy={busyId === deleting.id}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
