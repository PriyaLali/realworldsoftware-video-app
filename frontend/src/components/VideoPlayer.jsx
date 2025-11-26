import React, { useEffect, useRef } from 'react';

export default function VideoPlayer({ video }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.load();
      ref.current.play().catch(() => {});
    }
  }, [video]);

  return (
    <div>
      <h2>{video.title}</h2>
      <p style={{ color: '#666' }}>{video.description}</p>
      <video ref={ref} style={{ width: '100%', maxHeight: '70vh' }} controls autoPlay muted>
        <source src={video.stream_url} type="video/mp4" />
      </video>
    </div>
  );
}
