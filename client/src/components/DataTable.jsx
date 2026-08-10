import React from 'react';

export default function DataTable({ columns, data, onEdit, onDelete, onView, emptyMessage = 'No records found.' }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <p style={{ fontSize: '1rem', fontWeight: 500 }}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="custom-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={{ width: col.width || 'auto' }}>{col.header}</th>
            ))}
            {(onEdit || onDelete || onView) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rIdx) => (
            <tr key={row.id || rIdx}>
              {columns.map((col, cIdx) => (
                <td key={cIdx}>
                  {col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
                </td>
              ))}
              {(onEdit || onDelete || onView) && (
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {onView && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onView(row)}
                        title="View Details"
                      >
                        View
                      </button>
                    )}
                    {onEdit && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(row)}
                        title="Edit Record"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244,63,94,0.3)' }}
                        onClick={() => onDelete(row)}
                        title="Delete Record"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
