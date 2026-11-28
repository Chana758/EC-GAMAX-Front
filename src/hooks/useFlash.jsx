import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

// ====== FLASH MESSAGE (tiny toast) ======
export default function useFlash() {
  const [flash, setFlash] = useState(null);
  const timer = useRef();

  const show = useCallback((message, type = 'success') => {
    clearTimeout(timer.current);
    setFlash({ message, type });
    timer.current = setTimeout(() => setFlash(null), 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const node = flash && (
    <div
      role="status"
      className={`fixed right-6 top-24 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
        flash.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
      }`}
    >
      {flash.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      {flash.message}
    </div>
  );

  return [node, show];
}
