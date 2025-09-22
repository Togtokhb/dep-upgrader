import { NextRequest } from 'next/server';
import { response } from '../../utils/response';
import { scanDependencies } from '../../utils/scan';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return response.error('No file provided', {
        statusCode: 400
      });
    }

    const content = await file.text();
    const result = await scanDependencies(content);

    return response.success<ScanResult>(result);
  } catch (error: any) {
    return response.error(error?.message);
  }
}
