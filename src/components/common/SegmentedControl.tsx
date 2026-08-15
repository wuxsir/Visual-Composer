import type { ParameterOption } from "@/types";

interface SegmentedControlProps {
  options: ParameterOption[];
  value: string | number;
  onChange: (value: string | number) => void;
}

export function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="flex flex-wrap gap-0.5 rounded-md bg-gray-100 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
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
