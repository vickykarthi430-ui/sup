import { Router } from 'express';
import supabase from '../config/supabase.js';
import requireAuth from '../middleware/requireAuth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

/**
 * GET /api/users
 * Optional endpoint - returns the list of application users (never
 * including password hashes). Requires a valid session token.
 */
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw Object.assign(new Error('Failed to fetch users.'), { status: 500 });
    }

    res.json({ success: true, data });
  })
);

export default router;
