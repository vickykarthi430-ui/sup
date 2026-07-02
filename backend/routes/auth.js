import { Router } from 'express';
import bcrypt from 'bcryptjs';
import supabase from '../config/supabase.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { signToken } from '../utils/token.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

/**
 * POST /api/auth/login
 * body: { username, password }
 * Validates credentials against the Supabase "users" table and returns a
 * signed session token the frontend stores in localStorage.
 */
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.',
      });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, password, created_at')
      .eq('username', username.trim())
      .maybeSingle();

   if (error) {
  console.error('[supabase login query error]', error);
  throw Object.assign(new Error('Failed to query users table.'), { status: 500 });
}

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    // Support both bcrypt-hashed passwords (recommended) and plain-text
    // passwords (only for quick local testing / seed data), so the app
    // keeps working immediately after following the SQL seed example.
    const looksHashed = user.password.startsWith('$2a$') || user.password.startsWith('$2b$');
    const isValid = looksHashed
      ? await bcrypt.compare(password, user.password)
      : password === user.password;

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const token = signToken({ id: user.id, username: user.username });

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: { id: user.id, username: user.username, created_at: user.created_at },
    });
  })
);

/**
 * GET /api/auth/me
 * Lets the frontend verify a stored token is still valid on app load.
 */
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;
