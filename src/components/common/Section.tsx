import { useState, type ReactNode } from "react";

interface SectionProps {
  title: string;
  description?: string;
  defaultCollapsed?: boolean;
  children: ReactNode;
  actions?: ReactNode;
}

export function Section({
  title,
  description,
  defaultCollapsed = false,
  children,
  actions,
}: SectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200/70 bg-white">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-gray-50/60"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-gray-800">{title}</span>
          {description && (
            <span className="text-[11px] text-gray-400">{description}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <svg
            className={`h-3.5 w-3.5 text-gray-300 transition-transform duration-200 ${collapsed ? "" : "rotate-180"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {!collapsed && (
        <div className="border-t border-gray-100 px-3 py-3">{children}</div>
      )}
    </div>
  );
}
