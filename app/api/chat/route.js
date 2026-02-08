import { NextResponse } from 'next/server';
import { algoliasearch } from 'algoliasearch';
import { ConversationManager, conversationSteps } from '../../lib/conversationFlow.js';
import { extractStructuredData } from '../../lib/dataExtractor.js';

const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.ALGOLIA_ADMIN_KEY
);

export async function POST(request) {
  try {
    const { message, conversationHistory, currentStep, collectedData } = await request.json();

    const manager = new ConversationManager();
    manager.currentStep = currentStep || conversationSteps.GREETING;
    manager.collectedData = collectedData || {};

    // Process user's response
    const result = manager.processResponse(manager.currentStep, message);

    console.log('🔍 Processing result:', {
      previousStep: manager.currentStep,
      nextStep: result.nextStep,
      data: result.data
    });

    // Update collected data
    if (result.valid && result.data) {
      Object.assign(manager.collectedData, result.data);
    }

    // Enforce linear step progression to avoid skipping steps
    const stepOrder = [
      conversationSteps.GREETING,
      conversationSteps.DATE,
      conversationSteps.GUEST_COUNT,
      conversationSteps.PRIORITIES,
      conversationSteps.SPECIAL_REQUIREMENTS,
      conversationSteps.CONTACT,
      conversationSteps.COMPLETE
    ];

    const currentIndex = stepOrder.indexOf(manager.currentStep);
    const resultIndex = stepOrder.indexOf(result.nextStep);

    let enforcedNext = result.nextStep;
    if (resultIndex === -1) {
      enforcedNext = stepOrder[Math.min(currentIndex + 1, stepOrder.length - 1)];
    } else if (resultIndex > currentIndex + 1) {
      // If the returned next step jumps more than one ahead, only advance one step
      enforcedNext = stepOrder[Math.min(currentIndex + 1, stepOrder.length - 1)];
    }

    // Advance the manager's current step to the enforced next step
    manager.currentStep = enforcedNext || manager.currentStep;

    // Get next prompt
    const nextPrompt = manager.getPrompt(enforcedNext);

    // If we just received contact info (email present), save to Algolia
    const gotEmail = (result.data && (result.data.contactEmail || manager.collectedData.contactEmail));
    if (gotEmail) {
      const inquiryId = `inquiry_${Date.now()}`;
      const summary = manager.generateSummary();
      
      try {
        await client.saveObjects({
          indexName: 'inquiries',
          objects: [{
            objectID: inquiryId,
            ...manager.collectedData,
            ...summary,
            status: 'pending_planner_review',
            createdAt: Date.now(),
            chatHistory: conversationHistory
          }]
        });

        console.log('✅ Inquiry saved:', inquiryId);
      } catch (saveError) {
        console.error('⚠️ Algolia save error:', saveError);
      }

      return NextResponse.json({
        response: nextPrompt,
        nextStep: enforcedNext,
        collectedData: manager.collectedData,
        inquiryId,
        completed: true
      });
    }

    return NextResponse.json({
      response: nextPrompt,
      nextStep: enforcedNext,
      collectedData: manager.collectedData,
      completed: false
    });

  } catch (error) {
    console.error('❌ Chat API error:', error);
    return NextResponse.json(
      { 
        response: "I'm having trouble right now. Could you try again?",
        error: error.message 
      },
      { status: 500 }
    );
  }
}