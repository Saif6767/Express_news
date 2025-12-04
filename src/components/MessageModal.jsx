// MessageModal.jsx
import React from "react";
import { CheckCircle } from "lucide-react";

// Custom colors for Dainik Bhaskar theme
const customColors = {
  'db-black': '#121212',
  'db-gray': '#282828',
  'db-text': '#e0e0e0',
  'db-yellow': '#ffc107',
};

const MessageModal = ({ isOpen, message, onClose, darkMode }) => {
  if (!isOpen) return null;

  // Dynamic colors based on theme
  const modalBg = darkMode ? customColors['db-gray'] : '#ffffff';
  const modalTextColor = darkMode ? customColors['db-text'] : '#1f2937'; // Tailwind gray-800
  const buttonBg = customColors['db-yellow'];
  const buttonText = customColors['db-black'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div
        className="p-6 rounded-xl max-w-sm w-full shadow-2xl transition-all"
        style={{ backgroundColor: modalBg }}
      >
        <div className="flex flex-col items-center">
          <CheckCircle className="h-10 w-10 text-green-400 mb-3" />
          <h3
            className="text-xl font-semibold mb-4"
            style={{ color: modalTextColor }}
          >
            कार्रवाई सफल
          </h3>
          <p className="text-center text-gray-400 mb-6">{message}</p>
          <button
            onClick={onClose}
            className="w-full font-bold py-2 rounded-lg hover:opacity-90 transition"
            style={{ backgroundColor: buttonBg, color: buttonText }}
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
