export async function httpGet<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, { ...options, method: 'GET' });

  if (!response.ok) {
    throw await getErrorData(response);
  }

  return await response.json();
}

export async function httpPost<T>(url: string, body?: any, options: RequestInit = {}): Promise<T> {
  const isFormData = body instanceof FormData;
  const response = await fetch(url, {
    ...options,
    method: 'POST',
    headers: isFormData
      ? options.headers
      : {
          'Content-Type': 'application/json',
          ...options.headers
        },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    throw await getErrorData(response);
  }

  return await response.json();
}

async function getErrorData(response: Response): Promise<{ message: string; detail?: any }> {
  try {
    const data = await response.json();
    return {
      message: data?.message || response.statusText,
      detail: JSON.stringify(data?.detail) || undefined
    };
  } catch {
    return { message: response.statusText };
  }
}
