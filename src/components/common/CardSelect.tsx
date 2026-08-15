import type { ParameterOption } from "@/types";

interface CardSelectProps {
  options: ParameterOption[];
  value: string | number;
  onChange: (value: string | number) => void;
}

export function CardSelect({ options, value, onChange }: CardSelectProps) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors ${
              active
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-800"
            }`}
            title={opt.description}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
