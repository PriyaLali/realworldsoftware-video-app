import React from 'react';

export default function VideoList({ videos = [], onSelect, current }) {
  return (
    <div>
      {videos.map(v => (
        <div key={v.id} style={{
          padding: 8, marginBottom: 6, borderRadius: 6,
          background: current && current.id === v.id ? '#eef' : '#fff',
          cursor: 'pointer'
        }} onClick={() => onSelect(v)}>
          <div style={{ fontWeight: '600' }}>{v.title}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{v.description}</div>
        </div>
      ))}
    </div>
  );
}
