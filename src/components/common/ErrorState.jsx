import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button";

const ErrorState = ({
  title = "Something went wrong",
  description = "We couldn't load this content. Please try again.",
  onRetry,
}) => (
  <div className="min-h-[40vh] flex flex-col items-center justify-center px-4 text-center">
    <div className="bg-red-50 p-6 rounded-full mb-6">
      <AlertCircle size={40} className="text-red-400" />
    </div>
    <h3 className="font-black text-gray-900 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 mb-6 max-w-xs">{description}</p>
    {onRetry && (
      <Button variant="outline" icon={RefreshCw} iconPosition="left" onClick={onRetry}>
        Try Again
      </Button>
    )}
  </div>
);

export default ErrorState;