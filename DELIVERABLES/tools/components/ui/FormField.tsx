'use client';

import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';

type CommonProps = {
  name: string;
  label: string;
  helpText?: string;
  suffix?: string;
  type: 'number' | 'date' | 'select';
};

type NumberProps = CommonProps & {
  type: 'number';
  value: number | string;
  onChange: (value: number) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'name'>;

type DateProps = CommonProps & {
  type: 'date';
  value: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'name'>;

type SelectProps = CommonProps & {
  type: 'select';
  value: string | number;
  options: Array<{ value: string | number; label: string }>;
  onChange: (value: string) => void;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'name'>;

type Props = NumberProps | DateProps | SelectProps;

/**
 * FormField v4 — input/select con tipografia Geist, border --line, focus accent lime.
 * Label in .label-mono sopra, helpText in --ink-2 sotto.
 */
export default function FormField(props: Props) {
  const { name, label, helpText, suffix, type } = props;

  const labelEl = (
    <label htmlFor={name} className="label-mono block">
      {label}
      {suffix ? <span className="ml-1.5 normal-case text-ink-3">({suffix})</span> : null}
    </label>
  );

  const inputClass =
    'w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-3 transition focus:border-ink focus:outline-none';

  return (
    <div className="space-y-2">
      {labelEl}

      {type === 'select' ? (
        <select
          id={name}
          value={String(props.value)}
          onChange={(e) => (props as SelectProps).onChange(e.target.value)}
          className={inputClass}
        >
          {(props as SelectProps).options.map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'date' ? (
        <input
          id={name}
          type="date"
          value={(props as DateProps).value}
          onChange={(e) => (props as DateProps).onChange(e.target.value)}
          className={inputClass}
        />
      ) : (
        <div className="relative">
          <input
            id={name}
            type="number"
            inputMode="decimal"
            value={String((props as NumberProps).value ?? '')}
            onChange={(e) =>
              (props as NumberProps).onChange(e.target.value === '' ? 0 : Number(e.target.value))
            }
            className={inputClass}
          />
          {suffix ? (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12.5px] text-ink-2">
              {suffix}
            </span>
          ) : null}
        </div>
      )}

      {helpText ? <p className="text-[12px] text-ink-2">{helpText}</p> : null}
    </div>
  );
}