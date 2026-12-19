import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Input, message } from 'antd';
import { api, getErrorMessage } from '../api/client';

const AddStudent = () => {
  const [roll, setRoll] = useState('');
  const [username, setUsername] = useState('');
  const [grade, setGrade] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!roll.trim() || !username.trim() || !grade.trim() || !password) {
      setError('All fields are required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/student/register', {
        roll: roll.trim(),
        username: username.trim(),
        grade: grade.trim(),
        password,
      });

      if (res.data.registered) {
        message.success(`Student "${username.trim()}" registered!`);
        navigate('/dashboard');
      } else {
        setError(res.data.message || 'Could not register student.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to register student.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: 560 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Register Student</h1>
          <p className="page-subtitle">Create a new student account for catalog access.</p>
        </div>
        <Link to="/dashboard">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>

      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && <Alert type="error" showIcon message={error} />}

          <div>
            <label htmlFor="student-roll" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Roll Number *
            </label>
            <Input
              id="student-roll"
              size="large"
              placeholder="e.g. ST-104"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="student-username" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Username *
            </label>
            <Input
              id="student-username"
              size="large"
              placeholder="e.g. ali_khan"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="student-grade" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Grade / Class *
            </label>
            <Input
              id="student-grade"
              size="large"
              placeholder="e.g. 10th / BSCS"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="student-password" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Password * (min 6 characters)
            </label>
            <Input.Password
              id="student-password"
              size="large"
              placeholder="Enter temporary password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="primary" htmlType="submit" size="large" loading={submitting} block>
            Register Student
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default AddStudent;
