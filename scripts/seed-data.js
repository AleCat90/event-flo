// scripts/seed-data.js
const fs = require('fs');
const path = require('path');
const algoliasearchPkg = require('algoliasearch');
const algoliasearch = algoliasearchPkg.algoliasearch || algoliasearchPkg.default || algoliasearchPkg;

// Try to load environment variables from .env.local if present
function loadEnvFileIfExists(filename) {
  const envPath = path.resolve(__dirname, '..', filename);
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx === -1) return;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  });
}

loadEnvFileIfExists('.env.local');

// Ensure required environment variables are present
const { NEXT_PUBLIC_ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY } = process.env;
if (!NEXT_PUBLIC_ALGOLIA_APP_ID || !ALGOLIA_ADMIN_KEY) {
  console.error('❌ Missing Algolia environment variables.\nSet NEXT_PUBLIC_ALGOLIA_APP_ID and ALGOLIA_ADMIN_KEY before running this script.');
  process.exit(1);
}

// Initialize Algolia client (supporting named or default export shapes)
let client;
const factory = algoliasearchPkg.algoliasearch || algoliasearchPkg.default || algoliasearchPkg;
if (typeof factory !== 'function') {
  console.error('❌ Unexpected algoliasearch export shape; cannot initialize client.');
  process.exit(1);
}
client = factory(NEXT_PUBLIC_ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY);

// Note: using the installed Algolia client which exposes index operations
// directly on the client (no `initIndex`). We'll call `saveObjects` with
// the index name as the first argument.

// Sample data
const eventTemplates = [
  {
    objectID: 'indian_hindu_wedding',
    cultureName: 'Indian Hindu Wedding',
    displayName: '🕉️ Indian Hindu Wedding',
    description: 'Traditional Hindu wedding with multiple ceremonial events',
    typicalDuration: '3-5 days',
    events: [
      {
        eventType: 'mehendi',
        displayName: 'Mehendi Ceremony',
        description: 'Traditional henna application ceremony',
        typicalDay: 1,
        typicalDuration: '3-4 hours',
        typicalGuestTier: 'immediate_family'
      },
      {
        eventType: 'sangeet',
        displayName: 'Sangeet Night',
        description: 'Musical celebration with performances',
        typicalDay: 2,
        typicalDuration: '4-5 hours',
        typicalGuestTier: 'extended_family_friends'
      },
      {
        eventType: 'ceremony',
        displayName: 'Wedding Ceremony',
        description: 'Main wedding ritual and vows',
        typicalDay: 3,
        typicalDuration: '3-4 hours',
        typicalGuestTier: 'all_guests'
      },
      {
        eventType: 'reception',
        displayName: 'Reception',
        description: 'Celebration dinner and entertainment',
        typicalDay: 3,
        typicalDuration: '5-6 hours',
        typicalGuestTier: 'all_guests'
      }
    ],
    guestTiers: [
      {
        tierId: 'immediate_family',
        displayName: 'Immediate Family',
        description: 'Parents, siblings, grandparents',
        typicalSize: '20-40'
      },
      {
        tierId: 'extended_family_friends',
        displayName: 'Extended Family & Close Friends',
        description: 'Extended family plus close friends',
        typicalSize: '100-200'
      },
      {
        tierId: 'all_guests',
        displayName: 'All Guests',
        description: 'Everyone invited to the wedding',
        typicalSize: '200-500'
      }
    ]
  }
];

const weddings = [
  {
    objectID: 'wed_demo_001',
    coupleName: 'Sharma & Patel Wedding',
    brideName: 'Priya Sharma',
    groomName: 'Raj Patel',
    weddingDate: '2025-03-19',
    culturalType: 'indian_hindu_wedding',
    status: 'planning',
    totalGuestCount: 250,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

const events = [
  {
    objectID: 'evt_001',
    weddingId: 'wed_demo_001',
    eventType: 'mehendi',
    eventName: 'Mehendi Ceremony',
    date: '2025-03-15',
    time: '14:00',
    duration: '4 hours',
    venue: {
      name: 'Sharma Family Home',
      address: '123 Garden Lane',
      capacity: 75
    },
    guestTier: 'immediate_family',
    estimatedGuestCount: 50
  },
  {
    objectID: 'evt_002',
    weddingId: 'wed_demo_001',
    eventType: 'sangeet',
    eventName: 'Sangeet Night',
    date: '2025-03-17',
    time: '18:00',
    duration: '5 hours',
    venue: {
      name: 'Grand Ballroom',
      address: '456 Event Plaza',
      capacity: 200
    },
    guestTier: 'extended_family_friends',
    estimatedGuestCount: 150
  },
  {
    objectID: 'evt_003',
    weddingId: 'wed_demo_001',
    eventType: 'ceremony',
    eventName: 'Wedding Ceremony',
    date: '2025-03-19',
    time: '10:00',
    duration: '4 hours',
    venue: {
      name: 'Temple Hall',
      address: '789 Sacred Road',
      capacity: 300
    },
    guestTier: 'all_guests',
    estimatedGuestCount: 250
  }
];

const guests = [
  {
    objectID: 'guest_001',
    weddingId: 'wed_demo_001',
    firstName: 'Anjali',
    lastName: 'Sharma',
    fullName: 'Anjali Sharma',
    relationship: 'bride_sister',
    side: 'bride',
    tier: 'immediate_family',
    eventsInvited: ['evt_001', 'evt_002', 'evt_003'],
    rsvpStatus: {
      evt_001: 'confirmed',
      evt_002: 'confirmed',
      evt_003: 'pending'
    }
  },
  {
    objectID: 'guest_002',
    weddingId: 'wed_demo_001',
    firstName: 'Vikram',
    lastName: 'Patel',
    fullName: 'Vikram Patel',
    relationship: 'groom_brother',
    side: 'groom',
    tier: 'immediate_family',
    eventsInvited: ['evt_001', 'evt_002', 'evt_003'],
    rsvpStatus: {
      evt_001: 'confirmed',
      evt_002: 'confirmed',
      evt_003: 'confirmed'
    }
  },
  {
    objectID: 'guest_003',
    weddingId: 'wed_demo_001',
    firstName: 'Maya',
    lastName: 'Singh',
    fullName: 'Maya Singh',
    relationship: 'friend',
    side: 'bride',
    tier: 'extended_family_friends',
    eventsInvited: ['evt_002', 'evt_003'],
    rsvpStatus: {
      evt_002: 'pending',
      evt_003: 'pending'
    }
  }
];

// Seed function
async function seedData() {
  console.log('🌱 Starting to seed Algolia indices...\n');

  try {
    console.log('📝 Seeding event_templates...');
    await client.saveObjects({ indexName: 'event_templates', objects: eventTemplates });
    console.log('✅ Event templates seeded!\n');

    console.log('💒 Seeding weddings...');
    await client.saveObjects({ indexName: 'weddings', objects: weddings });
    console.log('✅ Weddings seeded!\n');

    console.log('📅 Seeding events...');
    await client.saveObjects({ indexName: 'events', objects: events });
    console.log('✅ Events seeded!\n');

    console.log('👥 Seeding guests...');
    await client.saveObjects({ indexName: 'guests', objects: guests });
    console.log('✅ Guests seeded!\n');

    console.log('🎉 All data seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
}

seedData();