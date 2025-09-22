import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { response } from '../../utils/response';
import { git } from '../../utils/git';
import { scanDependencies } from '../../utils/scan';

const bodySchema = z.object({
  gitUrl: z.url('Invalid Git URL'),
  accessToken: z.string().optional()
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

    const { gitUrl, accessToken } = parseResult.data;

    // Fetch dependency file from Git repository
    const content = await git.fetchDependencyFile(gitUrl, accessToken);

    // Scan dependencies using existing utility
    const result = await scanDependencies(content);

    return response.success<ScanResult>(result);
  } catch (error: any) {
    return response.error(error?.message);
  }
}
