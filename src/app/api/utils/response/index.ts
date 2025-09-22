import { createSuccessResponse, createErrorResponse } from './handlers';

// Group response-related functions in a single object
export const response = {
  success: createSuccessResponse,
  error: createErrorResponse
};
