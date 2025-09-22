import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { response } from '../../utils/response';
import { scanDependencies } from '../../utils/scan';

const bodySchema = z.object({
  // framework: z.enum(["javascript", "python", "java", "php", "ruby"]),
  content: z.string().min(1)
});

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const body = await req.json();
    const parseResult = bodySchema.safeParse(body);
    if (!parseResult.success) {
      return response.error('Invalid request body', {
        detail: parseResult.error,
        statusCode: 400
      });
    }
    const { content } = parseResult.data;
    const result = await scanDependencies(content);
    
    return response.success<ScanResult>(result);
  } catch (error: any) {
    return response.error(error?.message);
  }
}
