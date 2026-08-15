/**
 * ConstraintWarnings（浅色主题）
 */

import { useDesignStore } from "@/store";

const TYPE_STYLES: Record<string, { bg: string; border: string; text: string; label: string; icon: string }> = {
  suggestion: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    label: "建议",
    icon: "💡",
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    label: "警告",
    icon: "⚠",
  },
  "auto-balance": {
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-700",
    label: "自动平衡",
    icon: "⚖",
  },
  "hard-restriction": {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    label: "严格限制",
    icon: "⛔",
  },
};

export function ConstraintWarnings() {
  const results = useDesignStore((s) => s.constraintResults);
  const setParameter = useDesignStore((s) => s.setParameter);

  if (results.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
        <span>✓</span>
        <span>当前参数组合未检测到冲突。</span>
      </div>
    );
  }

  const applySuggestion = (paramId: string, value: unknown) => {
    setParameter(paramId, value);
  };

  return (
    <div className="space-y-2">
      {results.map((r) => {
        const style = TYPE_STYLES[r.type] ?? TYPE_STYLES.warning;
        return (
          <div
            key={r.ruleId}
            className={`rounded-md border px-3 py-2 ${style.bg} ${style.border}`}
          >
            <div className="flex items-start gap-2">
              <span className="text-sm">{style.icon}</span>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold ${style.text}`}>
                    {style.label}
                  </span>
                </div>
                <p className="text-xs text-gray-700">{r.message}</p>
                {r.suggestions && r.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {r.suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applySuggestion(sug.parameterId, sug.value)}
                        className="rounded border border-gray-200 bg-white px-2 py-0.5 text-[11px] text-gray-600 hover:border-brand-500 hover:text-brand-700"
                        title={sug.reason}
                      >
                        应用建议: {sug.reason}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
