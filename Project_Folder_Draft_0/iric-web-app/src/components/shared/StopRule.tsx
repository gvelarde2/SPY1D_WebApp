interface Props {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  submitLabel: string;
  onSubmit: () => void;
  disabled?: boolean;
  variant?: 'red' | 'warning';
}

export default function StopRule({
  label, checked, onChange, submitLabel, onSubmit, disabled, variant = 'red',
}: Props) {
  const btnClass = variant === 'warning' ? 'btn btn-warning btn-full' : 'btn btn-danger btn-full';
  return (
    <div className="stop-rule">
      <h3>🛑 {variant === 'warning' ? 'KRATOS ULTIMATUM' : 'THE STOP RULE'}</h3>
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
        />
        {label}
      </label>
      <button
        type="button"
        className={btnClass}
        disabled={!checked || disabled}
        onClick={onSubmit}
      >
        {submitLabel}
      </button>
    </div>
  );
}
