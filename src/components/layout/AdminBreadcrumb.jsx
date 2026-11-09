import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import React from 'react'

const AdminBreadcrumb = () => {
  const parts = useLocation().pathname.split('/').filter(Boolean);
  if (parts.length <= 1) return null;

  const crumbs = parts.map((p, i) => ({
    label: p.replace(/-/g, ' '),
    to: '/' + parts.slice(0, i + 1).join('/'),
  }));
  const title = crumbs[crumbs.length - 1].label;
  const trail = crumbs.slice(0, -1);  

  return (
    <>
      <span className="hidden h-6 w-px bg-slate-200 sm:block" />
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-1 text-xs font-medium capitalize leading-4 text-slate-400">
          {trail.map((c, i) => (
            <li key={c.to} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={12} className="text-slate-300" />}
              <Link to={c.to} className="transition-colors hover:text-[#E55300]">
                {c.label}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-1 truncate text-base font-bold capitalize leading-6 text-slate-800">{title}</p>
      </nav>
    </>
  );
}

export default AdminBreadcrumb;