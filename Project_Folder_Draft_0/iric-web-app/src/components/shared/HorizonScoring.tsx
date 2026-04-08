import type { HorizonScore } from '../../types';

interface Props {
  near: HorizonScore;
  mid: HorizonScore;
  long: HorizonScore;
  onChange: (field: 'near' | 'mid' | 'long', value: HorizonScore) => void;
  readOnly?: boolean;
}

const OPTIONS: HorizonScore[] = ['Green', 'Yellow', 'Red'];
const LABELS: Record<HorizonScore, string> = {
  Green: '🟢 Green',
  Yellow: '🟡 Yellow',
  Red: '🔴 Red',
};

export default function HorizonScoring({ near, mid, long, onChange, readOnly }: Props) {
  return (
    <div className="grid-3">
      {([['near', near, 'Near-Term (0–2 yr)'], ['mid', mid, 'Mid-Term (2–5 yr)'], ['long', long, 'Long-Term (5+ yr)']] as const).map(
        ([field, value, label]) => (
          <div className="form-group" key={field}>
            <label>{label}</label>
            <select
              value={value}
              disabled={readOnly}
              onChange={e => onChange(field, e.target.value as HorizonScore)}
            >
              {OPTIONS.map(o => (
                <option key={o} value={o}>{LABELS[o]}</option>
              ))}
            </select>
          </div>
        )
      )}
    </div>
  );
}
