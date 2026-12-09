import * as React from 'react';
import { cx } from '../cx';

export interface FieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'children'> {
  label: string;
  hint?: string;
  error?: string;
  /** When given, renders a native select with these options. */
  options?: { value: string; label: string }[];
}

export function Field({ label, hint, error, options, id, className, ...rest }: FieldProps) {
  const autoId = React.useId();
  const fid = id ?? autoId;
  const msg = error ?? hint;
  return (
    <div className={cx('cc-field', error && 'cc-field-error', className)}>
      <label className="cc-label" htmlFor={fid}>
        {label}
      </label>
      {options ? (
        <select id={fid} defaultValue={rest.defaultValue as string} aria-invalid={!!error}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={fid} aria-invalid={!!error} {...rest} />
      )}
      {msg && <span className="cc-hint">{msg}</span>}
    </div>
  );
}
