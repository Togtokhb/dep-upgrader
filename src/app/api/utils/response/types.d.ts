declare global {
  interface APIError {
    detail?: any;
    statusCode?: number;
  }

  interface APIResponse<T> {
    status: 'success';
    data: T;
  }

  interface APIErrorResponse {
    status: 'error';
    message: string;
    detail?: any;
  }
}

export {};
