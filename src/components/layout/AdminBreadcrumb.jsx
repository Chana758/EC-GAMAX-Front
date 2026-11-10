import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import React from 'react'

// Nicer names for some URL parts
const LABELS = {
  admin: 'Admin',
  'activity-log': 'Activity log',
  reports: 'Sales report',
  new: 'New',
};

// "products" -> "Products"; order numbers like GMX-261110-7KQ2 stay as they are
const toLabel = (part) => {
  if (LABELS[part]) return LABELS[part];
  if (/^[A-Z]{2,}-[A-Z0-9-]+$/.test(part)) return part;
  const text = decodeURIComponent(part).replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const AdminBreadcrumb = () => {
  const parts = useLocation().pathname.split('/').filter(Boolean);
  if (parts.length <= 1) return null;

  const crumbs = parts.map((p, i) => ({
    label: toLabel(p),
    to: '/' + parts.slice(0, i + 1).join('/'),
  }));
  const title = crumbs[crumbs.length - 1].label;
  const trail = crumbs.slice(0, -1);  

  return (
    <>
      <span className="hidden h-6 w-px bg-slate-200 sm:block" />
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-1 text-xs font-medium leading-4 text-slate-400">
          {trail.map((c, i) => (
            <li key={c.to} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={12} className="text-slate-300" />}
              <Link to={c.to} className="transition-colors hover:text-[#E55300]">
                {c.label}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-1 truncate text-base font-bold leading-6 text-slate-800">{title}</p>
      </nav>
    </>
  );
}

export default AdminBreadcrumb;
