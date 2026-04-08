import type { ReactNode } from 'react';

interface Props {
  title: string;
  children?: ReactNode;
  checkLabel?: string;
  checked?: boolean;
  onCheck?: (v: boolean) => void;
  submitLabel: string;
  onSubmit: () => void;
  disabled?: boolean;
}

export default function AuthBlock({
  title, children, checkLabel, checked, onCheck, submitLabel, onSubmit, disabled,
}: Props) {
  return (
    <div className="auth-block">
      <h3>{title}</h3>
      {children}
      {checkLabel && onCheck !== undefined && (
        <label>
          <input
            type="checkbox"
            checked={checked ?? false}
            onChange={e => onCheck(e.target.checked)}
          />
          {checkLabel}
        </label>
      )}
      <button
        type="button"
        className="btn btn-success btn-full"
        onClick={onSubmit}
        disabled={disabled || (checkLabel !== undefined && !checked)}
      >
        {submitLabel}
      </button>
    </div>
  );
}
