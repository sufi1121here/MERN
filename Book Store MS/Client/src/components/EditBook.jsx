import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Spin, message } from 'antd';
import { api, getErrorMessage } from '../api/client';
import BookForm from './BookForm';

const EditBook = () => {
  const [values, setValues] = useState({
    name: '',
    author: '',
    imageUrl: '',
    genre: 'General',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/book/book/${id}`)
      .then((res) => {
        if (!active) return;
        setValues({
          name: res.data.name || '',
          author: res.data.author || '',
          imageUrl: res.data.imageUrl || '',
          genre: res.data.genre || 'General',
          description: res.data.description || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, 'Failed to load book details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!values.name.trim() || !values.author.trim() || !values.imageUrl.trim()) {
      setError('Book name, author, and image URL are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.put(`/book/book/${id}`, values);
      if (res.data.updated) {
        message.success('Book updated successfully!');
        navigate('/books');
      } else {
        setError(res.data.message || 'Could not update book.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update book.'));
    } finally {
      setSubmitting(false);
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
    <BookForm
      title="Edit Book"
      subtitle="Update book details and cover information."
      submitLabel="Save Changes"
      values={values}
      onChange={setValues}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
    />
  );
};

export default EditBook;
