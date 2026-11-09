import React from "react";
import { X } from "lucide-react";
import IconButton from "./IconButton";

const Modal = ({ isOpen, onClose, children, maxWidth = "max-w-sm" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className={`bg-white rounded-3xl p-8 w-full relative shadow-2xl animate-in zoom-in duration-300 ${maxWidth}`}>
        <IconButton
          onClick={onClose}
          icon={X}
          variant="close"
          iconSize={24}
          className="absolute right-4 top-4"
        />
        {children}
      </div>
    </div>
  );
};

export default Modal;