import * as React from 'react';

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange?: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="cc-seg-wrap">
      <span className="cc-label">{label}</span>
      <div className="cc-seg" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          // biome-ignore lint/a11y/useSemanticElements: segmented radio pattern
          <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange?.(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
