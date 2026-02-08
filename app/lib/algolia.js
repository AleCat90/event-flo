import { algoliasearch } from 'algoliasearch';

// Initialize client
const client = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
);

// Export indices for easy access
export const eventTemplatesIndex = client.initIndex({ indexName: 'event_templates' });
export const weddingsIndex = client.initIndex('weddings');
export const eventsIndex = client.initIndex('events');
export const guestsIndex = client.initIndex('guests');

export default client;