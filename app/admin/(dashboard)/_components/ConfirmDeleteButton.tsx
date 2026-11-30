'use client';

import React, { useState } from 'react';

export function ConfirmDeleteButton({
  onConfirm,
  disabled,
}: {
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        className="admin-btn admin-btn-danger"
        disabled={disabled}
        onClick={() => setConfirming(true)}
      >
        <i className="fas fa-trash" /> Delete
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className="admin-btn admin-btn-danger"
        disabled={disabled}
        onClick={async () => {
          setConfirming(false);
          await onConfirm();
        }}
      >
        Confirm Delete
      </button>
      <button
        type="button"
        className="admin-btn admin-btn-ghost"
        disabled={disabled}
        onClick={() => setConfirming(false)}
      >
        Cancel
      </button>
    </>
  );
}
