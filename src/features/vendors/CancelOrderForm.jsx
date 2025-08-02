import { useState } from "react";
import { Button } from "../../ui/Button";

export default function CancelOrderForm({ onCancel, onSubmit }) {
  const [reason, setReason] = useState("");

  return (
    <div>
      <p className="text-sm text-gray-700 mb-2">
        Provide a reason for cancellation:
      </p>
      <textarea
        className="w-full border border-gray-300 rounded p-2"
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="e.g. Out of stock, payment issue, etc."
      />

      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onCancel} className="bg-gray-200 text-gray-700">
          Close
        </Button>
        <Button
          onClick={() => {
            if (reason.trim()) onSubmit(reason.trim());
          }}
          className="bg-red-600 text-white"
        >
          Confirm Cancel
        </Button>
      </div>
    </div>
  );
}
