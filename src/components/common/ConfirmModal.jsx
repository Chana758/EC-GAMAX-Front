import React from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
}) => (
  <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-xs">
    <div className="text-center">
      <div className="flex justify-center mb-4">
        <div className="bg-red-50 p-3 rounded-full">
          <AlertTriangle size={24} className="text-red-500" />
        </div>
      </div>
      <h3 className="font-black text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 mb-6">{description}</p>

      <div className="flex gap-3">
        <Button variant="outline" fullWidth onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant="accent"
          fullWidth
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  </Modal>
);

export default ConfirmModal;