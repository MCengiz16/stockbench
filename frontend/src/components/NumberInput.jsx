import React, { useState, useEffect, useRef } from 'react';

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
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  // Keep local string in sync if parent resets value (e.g. form reset)
  // but NOT while the user is actively editing
  useEffect(() => {
    if (focused) return;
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
        // Don't emit yet, wait for blur
      } else {
        const n = decimal ? parseFloat(v) : parseInt(v, 10);
        if (!Number.isNaN(n)) onChange(n);
      }
    }
  }

  function handleFocus(e) {
    setFocused(true);
    // Select all text on focus for easy replacement
    e.target.select();
  }

  function handleBlur() {
    setFocused(false);
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') {
      const fallback = min != null ? min : 0;
      setRaw(String(fallback));
      onChange(fallback);
      return;
    }
    let n = decimal ? parseFloat(raw) : parseInt(raw, 10);
    if (Number.isNaN(n)) {
      const fallback = min != null ? min : 0;
      setRaw(String(fallback));
      onChange(fallback);
      return;
    }
    // Clamp to min
    if (min !== undefined && n < min) {
      n = min;
    }
    // Normalize display (removes leading zeros like "03" → "3")
    const normalized = decimal ? String(n) : String(n);
    setRaw(normalized);
    onChange(n);
  }

  // For allowNegative on mobile: toggle sign button
  function toggleSign() {
    const current = raw === '' || raw === '-' ? 0 : (decimal ? parseFloat(raw) : parseInt(raw, 10));
    const toggled = -(current || 0);
    // Only allow negative toggle if allowNegative, and respect min
    if (!allowNegative && toggled < 0) return;
    if (min !== undefined && toggled < min) return;
    setRaw(String(toggled));
    onChange(toggled);
  }

  if (allowNegative) {
    return (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={toggleSign}
          className="flex-shrink-0 w-11 h-11 flex items-center justify-center border rounded bg-gray-50 active:bg-gray-200 text-lg font-bold text-gray-600 select-none"
          tabIndex={-1}
          aria-label="Toggle positive/negative"
        >
          +/&minus;
        </button>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          className={className}
          value={raw}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />
      </div>
    );
  }

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      className={className}
      value={raw}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...rest}
    />
  );
}
