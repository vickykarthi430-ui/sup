import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import DepartmentTag from '../components/DepartmentTag.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getSubmissions } from '../services/submissionService.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await getSubmissions({ page: 1, limit: 5 });
        if (!active) return;
        setSubmissions(result.data || []);
        setTotal(result.pagination?.total ?? result.data?.length ?? 0);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const departmentCount = new Set(submissions.map((s) => s.department)).size;

  return (
    <Layout>
      <div className="page-header">
        <div className="page-eyebrow">Overview</div>
        <h1>Welcome back, {user?.username}</h1>
        <p>Here&apos;s a quick snapshot of the records register.</p>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading dashboard..." fullPage />
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 16,
              marginBottom: 28,
            }}
          >
            <div className="card-surface stat-card">
              <div className="stat-value">{total}</div>
              <div className="stat-label">Total Records</div>
            </div>
            <div className="card-surface stat-card">
              <div className="stat-value">{departmentCount}</div>
              <div className="stat-label">Departments (recent)</div>
            </div>
            <div className="card-surface stat-card">
              <div className="stat-value">{user?.username}</div>
              <div className="stat-label">Signed in as</div>
            </div>
          </div>

          <div className="card-surface" style={{ padding: 20 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h2 style={{ fontSize: 17 }}>Recent submissions</h2>
              <Link to="/submissions" className="btn btn-outline btn-sm">
                View all
              </Link>
            </div>

            {submissions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-mark">＋</div>
                <p>No records yet. Create your first submission to get started.</p>
                <Link to="/submissions/new" className="btn btn-accent btn-sm">
                  New Submission
                </Link>
              </div>
            ) : (
              <div className="ledger-table-wrap">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Email</th>
                      <th>Added</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((s) => (
                      <tr key={s.id}>
                        <td className="record-name">{s.full_name}</td>
                        <td>
                          <DepartmentTag department={s.department} />
                        </td>
                        <td>{s.email}</td>
                        <td className="record-meta">
                          {new Date(s.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
