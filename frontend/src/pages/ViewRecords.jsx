import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import DepartmentTag from '../components/DepartmentTag.jsx';
import SubmissionForm from '../components/SubmissionForm.jsx';
import { deleteSubmission, getSubmissions, updateSubmission } from '../services/submissionService.js';

export default function ViewRecords() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [editingRecord, setEditingRecord] = useState(null);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [banner, setBanner] = useState('');

  const loadRecords = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const result = await getSubmissions({ search: searchTerm, page: 1, limit: 100 });
      setRecords(result.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadRecords(search);
  }

  async function handleUpdate(payload) {
    setEditBusy(true);
    setEditError('');
    try {
      await updateSubmission(editingRecord.id, payload);
      setEditingRecord(null);
      setBanner('Record updated successfully.');
      loadRecords(search);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      setEditError(
        apiErrors
          ? Object.values(apiErrors).join(' ')
          : err.response?.data?.message || 'Failed to update record.'
      );
    } finally {
      setEditBusy(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await deleteSubmission(deleteTarget.id);
      setDeleteTarget(null);
      setBanner('Record deleted.');
      loadRecords(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete record.');
      setDeleteTarget(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  useEffect(() => {
    if (!banner) return undefined;
    const t = setTimeout(() => setBanner(''), 3000);
    return () => clearTimeout(t);
  }, [banner]);

  return (
    <Layout>
      <div className="page-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div className="page-eyebrow">Register</div>
            <h1>Records</h1>
            <p>Search, edit, or remove submitted records.</p>
          </div>
          <Link to="/submissions/new" className="btn btn-accent">
            + New Submission
          </Link>
        </div>
      </div>

      {banner && <div className="banner banner-success">{banner}</div>}
      {error && <div className="banner banner-error">{error}</div>}

      <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <input
          type="text"
          className="field-input"
          placeholder="Search by name, email, department, or mobile number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 420 }}
        />
        <button type="submit" className="btn btn-outline">
          Search
        </button>
        {search && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch('');
              loadRecords('');
            }}
          >
            Clear
          </button>
        )}
      </form>

      <div className="card-surface">
        {loading ? (
          <div style={{ padding: 40 }}>
            <LoadingSpinner label="Loading records..." fullPage />
          </div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <div className="empty-mark">＋</div>
            <p>No records found{search ? ` for "${search}"` : ''}.</p>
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
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Department</th>
                  <th>Address</th>
                  <th>Added</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td className="record-name">{record.full_name}</td>
                    <td>{record.email}</td>
                    <td className="record-meta">{record.mobile_number}</td>
                    <td>
                      <DepartmentTag department={record.department} />
                    </td>
                    <td style={{ maxWidth: 220 }}>{record.address}</td>
                    <td className="record-meta">
                      {new Date(record.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setEditError('');
                            setEditingRecord(record);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTarget(record)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingRecord && (
        <div className="modal-backdrop-custom" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 640 }}>
            <h3>Edit record</h3>
            <p>Update the details for {editingRecord.full_name}.</p>
            {editError && <div className="banner banner-error">{editError}</div>}
            <SubmissionForm
              initialValues={editingRecord}
              submitLabel="Save Changes"
              busy={editBusy}
              onSubmit={handleUpdate}
              onCancel={() => setEditingRecord(null)}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this record?"
        message={
          deleteTarget
            ? `This will permanently remove ${deleteTarget.full_name}'s record from the register.`
            : ''
        }
        confirmLabel="Delete"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
