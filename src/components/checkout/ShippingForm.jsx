import React, { useState } from "react";
import { User, Phone, MapPin, Mail, Truck } from "lucide-react";
import Input from "../common/Input";
import Button from "../common/Button";
import LocationPicker from "./LocationPicker";
import useShopSettings from "../../hooks/useShopSettings";
import { formatCurrency } from "../../../utils/formatCurrency";
import { ADDRESS_FIELD } from "../../../utils/mapOrder";
import getErrorMessage from "../../../utils/getErrorMessage";

// Cambodian mobile: 0XX XXX XXX(X) or +855 XX XXX XXX(X)
const isValidKhPhone = (phone) =>
  /^(\+855|0)\d{8,9}$/.test(phone.replace(/[\s\-().]/g, ""));

// onSubmit(form) may return a promise; a 422 from the server is shown under the fields
const ShippingForm = ({ onSubmit, onCancel, initialValues }) => {
  const { settings, getProvince } = useShopSettings();
  const [form, setForm] = useState({
    label: initialValues?.label || "Home",
    fullName: initialValues?.fullName || "",
    phone: initialValues?.phone || "",
    email: initialValues?.email || "",
    province: initialValues?.province || "", // empty: customer must choose
    address: initialValues?.address || "",
    latitude: initialValues?.latitude ?? null,   // optional map pin
    longitude: initialValues?.longitude ?? null,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handlePin = (spot) => {
    setForm((f) => ({ ...f, latitude: spot?.latitude ?? null, longitude: spot?.longitude ?? null }));
    setErrors((e) => ({ ...e, location: undefined }));
  };
  const pin = form.latitude != null && form.longitude != null ? { latitude: form.latitude, longitude: form.longitude } : null;

  const prov = getProvince(form.province);
  const freeOver = settings?.free_shipping_over;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Please enter the receiver's name.";
    if (!isValidKhPhone(form.phone)) next.phone = "Enter a valid Cambodian phone number (e.g. 012 345 678).";
    if (!form.province) next.province = "Please choose your province.";
    if (form.address.trim().length < 10) next.address = "Please enter a detailed address (house, street, sangkat, khan).";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    setIsSaving(true);
    try {
      await onSubmit({ ...form, id: initialValues?.id });
    } catch (err) {
      const serverErrors = err?.response?.status === 422 ? err.response.data?.errors ?? {} : {};
      const mapped = {};
      Object.entries(serverErrors).forEach(([key, messages]) => {
        if (ADDRESS_FIELD[key]) mapped[ADDRESS_FIELD[key]] = messages[0];
      });
      setErrors(mapped);
      if (Object.keys(mapped).length === 0) setFormError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const fieldError = (name) =>
    errors[name] && <p className="text-xs text-red-500 mt-1 font-medium">{errors[name]}</p>;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6 rounded-2xl border-2 border-gray-100 bg-white shadow-sm">
      <div>
        <Input icon={User} variant="bold" name="fullName" placeholder="Receiver's full name" value={form.fullName} onChange={handleChange} required />
        {fieldError("fullName")}
      </div>

      <div>
        <Input icon={Phone} variant="bold" name="phone" placeholder="Phone number (we call to confirm your order)" value={form.phone} onChange={handleChange} required />
        {fieldError("phone")}
      </div>

      <div>
        <Input icon={Mail} variant="bold" type="email" name="email" placeholder="Email for order updates (optional)" value={form.email} onChange={handleChange} />
        {fieldError("email")}
      </div>

      {/* Province: shows the delivery fee in every option */}
      <div>
        <select
          name="province"
          value={form.province}
          onChange={handleChange}
          required
          disabled={!settings}
          className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 outline-none focus:border-orange-600 disabled:opacity-60"
        >
          <option value="" disabled>
            {settings ? "Select province / city" : "Loading provinces..."}
          </option>
          {settings?.provinces.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name} — delivery {formatCurrency(p.shipping_fee)}
            </option>
          ))}
        </select>
        {fieldError("province")}

        {/* Summary for the chosen province */}
        {prov && (
          <div className="flex items-start gap-2 mt-2 p-3 bg-gray-50 border border-gray-100 rounded-xl">
            <Truck size={14} className="text-orange-600 mt-0.5 shrink-0" />
            <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
              Delivery to <b>{prov.name}</b>: {formatCurrency(prov.shipping_fee)}
              {freeOver > 0 && ` (free on orders over ${formatCurrency(freeOver)})`}, about {prov.delivery_days} business days.{" "}
              {prov.cod_allowed
                ? `Cash on Delivery available${prov.cod_fee ? `, COD fee ${formatCurrency(prov.cod_fee)}` : ", no COD fee"}.`
                : "Cash on Delivery is not available here."}
            </p>
          </div>
        )}
      </div>

      <div>
        <Input icon={MapPin} variant="bold" name="address" placeholder="Full address (house, street, sangkat, khan)" value={form.address} onChange={handleChange} required />
        {fieldError("address")}
      </div>

      <LocationPicker value={pin} province={form.province} onChange={handlePin} error={errors.location} />

      {formError && <p className="text-xs text-red-500 font-bold">{formError}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" fullWidth disabled={isSaving}>
          {isSaving ? "Saving..." : initialValues ? "Save Changes" : "Save Address"}
        </Button>
        <Button type="button" variant="outline" fullWidth onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default ShippingForm;
