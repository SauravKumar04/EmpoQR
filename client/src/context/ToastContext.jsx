import { createContext, useContext, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
const ToastContext = createContext();
export function ToastProvider({ children }) { const [toast, setToast] = useState(null); const show = (message, type = 'success') => { setToast({ message, type }); window.setTimeout(() => setToast(null), 3500); }; return <ToastContext.Provider value={show}>{children}{toast && <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm shadow-lg ${toast.type === 'error' ? 'bg-red-700' : 'bg-navy-700'} text-white`}>{toast.type === 'error' ? <XCircle size={18} /> : <CheckCircle2 size={18} />}{toast.message}</div>}</ToastContext.Provider>; }
export const useToast = () => useContext(ToastContext);
