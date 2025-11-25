import { NextRequest, NextResponse } from 'next/server';

// Note: This route uses Firebase REST API
// For production, use Firebase Admin SDK for better security and performance
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const machineId = searchParams.get('machineId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!machineId || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // For now, return a message to use client-side export
    // In production, implement with Firebase Admin SDK
    return NextResponse.json(
      { 
        error: 'Server-side CSV export requires Firebase Admin SDK setup. Please implement using Firebase Admin SDK or use client-side export.',
        instruction: 'See README for Firebase Admin SDK setup instructions'
      },
      { status: 501 }
    );
  } catch (error) {
    console.error('CSV export error:', error);
    return NextResponse.json(
      { error: 'Failed to export CSV' },
      { status: 500 }
    );
  }
}
