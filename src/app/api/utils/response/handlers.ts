import { NextResponse } from 'next/server';
import logger from '../logger';

/**
 * Creates a success response with the given data
 */
export function createSuccessResponse<T>(data: T, statusCode = 200) {
  return NextResponse.json<APIResponse<T>>(
    { data, status: 'success' },
    {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}

/**
 * Creates an error response with the given message and details
 */
export function createErrorResponse(message = 'An error occurred', error?: APIError | null) {
  logger.error(error?.detail || message);

  return NextResponse.json<APIErrorResponse>(
    {
      status: 'error',
      message,
      ...(error?.detail && { detail: error.detail })
    },
    {
      status: error?.statusCode || 500,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}
