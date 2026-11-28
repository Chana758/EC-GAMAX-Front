import { useEffect, useState } from 'react';
import { Loader2, QrCode, CheckCircle2, AlertTriangle, Coins } from 'lucide-react';
import settingsAdminApi from '../../api/settingsAdminApi';
import { Field, inputCls, btnPrimary } from '../../components/admin/AdminUI';
import { apiError, fieldErrors } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import { forgetShopSettings } from '../../hooks/useShopSettings';
import { formatCurrency, formatPayment, toRiel } from '../../../utils/formatCurrency';
import ShopSettingsCards from '../../components/admin/ShopSettingsCards';

// Admin → Settings: KHQR (riel rate, currency asked first), then delivery, orders, shop info, alerts and promises.

const CURRENCY_LABEL = { USD: 'Dollar $', KHR: 'Riel ៛' };

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function SettingsAdmin() {
  const [saved, setSaved] = useState(null); // what the server has
  const [form, setForm] = useState({ khr_per_usd: '', default_currency: 'USD' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [flashNode, flash] = useFlash();

  useEffect(() => {
    let alive = true;
    settingsAdminApi.payments()
      .then((data) => {
        if (!alive) return;
        setSaved(data);
        setForm({ khr_per_usd: String(data.khr_per_usd), default_currency: data.default_currency });
      })
      .catch((err) => alive && setLoadError(apiError(err)));
    return () => { alive = false; };
  }, []);

  const rate = Number(form.khr_per_usd);
  const changed = saved && (rate !== saved.khr_per_usd || form.default_currency !== saved.default_currency);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const data = await settingsAdminApi.savePayments({ khr_per_usd: rate, default_currency: form.default_currency });
      setSaved(data);
      setForm({ khr_per_usd: String(data.khr_per_usd), default_currency: data.default_currency });
      forgetShopSettings(); // checkout and order pages load the new rate
      flash('Payment settings saved');
    } catch (err) {
      setErrors(fieldErrors(err));
      if (err?.response?.status !== 422) flash(apiError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}

      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">How the shop works. Changes apply to new orders and new QR codes.</p>
      </div>

      <ShopSettingsCards first={
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-red-50 text-red-600"><QrCode size={20} /></span>
          <div>
            <h2 className="font-bold text-slate-900">Payments by KHQR</h2>
            <p className="text-xs text-slate-500">Which currency customers see first, and the riel rate.</p>
          </div>
        </header>

        {!saved ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            {loadError || <Loader2 className="mx-auto animate-spin text-[#E55300]" />}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-6 p-6">
            {saved.bakong ? (
              <p className="flex items-start gap-2.5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>
                  <b>Automatic check is on (Bakong).</b> Each order gets its own QR with the amount, and paid orders
                  confirm by themselves. Customers can pay in: <b>{saved.currencies.map((c) => CURRENCY_LABEL[c]).join(' or ')}</b>.
                </span>
              </p>
            ) : (
              <p className="flex items-start gap-2.5 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <span>
                  <b>Automatic check is off.</b> Customers see the printed QR and tap “I've paid”; staff confirm the money
                  by hand. Set BAKONG_TOKEN and BAKONG_ACCOUNT_ID on the server to turn it on.
                </span>
              </p>
            )}

            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Currency shown first</span>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
                {saved.currencies.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, default_currency: c }))}
                    className={`rounded-lg px-5 py-2 transition ${
                      form.default_currency === c ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {CURRENCY_LABEL[c]}
                  </button>
                ))}
              </div>
              <span className="mt-1 block text-xs text-slate-400">
                {saved.currencies.length > 1
                  ? 'The payment page opens in this currency; customers can switch to the other one.'
                  : 'The shop’s account takes one currency only (BAKONG_CURRENCIES on the server).'}
              </span>
              {errors.default_currency && <span className="mt-1 block text-xs font-medium text-red-600">{errors.default_currency}</span>}
            </div>

            <Field
              label="Riel for one dollar"
              error={errors.khr_per_usd}
              hint="Check your bank’s rate and change it when it moves. New QRs use the new rate (rounded up to 100 ៛); a QR already shown keeps its amount."
            >
              <div className="relative max-w-xs">
                <Coins size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  min="1000"
                  max="10000"
                  step="1"
                  className={`${inputCls} pl-10 pr-16`}
                  value={form.khr_per_usd}
                  onChange={(e) => setForm((f) => ({ ...f, khr_per_usd: e.target.value }))}
                  required
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">៛ / $1</span>
              </div>
            </Field>

            {rate >= 1000 && (
              <div className="grid gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:grid-cols-3">
                {[10, 100, 1000].map((usd) => (
                  <span key={usd}>
                    {formatCurrency(usd)} = <b className="text-slate-800">{formatPayment(toRiel(usd, rate), 'KHR')}</b>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <span className="text-xs text-slate-400">
                {saved.updated_at ? `Last changed ${when(saved.updated_at)}${saved.updated_by ? ` by ${saved.updated_by}` : ''}` : 'Using the default from the server config.'}
              </span>
              <button className={btnPrimary} disabled={busy || !changed}>
                {busy && <Loader2 size={16} className="animate-spin" />}
                Save
              </button>
            </div>
          </form>
        )}
      </section>
      } />
    </div>
  );
}
