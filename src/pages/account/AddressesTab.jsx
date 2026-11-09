import React, { useState } from "react";
import { MapPin } from "lucide-react";
import { storage } from "../../../utils/storage";
import AddressSelector from "../../components/checkout/AddressSelector";
import ShippingForm from "../../components/checkout/ShippingForm";
import ConfirmModal from "../../components/common/ConfirmModal";

const AddressesTab = ({ showToast }) => {
  const [addresses, setAddresses] = useState(() => storage.get("addresses", []));
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const isDuplicateAddress = (candidate, excludeId) =>
    addresses.some(
      (a) =>
        a.id !== excludeId &&
        a.phone.trim() === candidate.phone.trim() &&
        a.address.trim().toLowerCase() === candidate.address.trim().toLowerCase()
    );

  const handleSaveAddress = (addr) => {
    if (isDuplicateAddress(addr, addr.id)) {
      setDuplicateWarning(true);
      return;
    }
    const isEditing = addresses.some((a) => a.id === addr.id);
    const updated = isEditing
      ? addresses.map((a) => (a.id === addr.id ? addr : a))
      : [...addresses, addr];

    setAddresses(updated);
    storage.set("addresses", updated);
    setShowAddForm(false);
    setEditingAddress(null);
    showToast?.(isEditing ? "Address updated!" : "Address added!");
  };

  const handleDeleteAddress = (id) => {
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    storage.set("addresses", updated);
    setAddressToDelete(null);
    showToast?.("Address removed.", "info");
  };

  const handleEdit = (addr) => {
    setEditingAddress(addr);
    setShowAddForm(true);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingAddress(null);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-black uppercase italic tracking-tighter text-gray-900 flex items-center gap-2">
            <MapPin size={20} className="text-orange-600" /> Saved Addresses
          </h3>
          <p className="text-gray-400 text-xs font-medium mt-1">
            Manage the delivery addresses used at checkout.
          </p>
        </div>
      </div>

      {showAddForm ? (
        <ShippingForm
          onSubmit={handleSaveAddress}
          onCancel={handleCancelForm}
          initialValues={editingAddress}
        />
      ) : (
        <AddressSelector
          addresses={addresses}
          selectable={false}
          onAddNew={() => setShowAddForm(true)}
          onEdit={handleEdit}
          onDelete={setAddressToDelete}
        />
      )}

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
    </div>
  );
};

export default AddressesTab;