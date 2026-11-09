import React, { useState } from "react";
import { User, Phone, MapPin, Mail, Truck } from "lucide-react";
import Input from "../common/Input";
import Button from "../common/Button";
import {
  PROVINCES,
  getProvince,
  FREE_SHIPPING_THRESHOLD,
} from "../../../utils/constants";
import { formatCurrency } from "../../../utils/formatCurrency";

// Cambodian mobile: 0XX XXX XXX(X) or +855 XX XXX XXX(X)
const isValidKhPhone = (phone) =>
  /^(\+855|0)\d{8,9}$/.test(phone.replace(/[\s-]/g, ""));

const ShippingForm = ({ onSubmit, onCancel, initialValues }) => {
  const [form, setForm] = useState({
    label: initialValues?.label || "Home",
    fullName: initialValues?.fullName || "",
    phone: initialValues?.phone || "",
    email: initialValues?.email || "",
    province: initialValues?.province || "", // empty: customer must choose
    address: initialValues?.address || "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const prov = getProvince(form.province);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!isValidKhPhone(form.phone)) next.phone = "Enter a valid Cambodian phone number (e.g. 012 345 678).";
    if (!form.province) next.province = "Please choose your province.";
    if (form.address.trim().length < 10) next.address = "Please enter a detailed address (house, street, sangkat, khan).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({ ...form, id: initialValues?.id ?? Date.now() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 rounded-2xl border-2 border-gray-100 bg-white shadow-sm">
      <Input icon={User} variant="bold" name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} required />

      <div>
        <Input icon={Phone} variant="bold" name="phone" placeholder="Phone Number (we call to confirm COD orders)" value={form.phone} onChange={handleChange} required />
        {errors.phone && <p className="text-xs text-red-500 mt-1 font-medium">{errors.phone}</p>}
      </div>

      <Input icon={Mail} variant="bold" type="email" name="email" placeholder="Email (for order updates)" value={form.email} onChange={handleChange} required />

      {/* Province: shows the delivery fee in every option */}
      <div>
        <select
          name="province"
          value={form.province}
          onChange={handleChange}
          required
          className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 outline-none focus:border-orange-600"
        >
          <option value="" disabled>
            Select province / city
          </option>
          {PROVINCES.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name} — delivery {formatCurrency(p.shipping)}
              {p.codAllowed ? "" : " (no COD)"}
            </option>
          ))}
        </select>
        {errors.province && <p className="text-xs text-red-500 mt-1 font-medium">{errors.province}</p>}

        {/* Summary for the chosen province */}
        {prov && (
          <div className="flex items-start gap-2 mt-2 p-3 bg-gray-50 border border-gray-100 rounded-xl">
            <Truck size={14} className="text-orange-600 mt-0.5 shrink-0" />
            <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
              Delivery to <b>{prov.name}</b>: {formatCurrency(prov.shipping)} (free on orders over ${FREE_SHIPPING_THRESHOLD}).{" "}
              {prov.codAllowed
                ? `Cash on Delivery available${prov.codFee ? `, COD fee ${formatCurrency(prov.codFee)}` : ", no COD fee"}.`
                : "Cash on Delivery is not available here."}
            </p>
          </div>
        )}
      </div>

      <div>
        <Input icon={MapPin} variant="bold" name="address" placeholder="Full Address (House, Street, Sangkat, Khan)" value={form.address} onChange={handleChange} required />
        {errors.address && <p className="text-xs text-red-500 mt-1 font-medium">{errors.address}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" fullWidth>
          {initialValues ? "Save Changes" : "Save Address"}
        </Button>
        <Button type="button" variant="outline" fullWidth onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default ShippingForm;