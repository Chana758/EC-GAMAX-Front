import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Truck, Lock, AlertTriangle, RefreshCw, Tag, Loader2, X } from "lucide-react";
import useCart from "../../hooks/useCart";
import useShopSettings from "../../hooks/useShopSettings";
import orderApi from "../../api/orderApi";
import couponApi from "../../api/couponApi";
import { formatCurrency, formatPayment, toRiel } from "../../../utils/formatCurrency";
import getErrorMessage from "../../../utils/getErrorMessage";
import {
  mapAddress,
  toAddressBody,
  itemErrors,
  codUnavailableReason,
  PAYMENT_LABELS,
} from "../../../utils/mapOrder";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";
import AddressSelector from "../../components/checkout/AddressSelector";
import ShippingForm from "../../components/checkout/ShippingForm";
import PaymentMethod from "../../components/checkout/PaymentMethod";
import OrderReview from "../../components/checkout/OrderReview";
import ConfirmModal from "../../components/common/ConfirmModal";
import Button from "../../components/common/Button";

// What went wrong, for the red box: a message + per-item messages keyed by variant id
const toProblem = (err) => ({
  message: getErrorMessage(err),
  items: itemErrors(err?.response?.data?.errors),
});

// Login required (route is wrapped in ProtectedRoute). Prices, fees and the total
// come from the server (POST /orders/quote); the cart only sends ids and quantities.
const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, clear, remove } = useCart();
  const { settings, error: settingsError } = useShopSettings();
  const orderPlaced = useRef(false);

  const [step, setStep] = useState(1);

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState(null); // null = first method from the server
  const [note, setNote] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Promo code: `coupon` is a code the server accepted; it is sent with every quote and the order
  const [coupon, setCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  // The coupon the shop is advertising (same one as the home page bar)
  const [promo, setPromo] = useState(null);

  useEffect(() => {
    couponApi.promo().then(setPromo).catch(() => setPromo(null));
  }, []);

  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [problem, setProblem] = useState(null);
  const [notice, setNotice] = useState("");
  const [placing, setPlacing] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
  const province = selectedAddress?.province;
  const methods = settings?.payment_methods ?? [];
  const method = methods.includes(paymentMethod) ? paymentMethod : methods[0];
  const methodProblem = method === "cod" ? codUnavailableReason(settings, province, subtotal) : null;

  // Saved addresses (default first). State is only set when the request finishes.
  const fetchAddresses = () =>
    orderApi
      .addresses()
      .then((list) => {
        const mapped = list.map(mapAddress);
        setAddresses(mapped);
        setSelectedAddressId((current) =>
          mapped.some((a) => a.id === current) ? current : mapped[0]?.id ?? null
        );
        setShowAddForm(mapped.length === 0);
      })
      .catch((err) => setAddressesError(getErrorMessage(err)))
      .finally(() => setAddressesLoading(false));

  const loadAddresses = () => {
    setAddressesLoading(true);
    setAddressesError("");
    fetchAddresses();
  };

  useEffect(() => {
    fetchAddresses();
  }, []); // once on open

  // Empty cart -> back to cart (skipped right after a successful order)
  useEffect(() => {
    if (items.length === 0 && !orderPlaced.current) navigate("/cart", { replace: true });
  }, [items.length, navigate]);

  if (items.length === 0) return null;

  const bodyFor = (cartItems, code = coupon) => ({
    address_id: selectedAddressId,
    payment_method: method,
    items: cartItems.map((i) => ({ variant_id: i.id, quantity: i.quantity })),
    ...(code && { coupon_code: code }),
  });

  const couponMessage = (err) => err?.response?.data?.errors?.coupon_code?.[0];

  const fetchQuote = async (cartItems = items, code = coupon) => {
    setQuoteLoading(true);
    setProblem(null);
    let dropCode = false;
    try {
      setQuote(await orderApi.quote(bodyFor(cartItems, code)));
    } catch (err) {
      if (code && couponMessage(err)) {
        // The code stopped working (expired, used up...): drop it and price again without it
        setCoupon(null);
        setCouponError(couponMessage(err));
        dropCode = true;
      } else {
        setQuote(null);
        setProblem(toProblem(err));
      }
    } finally {
      setQuoteLoading(false);
    }
    if (dropCode) fetchQuote(cartItems, null);
  };

  const applyCode = async (code) => {
    if (!code) return;
    setCouponBusy(true);
    setCouponError("");
    try {
      const next = await orderApi.quote(bodyFor(items, code));
      setQuote(next);
      setCoupon(next.coupon?.code ?? code);
      setCouponInput("");
      setNotice("");
    } catch (err) {
      setCouponError(couponMessage(err) ?? getErrorMessage(err));
    } finally {
      setCouponBusy(false);
    }
  };

  const applyCoupon = (e) => {
    e.preventDefault();
    applyCode(couponInput.trim().toUpperCase());
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError("");
    setNotice("");
    fetchQuote(items, null);
  };

  const handleAddAddress = async (form) => {
    // Errors are thrown back to ShippingForm, which shows them under the fields
    const created = mapAddress(await orderApi.createAddress(toAddressBody(form)));
    setAddresses((list) => [...list, created]);
    setSelectedAddressId(created.id);
    setShowAddForm(false);
  };

  const handleDeleteAddress = async (id) => {
    setAddressToDelete(null);
    try {
      await orderApi.deleteAddress(id);
    } catch (err) {
      setAddressesError(getErrorMessage(err));
    }
    loadAddresses();
  };

  const handleNext = () => {
    if (step === 1 && !selectedAddress) return;
    if (step === 2) {
      if (!method || methodProblem) return;
      setNotice("");
      fetchQuote();
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const handleBack = () => {
    setProblem(null);
    setNotice("");
    step === 1 ? navigate("/cart") : setStep((s) => s - 1);
  };

  // Drop the lines the server refused (sold out / hidden) and price the rest again
  const removeProblemItems = () => {
    const bad = Object.keys(problem?.items ?? {}).map(Number);
    bad.forEach((id) => remove(id));
    const rest = items.filter((i) => !bad.includes(i.id));
    if (rest.length > 0) fetchQuote(rest);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    setProblem(null);
    setNotice("");
    try {
      const order = await orderApi.place({
        ...bodyFor(items),
        note: note.trim() || null,
        expected_total: quote.total,
      });
      orderPlaced.current = true;
      clear();
      navigate(`/order-success/${order.number}`, { replace: true });
    } catch (err) {
      const res = err?.response;
      if (res?.status === 409 && res.data?.code === "price_changed") {
        setQuote(res.data.data); // show the new total; the customer confirms again
        setNotice(res.data.message);
      } else if (res?.status === 422 && coupon && couponMessage(err)) {
        // e.g. the last use was just taken: price without the code, the customer confirms again
        setCoupon(null);
        setCouponError(couponMessage(err));
        setNotice("Your promo code can't be used any more. Please check the new total.");
        fetchQuote(items, null);
      } else {
        setProblem(toProblem(err));
        if (res?.status === 422) setQuote(null);
      }
    } finally {
      setPlacing(false);
    }
  };

  const canContinue =
    (step === 1 && !!selectedAddress && !showAddForm) || (step === 2 && !!method && !methodProblem);
  const canPlace = !!quote && !quoteLoading && !placing && agreedToTerms;
  const summaryRow = "flex justify-between text-sm text-gray-400";
  const problemLines = Object.entries(problem?.items ?? {});

  if (settingsError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-bold text-gray-600">We couldn't load delivery options. Please check your connection.</p>
        <Button variant="outline" icon={RefreshCw} iconPosition="left" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <CheckoutSteps currentStep={step} />

      <ConfirmModal
        isOpen={!!addressToDelete}
        onClose={() => setAddressToDelete(null)}
        onConfirm={() => handleDeleteAddress(addressToDelete)}
        title="Remove this address?"
        description="This address will be removed from your saved list."
        confirmLabel="Remove"
      />

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Shipping Address</h2>

            {addressesError && (
              <div className="flex items-center justify-between gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl">
                <p className="text-xs font-bold text-red-600">{addressesError}</p>
                <button onClick={loadAddresses} className="text-xs font-black uppercase tracking-widest text-red-600 underline">
                  Retry
                </button>
              </div>
            )}

            {addressesLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1].map((n) => (
                  <div key={n} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : showAddForm ? (
              <ShippingForm
                onSubmit={handleAddAddress}
                onCancel={addresses.length > 0 ? () => setShowAddForm(false) : () => navigate("/cart")}
              />
            ) : (
              <AddressSelector
                addresses={addresses}
                selectedId={selectedAddressId}
                onSelect={setSelectedAddressId}
                onAddNew={() => setShowAddForm(true)}
                onDelete={setAddressToDelete}
              />
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Payment Method</h2>
            <PaymentMethod
              selected={method}
              onSelect={setPaymentMethod}
              settings={settings}
              province={province}
              itemsTotal={subtotal}
            />
            {method && !methodProblem && (
              <div className="flex items-start gap-3 p-4 bg-orange-50/60 border border-orange-100 rounded-2xl">
                <Lock size={18} className="text-orange-600 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  {method === "cod"
                    ? `Nothing to pay now. Our team will call ${selectedAddress?.phone} to confirm before shipping.`
                    : `After you place the order, you'll see our KHQR with the exact amount. Pay within ${
                        settings?.khqr?.pay_within_hours ?? 24
                      } hours to keep your items.`}
                </p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Review Order</h2>

            {notice && (
              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                <AlertTriangle size={18} className="text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs font-bold text-amber-800">{notice}</p>
              </div>
            )}

            {problem && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl space-y-3" role="alert">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    {problemLines.length > 0 ? (
                      problemLines.map(([id, msg]) => (
                        <p key={id} className="text-xs font-bold text-red-600">{msg}</p>
                      ))
                    ) : (
                      <p className="text-xs font-bold text-red-600">{problem.message}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {problemLines.length > 0 && (
                    <Button variant="outline" onClick={removeProblemItems}>
                      Remove these items
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => navigate("/cart")}>
                    Edit cart
                  </Button>
                </div>
              </div>
            )}

            {quoteLoading && !quote && (
              <div className="space-y-3" aria-busy="true">
                <div className="h-40 rounded-2xl bg-gray-100 animate-pulse" />
                <div className="h-32 rounded-2xl bg-gray-100 animate-pulse" />
              </div>
            )}

            {quote && (
              <>
                <OrderReview
                  items={quote.items.map((l) => ({ id: l.variant_id, title: l.title, quantity: l.quantity, price: l.unit_price }))}
                  address={selectedAddress}
                  paymentMethod={method}
                />

                <div className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                  <Truck size={18} className="text-orange-600 shrink-0" />
                  <p className="text-xs text-gray-600 font-medium">
                    Estimated delivery:{" "}
                    <span className="font-black text-gray-900">{quote.delivery_days} business days</span> to {quote.province}
                  </p>
                </div>

                <div>
                  <label htmlFor="order-note" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Note for delivery (optional)
                  </label>
                  <textarea
                    id="order-note"
                    rows={2}
                    maxLength={500}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Call before arriving, deliver after 5 PM"
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-600 resize-none"
                  />
                </div>

                {/* Promo code */}
                <div>
                  {!coupon && promo && (
                    <div className="flex items-center justify-between gap-3 p-4 mb-3 bg-orange-50/60 border border-dashed border-orange-300 rounded-2xl">
                      <div className="min-w-0">
                        <p className="text-xs font-black uppercase tracking-widest text-orange-700">🎟️ {promo.code}</p>
                        <p className="text-xs text-gray-600">{promo.label}</p>
                        {promo.min_subtotal > quote.subtotal && (
                          <p className="text-xs font-bold text-gray-500">
                            Add {formatCurrency(promo.min_subtotal - quote.subtotal)} more to use it
                          </p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => applyCode(promo.code)}
                        disabled={couponBusy || quoteLoading || placing || promo.min_subtotal > quote.subtotal}
                      >
                        Use code
                      </Button>
                    </div>
                  )}
                  {coupon ? (
                    <div className="flex items-center justify-between gap-3 p-4 bg-green-50 border border-green-100 rounded-2xl">
                      <div className="flex items-center gap-3 min-w-0">
                        <Tag size={18} className="text-green-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-black uppercase tracking-widest text-green-800">{coupon}</p>
                          {quote.coupon?.label && <p className="text-xs text-green-700 truncate">{quote.coupon.label}</p>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        disabled={quoteLoading || placing}
                        className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-red-500 disabled:opacity-50"
                      >
                        <X size={14} /> Remove
                      </button>
                    </div>
                  ) : couponOpen ? (
                    <form onSubmit={applyCoupon} className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        maxLength={32}
                        autoFocus
                        placeholder="Promo code"
                        aria-label="Promo code"
                        className="min-w-0 flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-wider text-gray-900 outline-none focus:border-orange-600"
                      />
                      <Button type="submit" variant="outline" disabled={couponBusy || !couponInput.trim()}>
                        {couponBusy ? <Loader2 size={16} className="animate-spin" /> : "Apply"}
                      </Button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCouponOpen(true)}
                      className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 hover:underline"
                    >
                      <Tag size={14} /> Have a promo code?
                    </button>
                  )}
                  {couponError && <p className="text-xs font-bold text-red-500 mt-2">{couponError}</p>}
                </div>

                <div className="p-5 bg-gray-900 rounded-2xl text-white space-y-2">
                  <div className={summaryRow}>
                    <span>Subtotal</span>
                    <span>{formatCurrency(quote.subtotal)}</span>
                  </div>
                  {quote.discount > 0 && (
                    <div className={summaryRow}>
                      <span>Discount{quote.coupon?.code ? ` (${quote.coupon.code})` : ""}</span>
                      <span className="text-green-400">-{formatCurrency(quote.discount)}</span>
                    </div>
                  )}
                  <div className={summaryRow}>
                    <span>Shipping</span>
                    {quote.shipping_fee === 0 ? (
                      <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest">Free</span>
                    ) : (
                      <span>{formatCurrency(quote.shipping_fee)}</span>
                    )}
                  </div>
                  {quote.cod_fee > 0 && (
                    <div className={summaryRow}>
                      <span>COD Fee</span>
                      <span>{formatCurrency(quote.cod_fee)}</span>
                    </div>
                  )}
                  <div className={summaryRow}>
                    <span>Payment</span>
                    <span className="text-white font-bold text-xs uppercase tracking-widest">{PAYMENT_LABELS[method]}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-white/10">
                    <span className="font-bold uppercase text-xs tracking-widest">
                      {method === "cod" ? "Pay on delivery" : "Total"}
                    </span>
                    <span className="text-2xl font-black text-orange-500 italic">{formatCurrency(quote.total)}</span>
                  </div>
                  {/* KHQR: what the customer can transfer. With Bakong they pick dollars or riel on the payment page */}
                  {method !== "cod" &&
                    (settings?.khqr?.dynamic && settings.khqr.currencies?.length > 1 ? (
                      <div className={summaryRow}>
                        <span>Pay by KHQR</span>
                        <span className="text-white font-bold text-right">
                          {formatCurrency(quote.total)}
                          <span className="text-gray-400 font-medium"> or </span>
                          {formatPayment(toRiel(quote.total, settings.khqr.khr_per_usd), "KHR")}
                        </span>
                      </div>
                    ) : (
                      quote.payment_currency === "KHR" && (
                        <div className={summaryRow}>
                          <span>Pay by KHQR</span>
                          <span className="text-white font-bold">{formatPayment(quote.payment_amount, "KHR")}</span>
                        </div>
                      )
                    ))}
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-orange-600 shrink-0"
                  />
                  <span className="text-xs text-gray-500 leading-relaxed">
                    I agree to GAMMAX's{" "}
                    <Link to="/terms" target="_blank" className="text-orange-600 font-bold underline underline-offset-2">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" target="_blank" className="text-orange-600 font-bold underline underline-offset-2">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </>
            )}
          </div>
        )}

        {!showAddForm && (
          <div className="flex items-center justify-between pt-6 border-t border-gray-100">
            <Button variant="outline" icon={ArrowLeft} iconPosition="left" onClick={handleBack} disabled={placing}>
              Back
            </Button>

            {step < 3 ? (
              <Button variant="primary" icon={ArrowRight} onClick={handleNext} disabled={!canContinue}>
                Continue
              </Button>
            ) : (
              <Button variant="accent" onClick={handlePlaceOrder} disabled={!canPlace}>
                {placing
                  ? "Placing order..."
                  : notice
                  ? "Confirm New Total"
                  : method === "cod"
                  ? "Place Order"
                  : "Place Order & Pay"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
