interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatLabel?: (value: number) => string;
}

export function Slider({ value, min, max, step, onChange, formatLabel }: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-1.5">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="vc-slider w-full"
        style={{
          background: `linear-gradient(to right, #3c5df0 0%, #3c5df0 ${percentage}%, #e4e4e7 ${percentage}%, #e4e4e7 100%)`,
        }}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{formatLabel ? formatLabel(min) : min}</span>
        <span className="font-mono text-gray-700">
          {formatLabel ? formatLabel(value) : value}
        </span>
        <span>{formatLabel ? formatLabel(max) : max}</span>
      </div>
    </div>
  );
}
