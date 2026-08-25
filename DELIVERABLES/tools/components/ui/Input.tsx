import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';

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
 * Input — wrapper per number/date/select coerente col design system.
 * Label, helpText, suffix (es. €, anni, %), focus ring verde menta via .input-field.
 */
export default function Input(props: Props) {
  const { name, label, helpText, suffix, type } = props;

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-secondary-fg">
        {label}
        {suffix ? (
          <span className="ml-1 text-xs text-tertiary-fg">({suffix})</span>
        ) : null}
      </label>

      <div className="flex items-center gap-2">
        {type === 'select' ? (
          <SelectField {...(props as SelectProps)} />
        ) : type === 'date' ? (
          <DateField {...(props as DateProps)} />
        ) : (
          <NumberField {...(props as NumberProps)} />
        )}

        {suffix && type !== 'select' && type !== 'date' ? (
          <span className="min-w-[3rem] text-xs text-tertiary-fg">{suffix}</span>
        ) : null}
      </div>

      {helpText ? <p className="text-xs text-tertiary-fg">{helpText}</p> : null}
    </div>
  );
}

function NumberField(props: NumberProps) {
  const { name, type, value, onChange, ...rest } = props;
  return (
    <input
      id={name}
      type="number"
      inputMode="decimal"
      value={String(value ?? '')}
      onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      className="input-field"
      {...rest}
    />
  );
}

function DateField(props: DateProps) {
  const { name, type, value, onChange, ...rest } = props;
  return (
    <input
      id={name}
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-field"
      {...rest}
    />
  );
}

function SelectField(props: SelectProps) {
  const { name, type, value, options, onChange, ...rest } = props;
  return (
    <select
      id={name}
      value={String(value)}
      onChange={(e) => onChange(e.target.value)}
      className="input-field"
      {...rest}
    >
      {options.map((opt) => (
        <option key={String(opt.value)} value={String(opt.value)}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}