// app/api/subway-times/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const stopId = searchParams.get('stopId');

  try {
    const feedUrl = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct/gtfs';
    
    console.log('Testing WITHOUT API key...');
    
    // Try WITHOUT x-api-key header
    const response = await fetch(feedUrl);

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const text = await response.text();
    console.log('Response preview:', text.substring(0, 200));

    return NextResponse.json({
      test: 'no-api-key',
      status: response.status,
      textPreview: text.substring(0, 100),
      worked: response.ok
    });

  } catch (error: any) {
    console.error('ERROR:', error);
    return NextResponse.json({ 
      error: error.message
    }, { status: 500 });
  }
}