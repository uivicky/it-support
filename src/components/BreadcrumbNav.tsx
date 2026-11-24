import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { BreadcrumbItem } from '../utils/seo';

interface BreadcrumbNavProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  items,
  className = '',
}) => {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((crumb, idx) => {
          const isLast = idx === items.length - 1;
          const isHome = idx === 0 && crumb.item === '/';
          return (
            <li key={`${crumb.item}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
              {idx > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-600"
                />
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-slate-900 dark:text-slate-200 truncate max-w-[260px] sm:max-w-md"
                >
                  {crumb.name}
                </span>
              ) : (
                <Link
                  to={crumb.item}
                  className="inline-flex items-center gap-1 hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors whitespace-nowrap"
                >
                  {isHome && <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  <span>{crumb.name}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
