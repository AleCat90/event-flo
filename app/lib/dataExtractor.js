export async function extractStructuredData(rawAnswers) {
  const structured = {
    // Culture extraction
    culture: extractCulture(rawAnswers.culture),
    
    // Events extraction
    events: extractEvents(rawAnswers.events),
    
    // Timeline extraction
    timeline: extractTimeline(rawAnswers.timeline),
    
    // Guest count
    guestCount: extractGuestCount(rawAnswers.guestCount),
    
    // Location
    location: extractLocation(rawAnswers.location),
    
    // Budget
    budget: extractBudget(rawAnswers.budget),
    
    // Priorities
    priorities: extractPriorities(rawAnswers.priorities),
    
    // Contact
    contact: extractContact(rawAnswers.email)
  };
  
  return structured;
}

function extractCulture(text) {
  if (!text) return { types: [], primary: 'General' };
  
  const lower = text.toLowerCase();
  const types = [];
  let primary = 'General';
  
  if (lower.includes('indian') || lower.includes('hindu') || lower.includes('sikh') || lower.includes('desi')) {
    types.push('Indian / South Asian');
    primary = 'Indian / South Asian';
    
    if (lower.includes('hindu')) types.push('Hindu');
    if (lower.includes('sikh')) types.push('Sikh');
    if (lower.includes('muslim')) types.push('Muslim');
  }
  
  if (lower.includes('quince') || lower.includes('quinceañera')) {
    types.push('Quinceañera');
    primary = 'Quinceañera';
  }
  
  if (lower.includes('jewish') || lower.includes('bar mitzvah') || lower.includes('bat mitzvah')) {
    types.push('Jewish');
    primary = 'Jewish';
  }
  
  if (lower.includes('chinese') || lower.includes('asian')) {
    types.push('Chinese / East Asian');
    primary = 'Chinese / East Asian';
  }
  
  if (lower.includes('nigerian') || lower.includes('african')) {
    types.push('Nigerian / West African');
    primary = 'Nigerian / West African';
  }
  
  if (lower.includes('mexican') || lower.includes('latino') || lower.includes('hispanic')) {
    types.push('Mexican / Latino');
    primary = 'Mexican / Latino';
  }
  
  return {
    types,
    primary,
    raw: text
  };
}

function extractEvents(text) {
  if (!text) return { count: 1, isMultiDay: false };
  
  const lower = text.toLowerCase();
  
  // Extract number
  const numberMatch = text.match(/(\d+)/);
  const count = numberMatch ? parseInt(numberMatch[1]) : 1;
  
  // Determine if multi-day
  const isMultiDay = lower.includes('multiple') || 
                     lower.includes('multi') || 
                     lower.includes('several') ||
                     lower.includes('days') ||
                     count > 1;
  
  // Estimate duration
  let durationDays = 1;
  if (isMultiDay) {
    const daysMatch = text.match(/(\d+)\s*days?/i);
    durationDays = daysMatch ? parseInt(daysMatch[1]) : count;
  }
  
  return {
    count,
    isMultiDay,
    durationDays,
    raw: text
  };
}

function extractTimeline(text) {
  if (!text) return { flexible: true };
  
  const lower = text.toLowerCase();
  
  // Extract year
  const yearMatch = text.match(/20(\d{2})/);
  const year = yearMatch ? `20${yearMatch[1]}` : null;
  
  // Extract season
  let season = null;
  const seasons = ['spring', 'summer', 'fall', 'autumn', 'winter'];
  seasons.forEach(s => {
    if (lower.includes(s)) season = s;
  });
  
  // Extract month
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 
                  'july', 'august', 'september', 'october', 'november', 'december'];
  let month = null;
  months.forEach((m, idx) => {
    if (lower.includes(m)) month = idx + 1;
  });
  
  // Determine urgency
  let urgency = 'low';
  const currentYear = new Date().getFullYear();
  if (year && parseInt(year) === currentYear) urgency = 'high';
  else if (year && parseInt(year) === currentYear + 1) urgency = 'medium';
  
  if (lower.includes('soon') || lower.includes('urgent') || lower.includes('asap')) {
    urgency = 'high';
  }
  
  return {
    year,
    season,
    month,
    urgency,
    flexible: lower.includes('flexible') || !year,
    raw: text
  };
}

function extractGuestCount(text) {
  if (!text) return 0;
  
  const numberMatch = text.match(/(\d+)/);
  return numberMatch ? parseInt(numberMatch[1]) : 0;
}

function extractLocation(text) {
  if (!text) return { raw: text };
  
  const lower = text.toLowerCase();
  
  // Simple region detection
  let region = null;
  if (lower.includes('socal') || lower.includes('southern california') || lower.includes('los angeles') || lower.includes('san diego')) {
    region = 'Southern California';
  } else if (lower.includes('norcal') || lower.includes('northern california') || lower.includes('san francisco') || lower.includes('bay area')) {
    region = 'Northern California';
  } else if (lower.includes('california') || lower.includes('ca')) {
    region = 'California';
  } else if (lower.includes('new york') || lower.includes('nyc')) {
    region = 'New York';
  } else if (lower.includes('texas') || lower.includes('dallas') || lower.includes('houston')) {
    region = 'Texas';
  }
  
  return {
    region,
    raw: text
  };
}

function extractBudget(text) {
  if (!text) return { flexible: true };
  
  const lower = text.toLowerCase();
  
  // Extract dollar amounts
  const amounts = text.match(/\$?([\d,]+)k?/gi);
  let estimatedMin = null;
  let estimatedMax = null;
  
  if (amounts && amounts.length > 0) {
    const nums = amounts.map(a => {
      const clean = a.replace(/[$,k]/gi, '');
      let num = parseInt(clean);
      if (a.toLowerCase().includes('k')) num *= 1000;
      return num;
    });
    
    estimatedMin = Math.min(...nums);
    estimatedMax = Math.max(...nums);
  }
  
  // Determine tier
  let tier = 'standard';
  if (estimatedMin > 100000) tier = 'luxury';
  else if (estimatedMin > 75000) tier = 'premium';
  else if (estimatedMin > 50000) tier = 'elevated';
  
  return {
    estimatedMin,
    estimatedMax,
    tier,
    flexible: lower.includes('flexible') || !amounts,
    raw: text
  };
}

function extractPriorities(text) {
  if (!text) return [];
  
  const lower = text.toLowerCase();
  const priorities = [];
  
  const keywords = {
    'venue': ['venue', 'location', 'space'],
    'food': ['food', 'catering', 'dining', 'cuisine'],
    'photography': ['photo', 'photographer', 'videographer', 'video'],
    'entertainment': ['entertainment', 'music', 'dj', 'band'],
    'decor': ['decor', 'decoration', 'flowers', 'design'],
    'cultural_traditions': ['cultural', 'tradition', 'ritual', 'ceremony']
  };
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(w => lower.includes(w))) {
      priorities.push(category);
    }
  }
  
  return priorities;
}

function extractContact(text) {
  if (!text) return {};
  
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  
  return {
    email: emailMatch ? emailMatch[0] : text,
    raw: text
  };
}