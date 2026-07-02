import { Router } from 'express';
import supabase from '../config/supabase.js';
import requireAuth from '../middleware/requireAuth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// All submissions routes require a logged-in user.
router.use(requireAuth);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function validateSubmissionBody(body, { partial = false } = {}) {
  const errors = {};
  const fields = ['full_name', 'email', 'mobile_number', 'department', 'address'];
  const data = {};

  for (const field of fields) {
    const raw = body[field];
    const provided = raw !== undefined && raw !== null;

    if (!provided) {
      if (!partial) errors[field] = 'This field is required.';
      continue;
    }

    const value = String(raw).trim();
    if (!value && !partial) {
      errors[field] = 'This field is required.';
      continue;
    }
    if (value) data[field] = value;
  }

  if (data.full_name !== undefined && data.full_name.length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }
  if (data.email !== undefined && !EMAIL_REGEX.test(data.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (data.mobile_number !== undefined && !MOBILE_REGEX.test(data.mobile_number)) {
    errors.mobile_number = 'Enter a valid mobile number.';
  }
  if (data.department !== undefined && data.department.length < 2) {
    errors.department = 'Department must be at least 2 characters.';
  }
  if (data.address !== undefined && data.address.length < 3) {
    errors.address = 'Address must be at least 3 characters.';
  }

  return { errors, data };
}

/**
 * GET /api/submissions
 * Optional query params: ?search=&page=&limit=
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const search = (req.query.search || '').trim();

    let query = supabase
      .from('submissions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,email.ilike.%${search}%,department.ilike.%${search}%,mobile_number.ilike.%${search}%`
      );
    }

    const { data, error, count } = await query;

    if (error) {
      throw Object.assign(new Error('Failed to fetch submissions.'), { status: 500 });
    }

    res.json({
      success: true,
      data,
      pagination: { page, limit, total: count ?? data.length },
    });
  })
);

/**
 * GET /api/submissions/:id
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      throw Object.assign(new Error('Failed to fetch submission.'), { status: 500 });
    }
    if (!data) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }
    res.json({ success: true, data });
  })
);

/**
 * POST /api/submissions
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { errors, data } = validateSubmissionBody(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors });
    }

    const { data: inserted, error } = await supabase
      .from('submissions')
      .insert([data])
      .select()
      .single();

    if (error) {
      throw Object.assign(new Error('Failed to create submission.'), { status: 500 });
    }

    res.status(201).json({ success: true, message: 'Submission created.', data: inserted });
  })
);

/**
 * PUT /api/submissions/:id
 */
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { errors, data } = validateSubmissionBody(req.body, { partial: true });
    if (Object.keys(errors).length > 0) {
      return res.status(422).json({ success: false, message: 'Validation failed.', errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update.' });
    }

    const { data: updated, error } = await supabase
      .from('submissions')
      .update(data)
      .eq('id', req.params.id)
      .select()
      .maybeSingle();

    if (error) {
      throw Object.assign(new Error('Failed to update submission.'), { status: 500 });
    }
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    res.json({ success: true, message: 'Submission updated.', data: updated });
  })
);

/**
 * DELETE /api/submissions/:id
 */
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { data: deleted, error } = await supabase
      .from('submissions')
      .delete()
      .eq('id', req.params.id)
      .select()
      .maybeSingle();

    if (error) {
      throw Object.assign(new Error('Failed to delete submission.'), { status: 500 });
    }
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    res.json({ success: true, message: 'Submission deleted.', data: deleted });
  })
);

export default router;
