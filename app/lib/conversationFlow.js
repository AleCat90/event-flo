
export const conversationSteps = {
  GREETING: 'greeting',
  DATE: 'date',
  GUEST_COUNT: 'guest_count',
  PRIORITIES: 'priorities',
  SPECIAL_REQUIREMENTS: 'special_requirements',
  CONTACT: 'contact',
  COMPLETE: 'complete'
};

export class ConversationManager {
  constructor() {
    this.currentStep = conversationSteps.GREETING;
    this.collectedData = {};
  }

  getPrompt(step) {
    const prompts = {
      [conversationSteps.GREETING]: 
        "Hi! I'm EventFlo 🎊\n\n" +
        "I'll help gather the basics about your celebration.\n\n" +
        "What type of celebration are you planning?",
      
      [conversationSteps.DATE]: 
        "Great! When are you hoping to celebrate?\n\n" +
        "(Even 'Spring 2026' works!)",
      
      [conversationSteps.GUEST_COUNT]: 
        "Perfect! Approximately how many guests?",
      
      [conversationSteps.PRIORITIES]: 
        "Got it! What's most important to you?\n\n" +
        "Pick your top 3:\n" +
        "• Venue • Food • Photography • Entertainment • Decor • Cultural traditions\n\n" +
        "Just type: 'Venue, Food, Photography'",
      
      [conversationSteps.SPECIAL_REQUIREMENTS]: 
        "Excellent! Any special requirements?\n" +
        "(Multi-day, dietary restrictions, accessibility, etc.)\n\n" +
        "Or type 'None'",
      
      [conversationSteps.CONTACT]: 
        "Almost done! What's the best email to reach you at?",
      
      [conversationSteps.COMPLETE]: 
        "🎉 Perfect! Your brief is ready.\n\n" +
        "A planner will review and reach out within 24 hours.\n\n" +
        "Thanks for using EventFlo! 💕"
    };

    return prompts[step] || "Thanks for chatting!";
  }

  processResponse(step, userInput) {
    console.log('🔍 Processing:', { step, userInput });
    
    const processed = {
      step,
      valid: true,
      data: null,
      nextStep: null
    };

    const lowerInput = userInput.toLowerCase();

    switch (step) {
      case conversationSteps.GREETING:
        console.log('✅ In GREETING case');
        
        // Detect wedding type
        let weddingType = 'Cultural Celebration';
        let isMultiDay = false;
        
        if (lowerInput.includes('indian') || lowerInput.includes('hindu') || lowerInput.includes('sikh')) {
          weddingType = 'Indian Wedding';
          isMultiDay = true;
        } else if (lowerInput.includes('quince')) {
          weddingType = 'Quinceañera';
        } else if (lowerInput.includes('american') || lowerInput.includes('traditional')) {
          weddingType = 'Traditional Wedding';
        }
        
        processed.data = { 
          weddingType,
          weddingTypeRaw: userInput,
          isMultiDay
        };
        processed.nextStep = conversationSteps.DATE;
        
        console.log('✅ GREETING done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.DATE:
        console.log('✅ In DATE case');
        
        processed.data = { 
          weddingDate: userInput,
          dateFlexibility: lowerInput.includes('flexible') ? 'flexible' : 'fixed'
        };
        processed.nextStep = conversationSteps.GUEST_COUNT;
        
        console.log('✅ DATE done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.GUEST_COUNT:
        console.log('✅ In GUEST_COUNT case');
        
        const guestMatch = userInput.match(/\d+/);
        const guestCount = guestMatch ? parseInt(guestMatch[0]) : 100;
        
        processed.data = { 
          guestCount,
          guestCountRaw: userInput
        };
        processed.nextStep = conversationSteps.PRIORITIES;
        
        console.log('✅ GUEST_COUNT done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.PRIORITIES:
        console.log('✅ In PRIORITIES case');
        
        processed.data = { 
          priorities: userInput
        };
        processed.nextStep = conversationSteps.SPECIAL_REQUIREMENTS;
        
        console.log('✅ PRIORITIES done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.SPECIAL_REQUIREMENTS:
        console.log('✅ In SPECIAL_REQUIREMENTS case');
        
        const hasSpecialReqs = !lowerInput.includes('none') && userInput.trim().length > 2;
        
        if (lowerInput.includes('multi') || lowerInput.includes('multiple')) {
          this.collectedData.isMultiDay = true;
        }
        
        processed.data = { 
          specialRequirements: hasSpecialReqs ? userInput : 'None specified'
        };
        processed.nextStep = conversationSteps.CONTACT;
        
        console.log('✅ SPECIAL_REQUIREMENTS done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.CONTACT:
        console.log('✅ In CONTACT case');
        
        const emailMatch = userInput.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        processed.data = { 
          contactEmail: emailMatch ? emailMatch[0] : userInput
        };
        processed.nextStep = conversationSteps.COMPLETE;
        
        console.log('✅ CONTACT done, nextStep =', processed.nextStep);
        break;

      case conversationSteps.COMPLETE:
        console.log('✅ In COMPLETE case');
        processed.nextStep = conversationSteps.COMPLETE;
        break;

      default:
        console.error('❌ Unknown step:', step);
        processed.valid = false;
    }

    console.log('✅ Returning:', processed);
    return processed;
  }

  generateSummary() {
    const data = this.collectedData;
    
    return {
      title: `${data.weddingType || 'Wedding'} - ${data.guestCount || 0} guests`,
      weddingType: data.weddingType || 'Not specified',
      date: data.weddingDate || 'TBD',
      guestCount: data.guestCount || 0,
      isMultiDay: data.isMultiDay || false,
      priorities: data.priorities || 'Not specified',
      specialRequirements: data.specialRequirements || 'None',
      contactEmail: data.contactEmail || 'Not provided',
      urgency: 'medium',
      estimatedComplexity: data.guestCount > 200 ? 'high' : 'medium'
    };
  }
}