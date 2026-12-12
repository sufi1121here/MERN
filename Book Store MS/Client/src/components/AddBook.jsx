import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { api, getErrorMessage } from '../api/client';
import BookForm from './BookForm';

const AddBook = () => {
  const [values, setValues] = useState({
    name: '',
    author: '',
    imageUrl: '',
    genre: 'General',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!values.name.trim() || !values.author.trim() || !values.imageUrl.trim()) {
      setError('Book name, author, and image URL are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/book/add', values);
      if (res.data.added) {
        message.success('Book added to catalog!');
        navigate('/books');
      } else {
        setError(res.data.message || 'Could not add book.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add book.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BookForm
      title="Add New Book"
      subtitle="Publish a new book to the store catalog."
      submitLabel="Add Book"
      values={values}
      onChange={setValues}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
    />
  );
};

export default AddBook;
