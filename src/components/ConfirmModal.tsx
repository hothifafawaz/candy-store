import React from 'react';
import { AlertTriangle, Trash2, LogOut, XCircle, CheckCircle2, HelpCircle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  icon?: 'trash' | 'logout' | 'cancel' | 'warning' | 'check';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  variant = 'danger',
  icon = 'warning',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const renderIcon = () => {
    switch (icon) {
      case 'trash':
        return <Trash2 className="w-7 h-7 text-rose-600" />;
      case 'logout':
        return <LogOut className="w-7 h-7 text-amber-600" />;
      case 'cancel':
        return <XCircle className="w-7 h-7 text-rose-600" />;
      case 'check':
        return <CheckCircle2 className="w-7 h-7 text-emerald-600" />;
      case 'warning':
      default:
        return <AlertTriangle className="w-7 h-7 text-amber-500" />;
    }
  };

  const getHeaderBg = () => {
    if (variant === 'danger') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (variant === 'warning') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-pink-50 text-pink-700 border-pink-200';
  };

  const getConfirmBtnClass = () => {
    if (variant === 'danger') return 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200';
    if (variant === 'warning') return 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200';
    return 'bg-pink-600 hover:bg-pink-700 text-white shadow-pink-200';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md dir-rtl animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-pink-100 text-[#4a2c2a] space-y-5 transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0 ${getHeaderBg()}`}>
            {renderIcon()}
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-[#4a2c2a]">{title}</h3>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed font-medium">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs font-black shadow-md transition cursor-pointer ${getConfirmBtnClass()}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
