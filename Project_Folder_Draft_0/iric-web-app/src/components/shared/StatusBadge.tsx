import type { ProjectHealth, HorizonScore, RecordStatus } from '../../types';

interface Props {
  value: ProjectHealth | HorizonScore | RecordStatus | string;
}

const LABEL_MAP: Record<string, string> = {
  Green: '🟢 GREEN',
  Yellow: '🟡 YELLOW',
  Red: '🔴 RED',
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  closed: 'Closed',
  culled: 'Culled',
};

const CLASS_MAP: Record<string, string> = {
  Green: 'green',
  Yellow: 'yellow',
  Red: 'red',
  draft: 'gray',
  submitted: 'blue',
  approved: 'green',
  closed: 'gray',
  culled: 'red',
};

export default function StatusBadge({ value }: Props) {
  return (
    <span className={`badge ${CLASS_MAP[value] ?? 'gray'}`}>
      {LABEL_MAP[value] ?? value}
    </span>
  );
}
