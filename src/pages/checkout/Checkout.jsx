import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Truck, Lock } from "lucide-react";
import useCart from "../../hooks/useCart";
import useAuth from "../../hooks/useAuth";
import { storage } from "../../../utils/storage";
import { formatCurrency } from "../../../utils/formatCurrency";
import {
  calcShipping, calcCodFee, getCodMode, getDepositPercent, calcDeposit,
  COD_CASHLESS_ABOVE, POLICY, ORDER_STATUS,
} from "../../../utils/constants";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";
import AddressSelector from "../../components/checkout/AddressSelector";
import ShippingForm from "../../components/checkout/ShippingForm";
import PaymentMethod from "../../components/checkout/PaymentMethod";
import OrderReview from "../../components/checkout/OrderReview";
import AbaPayment from "../../components/checkout/AbaPayment";
import KhqrPayment from "../../components/checkout/KhqrPayment";
import Modal from "../../components/common/Modal";
import ConfirmModal from "../../components/common/ConfirmModal";
import Button from "../../components/common/Button";

const PAYMENT_LABELS = { khqr: "KHQR", aba: "ABA PayWay (Card)", cod: "Cash on Delivery" };

const Checkout = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, subtotal, discountAmount, discountPercent, couponCode, total: afterDiscount, clear } = useCart();

  // Same number is used for the KHQR reference and the saved order
  const [orderRef] = useState(() => `GMX-${Date.now()}`);
  const orderPlaced = useRef(false);

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState(() => storage.get("addresses", []));
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("khqr");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToDeposit, setAgreedToDeposit] = useState(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
  const province = selectedAddress?.province;

  // afterDiscount = subtotal - discount (from useCart)
  const shippingFee = calcShipping(afterDiscount, province, paymentMethod);
  const codFee = calcCodFee(paymentMethod, province);
  const total = afterDiscount + shippingFee + codFee;

  // COD tiers: "full" (all on delivery), "deposit" (X% now by KHQR), "none"
  const codMode = getCodMode(afterDiscount, province);
  const depositPercent = getDepositPercent(afterDiscount, province);
  const isCod = paymentMethod === "cod";
  const needsDeposit = isCod && codMode === "deposit";
  const depositAmount = needsDeposit ? calcDeposit(total, depositPercent) : 0;
  const balanceDue = isCod ? total - depositAmount : 0;
  const balanceByKhqr = isCod && afterDiscount > COD_CASHLESS_ABOVE;
  const canPlace = agreedToTerms && (!needsDeposit || agreedToDeposit);

  // Select the first saved address automatically
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) setSelectedAddressId(addresses[0].id);
  }, [addresses, selectedAddressId]);

  // COD no longer allowed (address/total changed) -> fall back to KHQR
  useEffect(() => {
    if (paymentMethod === "cod" && getCodMode(afterDiscount, province) === "none") {
      setPaymentMethod("khqr");
    }
  }, [province, afterDiscount, paymentMethod]);

  // Deposit consent must be given again whenever the payment setup changes
  useEffect(() => {
    setAgreedToDeposit(false);
  }, [paymentMethod, depositPercent]);

  // Empty cart -> back to cart (skipped right after a successful order)
  useEffect(() => {
    if (items.length === 0 && !orderPlaced.current) navigate("/cart", { replace: true });
  }, [items.length, navigate]);

  if (items.length === 0) return null;

  const saveAddresses = (list) => {
    setAddresses(list);
    storage.set("addresses", list);
  };

  const handleAddAddress = (newAddr) => {
    const isDuplicate = addresses.some(
      (a) =>
        (a.phone ?? "").trim() === newAddr.phone.trim() &&
        (a.address ?? "").trim().toLowerCase() === newAddr.address.trim().toLowerCase()
    );
    if (isDuplicate) return setDuplicateWarning(true);

    saveAddresses([...addresses, newAddr]);
    setSelectedAddressId(newAddr.id);
    setShowAddForm(false);
  };

  const handleDeleteAddress = (id) => {
    const updated = addresses.filter((a) => a.id !== id);
    saveAddresses(updated);
    if (selectedAddressId === id) setSelectedAddressId(updated[0]?.id ?? null);
    setAddressToDelete(null);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!selectedAddress) {
        return alert("Please select or add a shipping address.");
      }
      // Old saved addresses have no province
      if (!selectedAddress.province) {
        return alert("This address has no province. Please add a new address and choose your province.");
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const handleBack = () => (step === 1 ? navigate("/cart") : setStep((s) => s - 1));

  const completeOrder = () => {
    orderPlaced.current = true;

    const newOrder = {
      orderNumber: orderRef,
      trackingNumber: `GMX-TRK-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      date: new Date().toISOString(),
      // COD (full or deposit) waits for the confirmation call
      status: isCod ? ORDER_STATUS.PENDING_CONFIRMATION : ORDER_STATUS.PENDING,
      subtotal,
      discountAmount,
      shippingFee,
      codFee,
      couponCode,
      total,
      items,
      address: selectedAddress,
      paymentMethod,
      depositPercent, // % paid now (COD with deposit only)
      depositAmount,  // paid now
      balanceDue,     // paid to the courier (COD only)
      balanceByKhqr,  // balance paid by KHQR to the shop account, not cash
      depositAgreed: needsDeposit ? agreedToDeposit : null,
      isGuest: !isAuthenticated,
    };

    storage.set("orders", [...storage.get("orders", []), newOrder]);
    clear();
    navigate(`/order-success/${orderRef}`);
  };

  // Full COD: nothing to pay now. Deposit COD, KHQR and ABA: pay first.
  const handlePlaceOrder = () =>
    isCod && !needsDeposit ? completeOrder() : setShowPaymentModal(true);

  const paymentHint = isCod
    ? needsDeposit
      ? `Pay the ${depositPercent}% deposit by KHQR now. The rest is paid on delivery after we confirm by phone.`
      : "Our team will call you to confirm before shipping."
    : paymentMethod === "khqr"
    ? "You'll get a KHQR code to scan with your banking app."
    : "You'll pay securely via ABA PayWay before your order is placed.";

  const placeLabel = isCod
    ? needsDeposit
      ? "Pay Deposit & Place Order"
      : "Place Order"
    : "Place Order & Pay";

  const summaryRow = "flex justify-between text-sm text-gray-400";

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <CheckoutSteps currentStep={step} />

      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)}>
        {paymentMethod === "aba" ? (
          <AbaPayment total={total} onConfirmed={completeOrder} />
        ) : (
          // KHQR for the full amount, or only the deposit for COD
          <KhqrPayment
            total={needsDeposit ? depositAmount : total}
            orderRef={orderRef}
            onConfirmed={completeOrder}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={!!addressToDelete}
        onClose={() => setAddressToDelete(null)}
        onConfirm={() => handleDeleteAddress(addressToDelete)}
        title="Remove this address?"
        description="This address will be removed from your saved list."
        confirmLabel="Remove"
      />

      <ConfirmModal
        isOpen={duplicateWarning}
        onClose={() => setDuplicateWarning(false)}
        onConfirm={() => setDuplicateWarning(false)}
        title="Address already saved"
        description="You already have an address with this phone number and street address."
        confirmLabel="Got it"
        cancelLabel="Close"
      />

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
        {!isAuthenticated && step === 1 && (
          <div className="flex items-start gap-3 p-4 bg-blue-50/60 border border-blue-100 rounded-2xl">
            <Truck size={16} className="text-blue-600 mt-0.5 shrink-0" />
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              Checking out as a guest.{" "}
              <Link to="/register" className="text-blue-600 font-bold underline underline-offset-2">
                Create an account
              </Link>{" "}
              to track this order later.
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Shipping Address</h2>
            {showAddForm ? (
              <ShippingForm onSubmit={handleAddAddress} onCancel={() => setShowAddForm(false)} />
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
              selected={paymentMethod}
              onSelect={setPaymentMethod}
              province={province}
              total={afterDiscount}
            />
            <div className="flex items-start gap-3 p-4 bg-orange-50/60 border border-orange-100 rounded-2xl">
              <Lock size={18} className="text-orange-600 mt-0.5 shrink-0" />
              <p className="text-xs text-gray-600 leading-relaxed font-medium">{paymentHint}</p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Review Order</h2>
            <OrderReview items={items} address={selectedAddress} paymentMethod={paymentMethod} />

            <div className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-100 rounded-2xl">
              <Truck size={18} className="text-orange-600 shrink-0" />
              <p className="text-xs text-gray-600 font-medium">
                Estimated delivery:{" "}
                <span className="font-black text-gray-900">{province === "Phnom Penh" ? "1–3" : "3–5"} business days</span>
                {province ? ` to ${province}` : ""}
              </p>
            </div>

            <div className="p-5 bg-gray-900 rounded-2xl text-white space-y-2">
              <div className={summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discountPercent > 0 && (
                <div className={summaryRow}>
                  <span>Discount ({couponCode})</span>
                  <span className="text-green-400">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className={summaryRow}>
                <span>Shipping</span>
                <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest">
                  {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
                </span>
              </div>
              {codFee > 0 && (
                <div className={summaryRow}>
                  <span>COD Fee</span>
                  <span>{formatCurrency(codFee)}</span>
                </div>
              )}
              <div className={summaryRow}>
                <span>Payment</span>
                <span className="text-white font-bold text-xs uppercase tracking-widest">
                  {PAYMENT_LABELS[paymentMethod]}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-white/10">
                <span className="font-bold uppercase text-xs tracking-widest">Total</span>
                <span className="text-2xl font-black text-orange-500 italic">{formatCurrency(total)}</span>
              </div>

              {/* COD split: what is paid now vs on delivery */}
              {isCod && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  {needsDeposit && (
                    <div className={summaryRow}>
                      <span>Deposit now ({depositPercent}%, KHQR)</span>
                      <span className="text-white font-bold">{formatCurrency(depositAmount)}</span>
                    </div>
                  )}
                  <div className={summaryRow}>
                    <span>Pay on delivery{balanceByKhqr ? " (KHQR)" : ""}</span>
                    <span className="text-white font-bold">{formatCurrency(balanceDue)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Deposit consent (COD with deposit only) */}
            {needsDeposit && (
              <div className="p-4 bg-orange-50/60 border border-orange-100 rounded-2xl space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToDeposit}
                    onChange={(e) => setAgreedToDeposit(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-orange-600 shrink-0"
                  />
                  <span className="text-xs text-gray-700 leading-relaxed font-medium">
                    I understand the deposit policy. {POLICY.refundIfShopCancels} {POLICY.depositNonRefundable}
                  </span>
                </label>
                {balanceByKhqr && (
                  <p className="text-[11px] text-gray-500">
                    The remaining balance is paid by KHQR to our shop account on delivery (no cash).
                  </p>
                )}
              </div>
            )}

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
          </div>
        )}

        {!showAddForm && (
          <div className="flex items-center justify-between pt-6 border-t border-gray-100">
            <Button variant="outline" icon={ArrowLeft} iconPosition="left" onClick={handleBack}>
              Back
            </Button>

            {step < 3 ? (
              <Button variant="primary" icon={ArrowRight} onClick={handleNext}>
                Continue
              </Button>
            ) : (
              <Button variant="accent" onClick={handlePlaceOrder} disabled={!canPlace}>
                {placeLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;