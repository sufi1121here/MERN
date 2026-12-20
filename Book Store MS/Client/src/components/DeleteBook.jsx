import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Spin, message } from 'antd';
import { api, getErrorMessage } from '../api/client';

const DeleteBook = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get(`/book/book/${id}`)
      .then((res) => {
        if (active) setBook(res.data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Book not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      const res = await api.delete(`/book/book/${id}`);
      if (res.data.deleted) {
        message.success('Book deleted successfully.');
        navigate('/books');
      } else {
        setError(res.data.message || 'Could not delete book.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete book.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-loader">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: 540 }}>
      <Card>
        <h2 style={{ marginBottom: 12 }}>Confirm Book Deletion</h2>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        {book && (
          <p style={{ color: '#475569', marginBottom: 20 }}>
            Are you sure you want to permanently delete <strong>{book.name}</strong> by{' '}
            <strong>{book.author}</strong>?
          </p>
        )}
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/books" style={{ flex: 1 }}>
            <Button block>Cancel</Button>
          </Link>
          {book && (
            <Button danger type="primary" block loading={deleting} onClick={handleConfirmDelete} style={{ flex: 1 }}>
              Delete Book
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DeleteBook;
