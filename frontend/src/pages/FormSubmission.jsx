import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import SubmissionForm from '../components/SubmissionForm.jsx';
import { createSubmission } from '../services/submissionService.js';

export default function FormSubmission() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(payload) {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await createSubmission(payload);
      setSuccess('Record saved successfully.');
      setTimeout(() => navigate('/submissions'), 700);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        setError(Object.values(apiErrors).join(' '));
      } else {
        setError(err.response?.data?.message || 'Failed to save the record. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div className="page-eyebrow">New Entry</div>
        <h1>New Submission</h1>
        <p>Add a new record to the register. All fields are required.</p>
      </div>

      {error && <div className="banner banner-error">{error}</div>}
      {success && <div className="banner banner-success">{success}</div>}

      <div className="card-surface" style={{ padding: 24, maxWidth: 720 }}>
        <SubmissionForm
          submitLabel="Save Submission"
          busy={busy}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/submissions')}
        />
      </div>
    </Layout>
  );
}
