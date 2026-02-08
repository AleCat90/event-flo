import { NextResponse } from 'next/server';
import { algoliasearch } from 'algoliasearch';
import { extractStructuredData } from '../../lib/dataExtractor.js';

const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.ALGOLIA_ADMIN_KEY
);

export async function POST(request) {
  try {
    const rawAnswers = await request.json();
    
    // Extract structured data from raw answers
    const structured = await extractStructuredData(rawAnswers);
    
    const inquiryId = `inquiry_${Date.now()}`;
    const timestamp = Date.now();
    
    // Create enhanced inquiry object (3-brain architecture)
    const inquiry = {
      objectID: inquiryId,
      
      // Raw data
      raw: rawAnswers,
      
      // Structured data (Brain 1 output)
      ...structured,
      
      // Metadata
      status: 'pending_planner_review',
      qualificationScore: calculateQualificationScore(structured),
      flags: generateFlags(structured),
      
      // Timestamps
      createdAt: timestamp,
      lastUpdated: timestamp,
      
      // Planner assignment (future)
      assignedPlanner: null,
      plannerNotes: ''
    };
    
    console.log('💾 Saving inquiry:', inquiryId);
    console.log('📊 Structured data:', structured);
    
    // Save to Algolia
    await client.saveObjects({
      indexName: 'inquiries',
      objects: [inquiry]
    });
    
    console.log('✅ Inquiry saved successfully');
    
    return NextResponse.json({ 
      success: true,
      inquiryId,
      qualificationScore: inquiry.qualificationScore
    });
    
  } catch (error) {
    console.error('❌ Save error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

function calculateQualificationScore(data) {
  let score = 5; // base score
  
  // Multi-day events = higher value
  if (data.events?.isMultiDay) score += 2;
  if (data.events?.count >= 3) score += 1;
  
  // Guest count
  if (data.guestCount > 200) score += 2;
  else if (data.guestCount > 100) score += 1;
  
  // Cultural complexity
  if (data.culture?.types?.includes('Indian / South Asian')) score += 1;
  
  // Budget (if mentioned and high)
  if (data.budget?.estimatedMin > 75000) score += 2;
  else if (data.budget?.estimatedMin > 50000) score += 1;
  
  return Math.min(score, 10); // cap at 10
}

function generateFlags(data) {
  const flags = [];
  
  if (data.events?.isMultiDay) flags.push('multi_day');
  if (data.events?.count >= 4) flags.push('complex_timeline');
  if (data.culture?.types?.length > 0) flags.push('cultural_specific');
  if (data.guestCount > 250) flags.push('large_scale');
  if (data.budget?.estimatedMin > 100000) flags.push('premium_budget');
  if (data.timeline?.urgency === 'high') flags.push('urgent');
  
  return flags;
}