import { Alert, Button, Card, Input, Select } from 'antd';
import { Link } from 'react-router-dom';
import BookCover from './BookCover';
import '../CSS/Book.css';

const GENRE_OPTIONS = [
  'General',
  'Fiction',
  'Non-Fiction',
  'Science',
  'Technology',
  'History',
  'Biography',
  'Fantasy',
  'Mystery',
];

const BookForm = ({
  title,
  subtitle,
  submitLabel,
  values,
  onChange,
  onSubmit,
  submitting,
  error,
}) => {
  const updateField = (key, value) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
        <Link to="/books">
          <Button>Back to Catalog</Button>
        </Link>
      </div>

      <div className="book-form-layout">
        <Card>
          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {error && <Alert type="error" showIcon message={error} />}

            <div>
              <label htmlFor="book-name" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Book Name *
              </label>
              <Input
                id="book-name"
                size="large"
                placeholder="e.g. Clean Code"
                value={values.name}
                onChange={(e) => updateField('name', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="book-author" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Author Name *
              </label>
              <Input
                id="book-author"
                size="large"
                placeholder="e.g. Robert C. Martin"
                value={values.author}
                onChange={(e) => updateField('author', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="book-genre" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Genre
              </label>
              <Select
                id="book-genre"
                size="large"
                style={{ width: '100%' }}
                value={values.genre || 'General'}
                onChange={(val) => updateField('genre', val)}
                options={GENRE_OPTIONS.map((g) => ({ value: g, label: g }))}
              />
            </div>

            <div>
              <label htmlFor="book-image" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Cover Image URL *
              </label>
              <Input
                id="book-image"
                size="large"
                placeholder="https://example.com/cover.jpg"
                value={values.imageUrl}
                onChange={(e) => updateField('imageUrl', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="book-desc" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                Description
              </label>
              <Input.TextArea
                id="book-desc"
                rows={4}
                placeholder="Brief summary or notes about the book..."
                value={values.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <Button type="primary" htmlType="submit" size="large" loading={submitting} block>
                {submitLabel}
              </Button>
            </div>
          </form>
        </Card>

        <div className="book-preview-card">
          <div className="book-preview-label">Live Card Preview</div>
          <div className="book-card" style={{ pointerEvents: 'none' }}>
            <BookCover
              imageUrl={values.imageUrl}
              name={values.name || 'Book Title'}
              genre={values.genre || 'General'}
            />
            <div className="book-details">
              <h3 className="book-title">{values.name || 'Book Title'}</h3>
              <p className="book-author">by {values.author || 'Author Name'}</p>
              {values.description && <p className="book-desc-preview">{values.description}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookForm;
