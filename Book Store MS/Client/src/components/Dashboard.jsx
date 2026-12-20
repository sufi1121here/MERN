import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card, Input, Popconfirm, Spin, Table, Tag, message } from 'antd';
import { api, getErrorMessage } from '../api/client';
import '../CSS/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({ student: 0, admin: 0, book: 0 });
  const [recentBooks, setRecentBooks] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, studentsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/student/students'),
      ]);

      if (dashRes.data.ok) {
        setStats({
          student: dashRes.data.student || 0,
          admin: dashRes.data.admin || 0,
          book: dashRes.data.book || 0,
        });
        setRecentBooks(dashRes.data.recentBooks || []);
      }

      if (Array.isArray(studentsRes.data)) {
        setStudentsList(studentsRes.data);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteStudent = async (id) => {
    setDeletingId(id);
    try {
      const res = await api.delete(`/student/${id}`);
      if (res.data.deleted) {
        setStudentsList((prev) => prev.filter((s) => s._id !== id));
        setStats((prev) => ({ ...prev, student: Math.max(0, prev.student - 1) }));
        message.success('Student removed.');
      }
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to remove student.'));
    } finally {
      setDeletingId(null);
    }
  };

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return studentsList;
    return studentsList.filter(
      (s) =>
        (s.username || '').toLowerCase().includes(q) ||
        (s.roll || '').toLowerCase().includes(q) ||
        (s.grade || '').toLowerCase().includes(q)
    );
  }, [studentsList, studentSearch]);

  const studentColumns = [
    {
      title: 'Roll No',
      dataIndex: 'roll',
      key: 'roll',
      render: (val) => <Tag color="purple">{val || '—'}</Tag>,
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      render: (val) => <strong>{val}</strong>,
    },
    {
      title: 'Grade',
      dataIndex: 'grade',
      key: 'grade',
      render: (val) => val || '—',
    },
    {
      title: 'Action',
      key: 'action',
      align: 'right',
      render: (_, record) => (
        <Popconfirm
          title="Remove student?"
          description={`Delete account for "${record.username}"?`}
          onConfirm={() => handleDeleteStudent(record._id)}
          okText="Remove"
          okButtonProps={{ danger: true }}
        >
          <Button size="small" danger loading={deletingId === record._id}>
            Remove
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of books, registered students, and administrators.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/addbook">
            <Button type="primary">+ Add Book</Button>
          </Link>
          <Link to="/addstudent">
            <Button>+ Add Student</Button>
          </Link>
        </div>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          action={
            <Button size="small" onClick={loadDashboard}>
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
      ) : (
        <>
          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card">
              <div>
                <div className="dashboard-stat-label">Total Books</div>
                <div className="dashboard-stat-value">{stats.book}</div>
              </div>
              <div className="dashboard-stat-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div>
                <div className="dashboard-stat-label">Total Students</div>
                <div className="dashboard-stat-value">{stats.student}</div>
              </div>
              <div className="dashboard-stat-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div>
                <div className="dashboard-stat-label">Total Admins</div>
                <div className="dashboard-stat-value">{stats.admin}</div>
              </div>
              <div className="dashboard-stat-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="dashboard-sections-grid">
            <Card
              title="Registered Students"
              extra={
                <Input.Search
                  allowClear
                  placeholder="Search students..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  style={{ width: 210 }}
                />
              }
            >
              <Table
                rowKey="_id"
                columns={studentColumns}
                dataSource={filteredStudents}
                pagination={{ pageSize: 6, hideOnSinglePage: true }}
                locale={{ emptyText: 'No students registered yet.' }}
                size="middle"
              />
            </Card>

            <Card
              title="Recently Added Books"
              extra={<Link to="/books">View All</Link>}
            >
              {recentBooks.length === 0 ? (
                <p style={{ color: '#64748b' }}>No books added yet.</p>
              ) : (
                recentBooks.map((book) => (
                  <div key={book._id} className="dashboard-recent-book">
                    <div className="dashboard-recent-book-info">
                      <img
                        src={book.imageUrl}
                        alt={book.name}
                        className="dashboard-recent-thumb"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden';
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {book.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{book.author}</div>
                      </div>
                    </div>
                    <Link to={`/book/${book._id}`}>
                      <Button size="small">Edit</Button>
                    </Link>
                  </div>
                ))
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
