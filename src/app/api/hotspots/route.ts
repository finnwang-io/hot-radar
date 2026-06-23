import { NextResponse } from 'next/server';
import { analyzeHotspots } from '@/lib/analyzer';

export async function GET() {
  try {
    const hotspots = await analyzeHotspots();
    return NextResponse.json({ hotspots });
  } catch (error) {
    console.error('Hotspots API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hotspots' },
      { status: 500 }
    );
  }
}
