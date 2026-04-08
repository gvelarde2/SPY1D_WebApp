import { useState } from 'react';

export interface LinkableRecord {
  id: string;
  title: string;
  subtitle?: string;
}

interface Props {
  label: string;
  placeholder?: string;
  records: LinkableRecord[];
  selectedId: string;
  onSelect: (id: string) => void;
  required?: boolean;
}

export default function RecordLinker({ label, placeholder, records, selectedId, onSelect, required }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = records.find(r => r.id === selectedId);

  const filtered = records.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    (r.subtitle ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="form-group">
        <label>{label}{required && ' *'}</label>
        <div className="db-link-group">
          <input
            type="text"
            readOnly
            value={selected ? `${selected.title}${selected.subtitle ? ' — ' + selected.subtitle : ''}` : ''}
            placeholder={placeholder ?? 'Select a record...'}
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            🔗 Link
          </button>
          {selectedId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelect('')}>
              ✕
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Select Record</h3>
            <input
              className="modal-search"
              type="text"
              placeholder="Search..."
              value={search}
              autoFocus
              onChange={e => setSearch(e.target.value)}
            />
            <div className="modal-list">
              {filtered.length === 0 && (
                <div className="empty-state">No records found.</div>
              )}
              {filtered.map(r => (
                <div
                  key={r.id}
                  className={`modal-list-item${r.id === selectedId ? ' selected' : ''}`}
                  onClick={() => { onSelect(r.id); setOpen(false); setSearch(''); }}
                >
                  <div className="modal-list-item-title">{r.title}</div>
                  {r.subtitle && <div className="modal-list-item-sub">{r.subtitle}</div>}
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
