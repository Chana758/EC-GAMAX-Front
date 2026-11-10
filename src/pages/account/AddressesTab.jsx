import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import orderApi from "../../api/orderApi";
import { mapAddress, toAddressBody } from "../../../utils/mapOrder";
import getErrorMessage from "../../../utils/getErrorMessage";
import AddressSelector from "../../components/checkout/AddressSelector";
import ShippingForm from "../../components/checkout/ShippingForm";
import ConfirmModal from "../../components/common/ConfirmModal";

// Saved delivery addresses (same list as checkout), stored on the server
const AddressesTab = ({ showToast }) => {
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const fetchAddresses = () =>
    orderApi
      .addresses()
      .then((list) => {
        setAddresses(list.map(mapAddress));
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    fetchAddresses();
  }, []); // once on open

  // Errors are thrown back to ShippingForm, which shows them under the fields
  const handleSaveAddress = async (form) => {
    const isEditing = !!form.id;
    if (isEditing) await orderApi.updateAddress(form.id, toAddressBody(form));
    else await orderApi.createAddress(toAddressBody(form));

    await fetchAddresses();
    setShowAddForm(false);
    setEditingAddress(null);
    showToast?.(isEditing ? "Address updated!" : "Address added!");
  };

  const handleDeleteAddress = async (id) => {
    setAddressToDelete(null);
    try {
      await orderApi.deleteAddress(id);
      await fetchAddresses(); // another address may have become the default
      showToast?.("Address removed.", "info");
    } catch (err) {
      showToast?.(getErrorMessage(err), "error");
    }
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
          <p className="text-gray-400 text-xs font-medium mt-1">Manage the delivery addresses used at checkout.</p>
        </div>
      </div>

      {error && <p className="mb-4 text-xs font-bold text-red-500">{error}</p>}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : showAddForm ? (
        <ShippingForm onSubmit={handleSaveAddress} onCancel={handleCancelForm} initialValues={editingAddress} />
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
    </div>
  );
};

export default AddressesTab;
