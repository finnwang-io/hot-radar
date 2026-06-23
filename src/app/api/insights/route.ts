import { NextResponse } from 'next/server';
import { generateInsight } from '@/lib/analyzer';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');

  if (!keyword) {
    return NextResponse.json(
      { error: 'Missing keyword parameter' },
      { status: 400 }
    );
  }

  try {
    const insight = await generateInsight(keyword);
    return NextResponse.json({ insight });
  } catch (error) {
    console.error('Insight API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}
