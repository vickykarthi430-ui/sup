import React, { useState } from 'react';
import { validateSubmission } from '../utils/validateSubmission.js';

const FIELDS = [
  { name: 'full_name', label: 'Full Name', placeholder: 'e.g. Aditi Sharma' },
  { name: 'email', label: 'Email', placeholder: 'e.g. aditi.sharma@example.com', type: 'email' },
  { name: 'mobile_number', label: 'Mobile Number', placeholder: 'e.g. +91 98765 43210' },
  { name: 'department', label: 'Department', placeholder: 'e.g. Engineering' },
];

const EMPTY = { full_name: '', email: '', mobile_number: '', department: '', address: '' };

export default function SubmissionForm({
  initialValues = EMPTY,
  submitLabel = 'Submit',
  busy = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...validateSubmission({ ...values, [name]: value }) }));
    }
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validateSubmission(values));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateSubmission(values);
    setErrors(nextErrors);
    setTouched({
      full_name: true,
      email: true,
      mobile_number: true,
      department: true,
      address: true,
    });

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      full_name: values.full_name.trim(),
      email: values.email.trim(),
      mobile_number: values.mobile_number.trim(),
      department: values.department.trim(),
      address: values.address.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0 20px' }}>
        {FIELDS.map((field) => (
          <div key={field.name} className="field-group" style={{ flex: '1 1 260px' }}>
            <label className="field-label" htmlFor={field.name}>
              {field.label}
            </label>
            <input
              id={field.name}
              name={field.name}
              type={field.type || 'text'}
              className={`field-input${errors[field.name] && touched[field.name] ? ' has-error' : ''}`}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={busy}
            />
            {errors[field.name] && touched[field.name] && (
              <div className="field-error">{errors[field.name]}</div>
            )}
          </div>
        ))}
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="address">
          Address
        </label>
        <textarea
          id="address"
          name="address"
          rows={3}
          className={`field-textarea${errors.address && touched.address ? ' has-error' : ''}`}
          placeholder="Street, city, state, postal code"
          value={values.address}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={busy}
        />
        {errors.address && touched.address && <div className="field-error">{errors.address}</div>}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button type="submit" className="btn btn-accent" disabled={busy}>
          {busy ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
