import React from "react";
import { MapPin, Plus, Trash2, Check, Pencil } from "lucide-react";

const AddressSelector = ({
  addresses,
  selectedId,
  onSelect,
  onAddNew,
  onDelete,
  onEdit,
  selectable = true,
}) => (
  <div className="space-y-3">
    {addresses.length === 0 && (
      <div className="text-center py-10 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
        <MapPin size={32} className="text-gray-300 mx-auto mb-2" />
        <p className="text-sm text-gray-500 font-medium">
          No saved addresses yet — add your delivery location below.
        </p>
      </div>
    )}

    {addresses.map((addr) => {
      const isSelected = selectable && selectedId === addr.id;
      return (
        <div
          key={addr.id}
          onClick={selectable ? () => onSelect(addr.id) : undefined}
          className={`relative w-full p-5 rounded-2xl border-2 transition-all ${
            selectable ? "cursor-pointer" : ""
          } ${
            isSelected
              ? "border-orange-600 bg-orange-50/40 shadow-sm"
              : "border-gray-100 hover:border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-start gap-3 pr-20">
            {selectable && (
              <div
                className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-all ${
                  isSelected ? "border-orange-600 bg-orange-600" : "border-gray-300 bg-white"
                }`}
              >
                {isSelected && <Check size={12} strokeWidth={3} className="text-white" />}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest bg-gray-900 text-white px-2 py-0.5 rounded-md">
                  {addr.label || "Home"}
                </span>
                <p className="font-black text-sm text-gray-900">{addr.fullName}</p>
                {addr.isDefault && (
                  <span className="text-[9px] font-black uppercase tracking-widest text-orange-600">Default</span>
                )}
              </div>
              <p className="text-xs text-gray-500 font-medium">{addr.phone}</p>
              {addr.email && <p className="text-xs text-gray-400">{addr.email}</p>}
              <p className="text-xs text-gray-600 mt-0.5">
                {addr.address}, {addr.province}
              </p>
              {addr.mapUrl && (
                <a
                  href={addr.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 mt-1 text-[10px] font-black uppercase tracking-widest text-green-700 hover:text-orange-600"
                >
                  <MapPin size={11} className="fill-green-600 text-white" /> Pinned on map
                </a>
              )}
            </div>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-1">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(addr);
                }}
                className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                title="Edit address"
                aria-label="Edit address"
              >
                <Pencil size={16} />
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(addr.id);
              }}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Remove address"
              aria-label="Remove address"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      );
    })}

    <button
      onClick={onAddNew}
      className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-500 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50/20 transition-all font-bold text-sm"
    >
      <Plus size={18} /> Add New Address
    </button>
  </div>
);

export default AddressSelector;