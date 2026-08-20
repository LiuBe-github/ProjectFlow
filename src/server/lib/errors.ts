export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(400, 'BAD_REQUEST', message);
    this.name = 'BadRequestError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not Found') {
    super(404, 'NOT_FOUND', message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(409, 'CONFLICT', message);
    this.name = 'ConflictError';
  }
}

import type { Context } from 'hono';

export function errorHandler(err: Error, c: Context) {
  if (err instanceof AppError) {
    return c.json({ code: err.code, message: err.message }, err.statusCode as 400);
  }
  console.error('Unhandled error:', err);
  return c.json({ code: 'INTERNAL_ERROR', message: 'Internal Server Error' }, 500);
}
