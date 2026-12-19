import { useState, useEffect } from 'react';

const BookCover = ({ imageUrl, name, genre }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  return (
    <div className="book-cover-wrapper">
      {imageUrl && !imgError ? (
        <img
          src={imageUrl}
          alt={name || 'Book cover'}
          className="book-image"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="book-cover-fallback">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{name || 'Book Cover'}</span>
        </div>
      )}
      {genre && <span className="book-genre-badge">{genre}</span>}
    </div>
  );
};

export default BookCover;
