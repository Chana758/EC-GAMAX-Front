import { Link, useLocation } from 'react-router-dom';
import { Hammer, ArrowLeft } from 'lucide-react';
import { btnGhost } from '../../components/admin/AdminUI';

// Admin menu pages that are not built yet (coupons, reviews, banners...)
export default function AdminComingSoon() {
  const section = useLocation().pathname.split('/')[2] ?? '';
  const name = section.replace(/-/g, ' ');

  return (
    <div className="mx-auto mt-10 max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-orange-100 text-[#E55300]">
        <Hammer size={26} />
      </span>
      <h1 className="mt-5 text-xl font-extrabold capitalize text-slate-900">{name || 'This page'}</h1>
      <p className="mt-2 text-sm text-slate-500">This part of the admin is still being built.</p>
      <Link to="/admin" className={`${btnGhost} mt-6`}>
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
    </div>
  );
}
