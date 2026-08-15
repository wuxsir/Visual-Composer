import type { ParameterOption } from "@/types";

interface ChipSelectProps {
  options: ParameterOption[];
  /** multi-select: 当前选中的值数组 */
  values: (string | number)[];
  onChange: (values: (string | number)[]) => void;
}

export function ChipSelect({ options, values, onChange }: ChipSelectProps) {
  const toggle = (v: string | number) => {
    if (values.includes(v)) {
      onChange(values.filter((x) => x !== v));
    } else {
      onChange([...values, v]);
    }
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = values.includes(opt.value);
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => toggle(opt.value)}
            className={`vc-chip ${active ? "vc-chip-active" : ""}`}
            title={opt.description}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
