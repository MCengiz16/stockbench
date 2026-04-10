import React, { useState, useEffect } from 'react';

// Number input that lets the user fully clear the field, type freely, and
// supports decimals/negatives. Stores raw string locally; emits Number to parent.
//
// Props:
//   value: number (current numeric value)
//   onChange: (n: number) => void
//   decimal: boolean (allow . — default false, integer-only)
//   allowNegative: boolean (default false)
//   min: number (clamped on blur if set)
//   className, placeholder, required, ...
export default function NumberInput({
  value,
  onChange,
  decimal = false,
  allowNegative = false,
  min,
  className = '',
  ...rest
}) {
  const toStr = (n) => (n === null || n === undefined || Number.isNaN(n) ? '' : String(n));
  const [raw, setRaw] = useState(toStr(value));

  // Keep local string in sync if parent resets value (e.g. form reset)
  useEffect(() => {
    const parsed = raw === '' || raw === '-' || raw === '.' || raw === '-.'
      ? NaN
      : Number(raw);
    if (parsed !== value && !(Number.isNaN(parsed) && (value === 0 || value === undefined || value === null))) {
      setRaw(toStr(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const pattern = decimal
    ? (allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/)
    : (allowNegative ? /^-?\d*$/ : /^\d*$/);

  function handleChange(e) {
    const v = e.target.value;
    if (v === '' || pattern.test(v)) {
      setRaw(v);
      if (v === '' || v === '-' || v === '.' || v === '-.') {
        onChange(0);
      } else {
        const n = decimal ? parseFloat(v) : parseInt(v, 10);
        if (!Number.isNaN(n)) onChange(n);
      }
    }
  }

  function handleBlur() {
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      const fallback = min ?? 0;
      setRaw(String(fallback));
      onChange(fallback);
      return;
    }
    const n = decimal ? parseFloat(raw) : parseInt(raw, 10);
    if (!Number.isNaN(n) && min !== undefined && n < min) {
      setRaw(String(min));
      onChange(min);
    }
  }

  return (
    <input
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      className={className}
      value={raw}
      onChange={handleChange}
      onBlur={handleBlur}
      {...rest}
    />
  );
}
