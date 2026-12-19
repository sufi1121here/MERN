import { Link } from 'react-router-dom';
import { Button, Popconfirm } from 'antd';
import BookCover from './BookCover';

const BookCard = ({ book, role, onDelete, onSelect, deletingId }) => {
  const { _id, name, author, imageUrl, genre, description } = book;

  return (
    <article className="book-card">
      <div onClick={() => onSelect?.(book)}>
        <BookCover imageUrl={imageUrl} name={name} genre={genre || 'General'} />
        <div className="book-details">
          <h3 className="book-title">{name}</h3>
          <p className="book-author">by {author}</p>
          {description && <p className="book-desc-preview">{description}</p>}
        </div>
      </div>

      {role === 'admin' && (
        <div className="book-actions">
          <Link to={`/book/${_id}`} style={{ display: 'block' }}>
            <Button block>Edit</Button>
          </Link>
          <Popconfirm
            title="Delete this book?"
            description={`Remove "${name}" from the catalog?`}
            onConfirm={() => onDelete?.(_id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
            cancelText="Cancel"
          >
            <Button danger block loading={deletingId === _id}>
              Delete
            </Button>
          </Popconfirm>
        </div>
      )}
    </article>
  );
};

export default BookCard;
