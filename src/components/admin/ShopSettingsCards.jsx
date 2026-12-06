import { useEffect, useState } from 'react';
import {
  Loader2,
  Truck,
  ShoppingBag,
  Store,
  Bell,
  ShieldCheck,
  Send,
  CheckCircle2,
  ExternalLink,
  Unplug,
} from 'lucide-react';

import settingsAdminApi from '../../api/settingsAdminApi';
import { Field, inputCls, btnPrimary } from './AdminUI';
import { apiError } from './adminHelpers';
import useFlash from '../../hooks/useFlash';
import { forgetShopSettings } from '../../hooks/useShopSettings';

// Admin → Settings: everything that used to need a code change.
const ZONE_LABEL = {
  capital: 'Phnom Penh',
  near: 'Near provinces',
  mid: 'Middle provinces',
  far: 'Far provinces',
};

const num = (v) =>
  v === '' || v === null || v === undefined ? null : Number(v);

const int = (v) =>
  v === '' || v === null || v === undefined ? null : parseInt(v, 10);

const text = (v) =>
  typeof v === 'string' && v.trim() !== '' ? v.trim() : null;

// What each card sends
const PAYLOAD = {
  delivery: (f) => ({
    free_shipping_over: num(f.free_shipping_over),
    free_shipping_for_prepaid: Boolean(f.free_shipping_for_prepaid),

    zones: Object.fromEntries(
      Object.entries(f.zones ?? {}).map(([z, v]) => [
        z,
        {
          shipping_fee: num(v.shipping_fee),
          cod_fee: num(v.cod_fee),
          delivery_days: String(v.delivery_days ?? '').trim(),
        },
      ])
    ),

    provinces: f.provinces,
    cod_excluded_provinces: f.cod_excluded_provinces ?? [],
  }),

  orders: (f) => ({
    payment_methods: f.payment_methods ?? [],
    khqr: {
      pay_within_hours: int(f.khqr?.pay_within_hours),
    },
    cod_max_total: num(f.cod_max_total),
    max_quantity_per_item: int(f.max_quantity_per_item),
    max_addresses: int(f.max_addresses),
  }),

  contact: (f) => ({
    contact: Object.fromEntries(
      ['email', 'phone', 'address', 'hours', 'facebook', 'telegram'].map(
        (k) => [k, text(f.contact?.[k])]
      )
    ),
  }),

  alerts: (f) => ({
    low_stock_at: int(f.low_stock_at),
  }),

  policy: (f) => ({
    policy: {
      warranty: text(f.policy?.warranty) ?? '',
      warranty_short: text(f.policy?.warranty_short) ?? '',
      return_days: int(f.policy?.return_days),
      pc_setup: text(f.policy?.pc_setup) ?? '',
      inspect: text(f.policy?.inspect) ?? '',
      refund_if_shop_cancels:
        text(f.policy?.refund_if_shop_cancels) ?? '',
    },
  }),
};

const clone = (o) => JSON.parse(JSON.stringify(o));

function Card({
  icon: Icon,
  tone,
  title,
  desc,
  dirty,
  busy,
  onSave,
  children,
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
      <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <span
          className={`grid h-10 w-10 place-items-center rounded-2xl ${tone}`}
        >
          <Icon size={20} />
        </span>

        <div>
          <h2 className="font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
        className="space-y-6 p-6"
      >
        {children}

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          {dirty && (
            <span className="text-xs text-amber-600">
              Not saved yet
            </span>
          )}

          <button className={btnPrimary} disabled={busy || !dirty}>
            {busy && (
              <Loader2 size={16} className="animate-spin" />
            )}
            Save
          </button>
        </div>
      </form>
    </section>
  );
}

const Toggle = ({ checked, onChange, label, hint }) => (
  <label className="flex cursor-pointer items-start gap-3">
    <input
      type="checkbox"
      className="mt-1 h-4 w-4 accent-[#E55300]"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />

    <span>
      <span className="block text-sm font-semibold text-slate-700">
        {label}
      </span>

      {hint && (
        <span className="block text-xs text-slate-400">
          {hint}
        </span>
      )}
    </span>
  </label>
);

// Admin → Settings
export default function ShopSettingsCards({ first }) {
  const [saved, setSaved] = useState(null);
  const [form, setForm] = useState(null);

  const [busy, setBusy] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');

  const [flashNode, flash] = useFlash();

  // Telegram states
  const [telegramStatus, setTelegramStatus] = useState(null);
  const [telegramLoading, setTelegramLoading] = useState(true);
  const [telegramBusy, setTelegramBusy] = useState(false);
  const [telegramPending, setTelegramPending] = useState(false);
  const [telegramLinkUrl, setTelegramLinkUrl] = useState('');
  const [telegramError, setTelegramError] = useState('');

  // Load shop settings
  useEffect(() => {
    let alive = true;

    settingsAdminApi
      .shop()
      .then((data) => {
        if (alive) {
          setSaved(data);
          setForm(clone(data));
        }
      })
      .catch((err) => {
        if (alive) {
          setLoadError(apiError(err));
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  // Load Telegram connection status
  useEffect(() => {
    let alive = true;

    settingsAdminApi
      .telegram()
      .then((data) => {
        if (alive) {
          setTelegramStatus(data);
        }
      })
      .catch((err) => {
        if (alive) {
          setTelegramError(apiError(err));
        }
      })
      .finally(() => {
        if (alive) {
          setTelegramLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  // Check Telegram connection after user opens the bot
  useEffect(() => {
    if (!telegramPending) return;

    let alive = true;

    const interval = setInterval(async () => {
      try {
        const data = await settingsAdminApi.telegram();

        if (!alive) return;

        setTelegramStatus(data);

        if (data.connected) {
          setTelegramPending(false);
          setTelegramLinkUrl('');
          setTelegramError('');
          flash('Telegram connected successfully');
        }
      } catch (err) {
        if (alive) {
          setTelegramError(apiError(err));
        }
      }
    }, 2000);

    // Stop checking after 15 minutes
    const timeout = setTimeout(() => {
      if (alive) {
        setTelegramPending(false);
      }
    }, 15 * 60 * 1000);

    return () => {
      alive = false;
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [telegramPending]);

  // Connect Telegram
  const connectTelegram = async () => {
    setTelegramBusy(true);
    setTelegramError('');
    setTelegramLinkUrl('');

    // Open a blank tab immediately to avoid popup blocking
    const popup = window.open('about:blank', '_blank');

    try {
      const data = await settingsAdminApi.connectTelegram();

      if (!data?.url) {
        throw new Error('Telegram connection URL was not returned.');
      }

      setTelegramLinkUrl(data.url);
      setTelegramPending(true);

      if (popup) {
        popup.location.href = data.url;
      }
    } catch (err) {
      if (popup) {
        popup.close();
      }

      setTelegramError(apiError(err));
    } finally {
      setTelegramBusy(false);
    }
  };

  // Disconnect Telegram
  const disconnectTelegram = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to disconnect this Telegram account?'
    );

    if (!confirmed) return;

    setTelegramBusy(true);
    setTelegramError('');

    try {
      const data = await settingsAdminApi.disconnectTelegram();

      setTelegramStatus(data);
      setTelegramPending(false);
      setTelegramLinkUrl('');

      flash('Telegram disconnected successfully');
    } catch (err) {
      setTelegramError(apiError(err));
    } finally {
      setTelegramBusy(false);
    }
  };

  if (!form) {
    return (
      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        {first}

        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-400">
          {loadError || (
            <Loader2 className="mx-auto animate-spin text-[#E55300]" />
          )}
        </div>
      </div>
    );
  }

  const set = (path, value) =>
    setForm((f) => {
      const next = clone(f);
      const keys = path.split('.');
      let o = next;

      keys.slice(0, -1).forEach((k) => {
        o[k] = o[k] ?? {};
        o = o[k];
      });

      o[keys.at(-1)] = value;

      return next;
    });

  const dirty = (card) =>
    JSON.stringify(PAYLOAD[card](form)) !==
    JSON.stringify(PAYLOAD[card](saved));

  const save = async (card, okText) => {
    setBusy(card);

    setErrors((e) => ({
      ...e,
      [card]: '',
    }));

    try {
      const data = await settingsAdminApi.saveShop(
        PAYLOAD[card](form)
      );

      setSaved(data);

      setForm((f) => ({
        ...f,
        ...clone(
          Object.fromEntries(
            Object.keys(PAYLOAD[card](data)).map((k) => [
              k,
              data[k],
            ])
          )
        ),
      }));

      forgetShopSettings();
      flash(okText);
    } catch (err) {
      setErrors((e) => ({
        ...e,
        [card]: apiError(err),
      }));
    } finally {
      setBusy(null);
    }
  };

  const err = (card) =>
    errors[card] && (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
        {errors[card]}
      </p>
    );

  const excluded = new Set(form.cod_excluded_provinces ?? []);
  const methods = new Set(form.payment_methods ?? []);

  const toggleIn = (list, value, on) =>
    on
      ? [...new Set([...(list ?? []), value])]
      : (list ?? []).filter((x) => x !== value);

  return (
    <>
      {flashNode}

      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        <div className="space-y-6">
          {first}

          {/* Delivery */}
          <Card
            icon={Truck}
            tone="bg-sky-50 text-sky-600"
            title="Delivery"
            desc="Fees and days per zone, which province is in which zone, free delivery."
            dirty={dirty('delivery')}
            busy={busy === 'delivery'}
            onSave={() => save('delivery', 'Delivery settings saved')}
          >
            {err('delivery')}

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Free delivery when items total at least"
                hint="0 = delivery is never free."
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    $
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={`${inputCls} pl-8`}
                    value={form.free_shipping_over ?? ''}
                    onChange={(e) =>
                      set('free_shipping_over', e.target.value)
                    }
                    required
                  />
                </div>
              </Field>

              <div className="pt-7">
                <Toggle
                  checked={Boolean(form.free_shipping_for_prepaid)}
                  onChange={(v) =>
                    set('free_shipping_for_prepaid', v)
                  }
                  label="Free delivery for orders paid by KHQR"
                  hint="Encourages paying online. COD orders still pay delivery."
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Zone</th>
                    <th className="px-4 py-2.5">Delivery fee</th>
                    <th className="px-4 py-2.5">COD fee</th>
                    <th className="px-4 py-2.5">Days</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {(form.zone_names ?? Object.keys(form.zones)).map(
                    (z) => (
                      <tr key={z}>
                        <td className="px-4 py-2 font-semibold text-slate-700">
                          {ZONE_LABEL[z] ?? z}
                        </td>

                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={`${inputCls} w-28`}
                            value={form.zones[z]?.shipping_fee ?? ''}
                            onChange={(e) =>
                              set(
                                `zones.${z}.shipping_fee`,
                                e.target.value
                              )
                            }
                            required
                          />
                        </td>

                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className={`${inputCls} w-28`}
                            value={form.zones[z]?.cod_fee ?? ''}
                            onChange={(e) =>
                              set(
                                `zones.${z}.cod_fee`,
                                e.target.value
                              )
                            }
                            required
                          />
                        </td>

                        <td className="px-4 py-2">
                          <input
                            className={`${inputCls} w-24`}
                            placeholder="1-3"
                            value={form.zones[z]?.delivery_days ?? ''}
                            onChange={(e) =>
                              set(
                                `zones.${z}.delivery_days`,
                                e.target.value
                              )
                            }
                            required
                          />
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <p className="-mt-3 text-xs text-slate-400">
              Fees in dollars. Days are business days, e.g. 1-3.
              The COD fee is added only when the customer pays cash.
            </p>

            <details className="rounded-2xl border border-slate-100">
              <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-700">
                Provinces: zone and Cash on Delivery (
                {(form.province_names ?? []).length})
              </summary>

              <div className="grid gap-x-6 gap-y-2 border-t border-slate-100 p-4 sm:grid-cols-2">
                {(form.province_names ??
                  Object.keys(form.provinces ?? {})).map((p) => (
                  <div
                    key={p}
                    className="flex items-center gap-2 text-sm"
                  >
                    <span className="min-w-0 flex-1 truncate text-slate-700">
                      {p}
                    </span>

                    <select
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                      value={form.provinces?.[p] ?? ''}
                      onChange={(e) =>
                        set(`provinces.${p}`, e.target.value)
                      }
                    >
                      {(form.zone_names ?? []).map((z) => (
                        <option key={z} value={z}>
                          {ZONE_LABEL[z] ?? z}
                        </option>
                      ))}
                    </select>

                    <label
                      className="flex items-center gap-1 text-xs text-slate-500"
                      title="Cash on Delivery in this province"
                    >
                      <input
                        type="checkbox"
                        className="accent-[#E55300]"
                        checked={!excluded.has(p)}
                        onChange={(e) =>
                          set(
                            'cod_excluded_provinces',
                            toggleIn(
                              form.cod_excluded_provinces,
                              p,
                              !e.target.checked
                            )
                          )
                        }
                      />
                      COD
                    </label>
                  </div>
                ))}
              </div>
            </details>
          </Card>

          {/* Alerts + Telegram */}
          <Card
            icon={Bell}
            tone="bg-amber-50 text-amber-600"
            title="Alerts"
            desc="Telegram messages to staff who connected the bot."
            dirty={dirty('alerts')}
            busy={busy === 'alerts'}
            onSave={() => save('alerts', 'Alert settings saved')}
          >
            {err('alerts')}

            <Field
              label="Low stock alert"
              hint="Telegram tells staff when an order leaves this many units or fewer of a product option. 0 = off."
            >
              <div className="relative max-w-xs">
                <input
                  type="number"
                  min="0"
                  max="1000"
                  className={`${inputCls} pr-16`}
                  value={form.low_stock_at ?? ''}
                  onChange={(e) =>
                    set('low_stock_at', e.target.value)
                  }
                  required
                />

                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  units
                </span>
              </div>
            </Field>

            {/* Telegram connection */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600">
                  <Send size={20} />
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900">
                    Telegram Notifications
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Connect your admin Telegram account to receive
                    order and shop alerts directly in Telegram.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {telegramLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Checking Telegram connection...
                  </div>
                ) : telegramStatus?.connected ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3">
                      <CheckCircle2
                        size={19}
                        className="shrink-0 text-emerald-600"
                      />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-emerald-700">
                          Connected
                        </p>

                        <p className="truncate text-xs text-emerald-600">
                          {telegramStatus.username
                            ? `@${telegramStatus.username}`
                            : 'Telegram account connected'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={disconnectTelegram}
                      disabled={telegramBusy}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {telegramBusy ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Unplug size={16} />
                      )}

                      Disconnect Telegram
                    </button>
                  </div>
                ) : telegramStatus?.enabled === false ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                    Telegram bot is currently unavailable.
                    Please check the Telegram bot configuration.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />

                      <p className="text-sm font-medium text-slate-600">
                        Not connected
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={connectTelegram}
                      disabled={telegramBusy}
                      className={`${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {telegramBusy ? (
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Send size={16} />
                      )}

                      Connect Telegram
                    </button>

                    {telegramPending && (
                      <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-sky-700">
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                          Waiting for Telegram connection...
                        </div>

                        <p className="mt-1 text-xs text-sky-600">
                          Open the Telegram bot and press Start.
                          This page will update automatically.
                        </p>
                      </div>
                    )}

                    {telegramLinkUrl && (
                      <a
                        href={telegramLinkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-700"
                      >
                        Open Telegram
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {telegramError && (
                <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {telegramError}
                </p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Shop info */}
          <Card
            icon={Store}
            tone="bg-orange-50 text-[#E55300]"
            title="Shop info"
            desc="Shown on the Contact page, the footer, the chat button and invoices."
            dirty={dirty('contact')}
            busy={busy === 'contact'}
            onSave={() => save('contact', 'Shop info saved')}
          >
            {err('contact')}

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" hint="Contact page messages go here.">
                <input
                  type="email"
                  className={inputCls}
                  value={form.contact?.email ?? ''}
                  onChange={(e) =>
                    set('contact.email', e.target.value)
                  }
                  required
                />
              </Field>

              <Field label="Phone">
                <input
                  className={inputCls}
                  placeholder="012 345 678"
                  value={form.contact?.phone ?? ''}
                  onChange={(e) =>
                    set('contact.phone', e.target.value)
                  }
                />
              </Field>

              <Field label="Address">
                <input
                  className={inputCls}
                  placeholder="#12, St 271, Phnom Penh"
                  value={form.contact?.address ?? ''}
                  onChange={(e) =>
                    set('contact.address', e.target.value)
                  }
                />
              </Field>

              <Field label="Opening hours">
                <input
                  className={inputCls}
                  placeholder="8:00 AM – 8:00 PM, every day"
                  value={form.contact?.hours ?? ''}
                  onChange={(e) =>
                    set('contact.hours', e.target.value)
                  }
                />
              </Field>

              <Field label="Facebook page link">
                <input
                  type="url"
                  className={inputCls}
                  placeholder="https://facebook.com/..."
                  value={form.contact?.facebook ?? ''}
                  onChange={(e) =>
                    set('contact.facebook', e.target.value)
                  }
                />
              </Field>

              <Field
                label="Telegram chat link"
                hint="Shown as the chat button, e.g. https://t.me/yourname"
              >
                <input
                  type="url"
                  className={inputCls}
                  placeholder="https://t.me/..."
                  value={form.contact?.telegram ?? ''}
                  onChange={(e) =>
                    set('contact.telegram', e.target.value)
                  }
                />
              </Field>
            </div>

            <p className="text-xs text-slate-400">
              Empty fields are not shown to customers.
            </p>
          </Card>

          {/* Orders */}
          <Card
            icon={ShoppingBag}
            tone="bg-violet-50 text-violet-600"
            title="Orders"
            desc="How customers can pay, and limits on orders."
            dirty={dirty('orders')}
            busy={busy === 'orders'}
            onSave={() => save('orders', 'Order settings saved')}
          >
            {err('orders')}

            <div className="space-y-3">
              <span className="block text-sm font-semibold text-slate-700">
                Ways to pay
              </span>

              <Toggle
                checked={methods.has('khqr')}
                onChange={(on) =>
                  set(
                    'payment_methods',
                    toggleIn(form.payment_methods, 'khqr', on)
                  )
                }
                label="KHQR (Bakong)"
                hint="ABA, ACLEDA, Wing and every Bakong bank app."
              />

              <Toggle
                checked={methods.has('cod')}
                onChange={(on) =>
                  set(
                    'payment_methods',
                    toggleIn(form.payment_methods, 'cod', on)
                  )
                }
                label="Cash on Delivery"
                hint="Staff call to confirm, the courier collects the cash."
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Time to pay a KHQR order"
                hint="Unpaid orders are cancelled after this and the stock goes back."
              >
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="168"
                    className={`${inputCls} pr-16`}
                    value={form.khqr?.pay_within_hours ?? ''}
                    onChange={(e) =>
                      set('khqr.pay_within_hours', e.target.value)
                    }
                    required
                  />

                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    hours
                  </span>
                </div>
              </Field>

              <Field
                label="Largest order total for COD"
                hint="Empty = no limit. Bigger orders must pay by KHQR."
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    $
                  </span>

                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className={`${inputCls} pl-8`}
                    value={form.cod_max_total ?? ''}
                    onChange={(e) =>
                      set('cod_max_total', e.target.value)
                    }
                    placeholder="No limit"
                  />
                </div>
              </Field>

              <Field label="Most of one product per order">
                <input
                  type="number"
                  min="1"
                  max="100"
                  className={inputCls}
                  value={form.max_quantity_per_item ?? ''}
                  onChange={(e) =>
                    set('max_quantity_per_item', e.target.value)
                  }
                  required
                />
              </Field>

              <Field label="Saved addresses per customer">
                <input
                  type="number"
                  min="1"
                  max="50"
                  className={inputCls}
                  value={form.max_addresses ?? ''}
                  onChange={(e) =>
                    set('max_addresses', e.target.value)
                  }
                  required
                />
              </Field>
            </div>
          </Card>

          {/* Promises to customers */}
          <Card
            icon={ShieldCheck}
            tone="bg-emerald-50 text-emerald-600"
            title="Promises to customers"
            desc="Shown in the FAQs, About, Terms and at checkout. Write only what the shop really does."
            dirty={dirty('policy')}
            busy={busy === 'policy'}
            onSave={() => save('policy', 'Promises saved')}
          >
            {err('policy')}

            <Field label="Warranty (full)">
              <textarea
                className={`${inputCls} min-h-[90px]`}
                value={form.policy?.warranty ?? ''}
                onChange={(e) =>
                  set('policy.warranty', e.target.value)
                }
                required
              />
            </Field>

            <Field
              label="Warranty (one line)"
              hint="Home page and About."
            >
              <input
                className={inputCls}
                value={form.policy?.warranty_short ?? ''}
                onChange={(e) =>
                  set('policy.warranty_short', e.target.value)
                }
                required
              />
            </Field>

            <Field
              label="Days to return a faulty product"
              hint="0 = no returns."
            >
              <input
                type="number"
                min="0"
                max="90"
                className={`${inputCls} max-w-[140px]`}
                value={form.policy?.return_days ?? ''}
                onChange={(e) =>
                  set('policy.return_days', e.target.value)
                }
                required
              />
            </Field>

            <Field label="Checking the item on delivery">
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.policy?.inspect ?? ''}
                onChange={(e) =>
                  set('policy.inspect', e.target.value)
                }
                required
              />
            </Field>

            <Field label="Refund when the shop cancels">
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.policy?.refund_if_shop_cancels ?? ''}
                onChange={(e) =>
                  set('policy.refund_if_shop_cancels', e.target.value)
                }
                required
              />
            </Field>

            <Field label="PC setup">
              <textarea
                className={`${inputCls} min-h-[70px]`}
                value={form.policy?.pc_setup ?? ''}
                onChange={(e) =>
                  set('policy.pc_setup', e.target.value)
                }
                required
              />
            </Field>
          </Card>
        </div>
      </div>
    </>
  );
}