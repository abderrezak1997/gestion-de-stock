import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  variant = 'danger'
}) => {
  const { t } = useLanguage();
  
  const getVariantColors = () => {
    switch (variant) {
      case 'danger':
        return {
          bg: 'bg-red-100',
          icon: 'text-red-500',
          button: 'bg-red-600 hover:bg-red-700',
        };
      case 'warning':
        return {
          bg: 'bg-amber-100',
          icon: 'text-amber-500',
          button: 'bg-amber-600 hover:bg-amber-700',
        };
      default:
        return {
          bg: 'bg-blue-100',
          icon: 'text-blue-500',
          button: 'bg-blue-600 hover:bg-blue-700',
        };
    }
  };
  
  const variantColors = getVariantColors();
  
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black"
            onClick={onCancel}
          />
          
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-lg shadow-xl w-full max-w-md z-10 overflow-hidden"
          >
            {/* Header */}
            <div className={`${variantColors.bg} px-6 py-4 flex items-center`}>
              <div className="mr-4">
                <AlertTriangle className={`${variantColors.icon}`} size={24} />
              </div>
              <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            </div>
            
            {/* Body */}
            <div className="px-6 py-4">
              <p className="text-gray-700">{message}</p>
            </div>
            
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 flex justify-end space-x-2">
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {cancelText || t?.cancel || 'إلغاء'}
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 rounded-md shadow-sm text-sm font-medium text-white ${variantColors.button}`}
              >
                {confirmText || t?.confirm || 'تأكيد'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
