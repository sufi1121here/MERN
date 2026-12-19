import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Empty, Input, Modal, Pagination, Select, Spin, Tag, message } from 'antd';
import { api, getErrorMessage } from '../api/client';
import BookCard from './BookCard';
import BookCover from './BookCover';
import '../CSS/Book.css';

const PAGE_SIZE = 8;

const Books = ({ role }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const [activeBook, setActiveBook] = useState(null);

  const fetchBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/book/books');
      setBooks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load books from server.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const genreOptions = useMemo(() => {
    const genres = new Set(books.map((b) => b.genre || 'General'));
    return ['all', ...Array.from(genres).sort((a, b) => a.localeCompare(b))];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = books.filter((book) => {
      const bookGenre = book.genre || 'General';
      const matchesGenre = selectedGenre === 'all' || bookGenre === selectedGenre;
      const matchesQuery =
        !q ||
        (book.name || '').toLowerCase().includes(q) ||
        (book.author || '').toLowerCase().includes(q) ||
        bookGenre.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });

    if (sortOrder === 'asc') {
      return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    if (sortOrder === 'desc') {
      return [...list].sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    }
    if (sortOrder === 'author') {
      return [...list].sort((a, b) => (a.author || '').localeCompare(b.author || ''));
    }
    return list; // newest (already sorted by server)
  }, [books, searchQuery, selectedGenre, sortOrder]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedGenre, sortOrder]);

  const paginatedBooks = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredBooks.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredBooks, currentPage]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await api.delete(`/book/book/${id}`);
      if (res.data.deleted) {
        setBooks((prev) => prev.filter((b) => b._id !== id));
        if (activeBook?._id === id) setActiveBook(null);
        message.success('Book deleted successfully.');
      } else {
        message.error(res.data.message || 'Could not delete book.');
      }
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to delete book.'));
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSortOrder('newest');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Catalog</h1>
          <p className="page-subtitle">
            Showing {filteredBooks.length} of {books.length} {books.length === 1 ? 'book' : 'books'}
          </p>
        </div>
        {role === 'admin' && (
          <Link to="/addbook">
            <Button type="primary" size="large">
              + Add New Book
            </Button>
          </Link>
        )}
      </div>

      <div className="books-toolbar">
        <div className="books-toolbar-filters">
          <Input.Search
            allowClear
            placeholder="Search by title, author, or genre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="books-search-input"
          />

          <Select
            value={selectedGenre}
            onChange={setSelectedGenre}
            style={{ width: 170 }}
            options={genreOptions.map((g) => ({
              value: g,
              label: g === 'all' ? 'All Genres' : g,
            }))}
          />

          <Select
            value={sortOrder}
            onChange={setSortOrder}
            style={{ width: 185 }}
            options={[
              { value: 'newest', label: 'Sort: Newest First' },
              { value: 'asc', label: 'Sort: Title (A–Z)' },
              { value: 'desc', label: 'Sort: Title (Z–A)' },
              { value: 'author', label: 'Sort: Author (A–Z)' },
            ]}
          />
        </div>

        {(searchQuery || selectedGenre !== 'all' || sortOrder !== 'newest') && (
          <Button onClick={resetFilters}>Reset Filters</Button>
        )}
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          action={
            <Button size="small" onClick={fetchBooks}>
              Retry
            </Button>
          }
          style={{ marginBottom: 24 }}
        />
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '72px 0' }}>
          <Spin size="large" />
        </div>
      ) : paginatedBooks.length === 0 ? (
        <Empty
          description={
            books.length === 0
              ? 'No books in the catalog yet.'
              : 'No books match your current search or filter.'
          }
          style={{ padding: '64px 0' }}
        >
          {books.length > 0 ? (
            <Button onClick={resetFilters}>Clear Filters</Button>
          ) : role === 'admin' ? (
            <Link to="/addbook">
              <Button type="primary">Add First Book</Button>
            </Link>
          ) : null}
        </Empty>
      ) : (
        <>
          <div className="books-grid">
            {paginatedBooks.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                role={role}
                onDelete={handleDelete}
                onSelect={setActiveBook}
                deletingId={deletingId}
              />
            ))}
          </div>

          {filteredBooks.length > PAGE_SIZE && (
            <div className="books-pagination">
              <Pagination
                current={currentPage}
                total={filteredBooks.length}
                pageSize={PAGE_SIZE}
                onChange={setCurrentPage}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}

      <Modal
        open={Boolean(activeBook)}
        onCancel={() => setActiveBook(null)}
        footer={
          role === 'admin' && activeBook
            ? [
                <Button key="close" onClick={() => setActiveBook(null)}>
                  Close
                </Button>,
                <Link key="edit" to={`/book/${activeBook._id}`}>
                  <Button type="primary">Edit Book</Button>
                </Link>,
              ]
            : [
                <Button key="close" type="primary" onClick={() => setActiveBook(null)}>
                  Close
                </Button>,
              ]
        }
        title={activeBook?.name}
      >
        {activeBook && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ borderRadius: 12, overflow: 'hidden', maxHeight: 280 }}>
              <BookCover
                imageUrl={activeBook.imageUrl}
                name={activeBook.name}
                genre={activeBook.genre || 'General'}
              />
            </div>
            <div>
              <Tag color="purple">{activeBook.genre || 'General'}</Tag>
              <p style={{ marginTop: 10, fontWeight: 600, color: '#334155' }}>
                Author: {activeBook.author}
              </p>
              <p style={{ marginTop: 8, color: '#475569', lineHeight: 1.6 }}>
                {activeBook.description || 'No description provided for this book.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Books;
