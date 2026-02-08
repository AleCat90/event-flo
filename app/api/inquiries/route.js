import { NextResponse } from 'next/server';
import { algoliasearch } from 'algoliasearch';

// Initialize Algolia client
// Using server-side admin key for full read access
const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.ALGOLIA_ADMIN_KEY // Admin key for backend only
);

// GET endpoint - fetches all inquiries
export async function GET(request) {
  try {
    console.log('📥 Fetching inquiries from Algolia...');
    
    // Search with empty query = get all records
    // hitsPerPage: 100 = maximum records per request
    const { hits } = await client.searchSingleIndex({
      indexName: 'inquiries',
      searchParams: {
        query: '',
        hitsPerPage: 100
      }
    });

    // Sort by creation date (newest first)
    // Array.sort() with compare function
    const sorted = hits.sort((a, b) => b.createdAt - a.createdAt);

    console.log(`✅ Found ${sorted.length} inquiries`);

    // Return JSON response
    // NextResponse.json() sets correct headers automatically
    return NextResponse.json({ 
      inquiries: sorted,
      count: sorted.length
    });
    
  } catch (error) {
    // Error handling: log and return 500 status
    console.error('❌ Fetch inquiries error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch inquiries',
        details: error.message 
      },
      { status: 500 } // HTTP 500 = Internal Server Error
    );
  }
}