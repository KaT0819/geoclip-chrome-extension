/**
 * ToastNotification component: displays transient messages at bottom-right corner.
 */
import React, { useEffect } from 'react';

interface ToastNotificationProps {
  message: string;
  show: boolean;
  onClose: () => void;
}

export default function ToastNotification({ message, show, onClose }: ToastNotificationProps) {
  // Auto-close toast after 3 seconds when visible
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  // Do not render anything if not showing
  if (!show) return null;

  // Render toast message container
  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded shadow-lg z-50 animate-fade-in-up">
      {message}
    </div>
  );
}
