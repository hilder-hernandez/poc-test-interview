import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { verifyAccessToken } from '../utils/jwt';

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];

    const decoded = verifyAccessToken(token);
    req.user = decoded;

    next();
  } catch (error) {
    // BUG: Exposing internal error details to client - information leak
    console.log('Auth error:', error);
    res.status(401).json({
      error: 'Invalid or expired token',
      details: error, // SECURITY ISSUE: Leaking error details
      stack: (error as Error).stack // SECURITY ISSUE: Leaking stack trace
    });
  }
};
