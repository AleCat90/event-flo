'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { InstantSearch, SearchBox, RefinementList, Stats, Configure, useHits, useInstantSearch } from 'react-instantsearch';
import { algoliasearch } from 'algoliasearch';
import { normalizePriorities } from '../lib/normalizeInquiry';
import { normalizeGuestCount } from '../lib/normalizeGuestCount';
import { normalizeInquiry } from '../lib/normalizeInquiry';



// Initialize Algolia client for InstantSearch
const searchClient = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY
);

// Custom Hits Component with our design
function InquiryHits() {
  const { hits } = useHits();
  const { status } = useInstantSearch();

  if (status === 'loading' || status === 'stalled') {
    return (
      <div className="text-center py-20">
        <div className="inline-block animate-spin text-6xl">🌸</div>
        <p className="mt-4 text-stone-700 font-medium">Searching celebrations...</p>
      </div>
    );
  }

  if (hits.length === 0) {
    return (
      <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-3xl p-16 text-center shadow-xl border-2 border-orange-200">
        <div className="text-8xl mb-6">🌺</div>
        <h3 className="text-3xl font-bold text-stone-900 mb-3">
          No celebrations found
        </h3>
        <p className="text-stone-600 text-lg mb-6">
          Try adjusting your search or filters
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        {hits
        .map(normalizeInquiry)
        .filter(Boolean)
        .map((inquiry) => (
        <InquiryCard key={inquiry.id} inquiry={inquiry} />
        ))}
    </div>
  );
}

// Individual Inquiry Card Component
function InquiryCard({ inquiry }) {
  const getUrgencyStyle = (urgency) => {
    const styles = {
      high: 'bg-gradient-to-r from-red-100 to-orange-100 text-red-800 border-red-300',
      medium: 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 border-amber-300',
      low: 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border-emerald-300',
    };
    return styles[urgency] || styles.low;
  };

  const formatDate = (timestamp) =>
    new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const priorities = normalizePriorities(inquiry.priorities);

  return (
    <div className="group relative bg-gradient-to-br from-white to-orange-50/30 rounded-3xl p-8 shadow-lg border-2 border-orange-200/50 hover:border-fuchsia-400 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
      
      {/* Decorative Corner Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-fuchsia-200/20 to-transparent rounded-bl-full pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-3xl font-bold">
            {inquiry.weddingType || inquiry.culture?.primary || 'Event Inquiry'}
          </h3>
          <p className="text-sm text-stone-600">
            📅 {formatDate(inquiry.createdAt)}
          </p>
        </div>

        {inquiry.timeline?.urgency && (
          <span
            className={`px-4 py-2 rounded-full text-xs font-bold border-2 ${getUrgencyStyle(
              inquiry.timeline.urgency
            )}`}
          >
            {inquiry.timeline.urgency.toUpperCase()}
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <div className="text-xs uppercase text-stone-500">Guests</div>
          <div className="font-black">
            {normalizeGuestCount(inquiry.guestCount) ?? 'TBD'}
          </div>
        </div>

        <div>
          <div className="text-xs uppercase text-stone-500">Budget</div>
          <div className="font-black capitalize">
            {inquiry.budget?.tier || 'Flexible'}
          </div>
        </div>

        <div>
          <div className="text-xs uppercase text-stone-500">Events</div>
          <div className="font-black">
            {inquiry.events?.count || 1}
          </div>
        </div>
      </div>

      {/* Priorities */}
      {priorities.length > 0 && (
        <div className="mb-6">
          <div className="text-xs uppercase text-stone-500 mb-2">
            Top Priorities
          </div>
          <div className="flex gap-2 flex-wrap">
            {priorities.map((p, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-gradient-to-r from-coral to-marigold text-coral text-xs font-bold"
              >
                {String(p).replace(/_/g, ' ').toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pt-4 border-t flex justify-between items-center">
        <span className="text-sm">{inquiry.contact?.email}</span>
        <button className="px-4 py-2 rounded-lg bg-orange-500 text-white font-bold">
          View
        </button>
      </div>
    </div>
  );
}


// Main Dashboard Component
export default function PlannerDashboard() {
  const [totalInquiries, setTotalInquiries] = useState(0);

  useEffect(() => {
    // Fetch total count for stats
    fetch('/api/inquiries')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to fetch inquiries: ${res.status}`);
        }
        return res.json();
      })
      .then(data => setTotalInquiries(data.inquiries?.length || 0))
      .catch(err => {
        console.error('Error fetching inquiries:', err);
        setTotalInquiries(0);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-linen via-sand/30 to-coral/20">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        
        {/* Header */}
        <div className="mb-10">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-orange-700 hover:text-fuchsia-600 mb-6 font-bold text-lg transition-colors"
          >
            ← Back to Home
          </Link>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div>
              <h1 className="text-5xl md:text-6xl font-black mb-3 bg-gradient-to-r from-orange-600 via-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">
                Event Dashboard
              </h1>
              <p className="text-stone-600 text-xl font-medium">
                Manage and discover beautiful events ✨
              </p>
            </div>
          </div>
        </div>

        {/* Algolia InstantSearch Wrapper */}
        <InstantSearch
          searchClient={searchClient}
          indexName="inquiries"
          future={{ preserveSharedStateOnUnmount: true }}
        >
            <Configure 
                hitsPerPage={20}
                removeWordsIfNoResults="firstWords" 
            />
          
          {/* Search & Filters Section */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-10">
            
            {/* Left Sidebar - Filters */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Search Box */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 border-orange-200">
                <h3 className="text-lg font-black text-stone-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🔍</span>
                  Search
                </h3>
                <SearchBox
                  placeholder="Search celebrations..."
                  classNames={{
                    root: 'w-full',
                    form: 'relative',
                    input: 'w-full px-4 py-3 rounded-xl border-2 border-orange-300 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-200 outline-none text-stone-900 font-medium',
                    submit: 'absolute right-3 top-1/2 -translate-y-1/2',
                    reset: 'absolute right-12 top-1/2 -translate-y-1/2'
                  }}
                />
              </div>

              {/* Culture Filter */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 border-orange-200">
                <h3 className="text-lg font-black text-stone-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🌍</span>
                  Culture
                </h3>
                <RefinementList
                  attribute="culture.primary"
                  limit={5}
                  showMore={true}
                  classNames={{
                    list: 'space-y-2',
                    item: 'flex items-center gap-2',
                    checkbox: 'w-5 h-5 rounded border-2 border-orange-400 text-fuchsia-600 focus:ring-fuchsia-500',
                    label: 'flex-1 text-sm font-medium text-stone-700 cursor-pointer',
                    count: 'px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold'
                  }}
                />
              </div>

              {/* Budget Tier Filter */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 border-orange-200">
                <h3 className="text-lg font-black text-stone-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💰</span>
                  Budget
                </h3>
                <RefinementList
                  attribute="budget.tier"
                  classNames={{
                    list: 'space-y-2',
                    item: 'flex items-center gap-2',
                    checkbox: 'w-5 h-5 rounded border-2 border-orange-400 text-fuchsia-600 focus:ring-fuchsia-500',
                    label: 'flex-1 text-sm font-medium text-stone-700 cursor-pointer capitalize',
                    count: 'px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold'
                  }}
                />
              </div>

              {/* Urgency Filter */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 border-orange-200">
                <h3 className="text-lg font-black text-stone-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⚡</span>
                  Urgency
                </h3>
                <RefinementList
                  attribute="timeline.urgency"
                  classNames={{
                    list: 'space-y-2',
                    item: 'flex items-center gap-2',
                    checkbox: 'w-5 h-5 rounded border-2 border-orange-400 text-fuchsia-600 focus:ring-fuchsia-500',
                    label: 'flex-1 text-sm font-medium text-stone-700 cursor-pointer capitalize',
                    count: 'px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold'
                  }}
                />
              </div>

              {/* Multi-Day Filter */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 border-orange-200">
                <h3 className="text-lg font-black text-stone-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🎊</span>
                  Type
                </h3>
                <RefinementList
                  attribute="events.isMultiDay"
                  transformItems={(items) =>
                    items.map((item) => ({
                      ...item,
                      label: item.label === 'true' ? 'Multi-Day' : 'Single Day'
                    }))
                  }
                  classNames={{
                    list: 'space-y-2',
                    item: 'flex items-center gap-2',
                    checkbox: 'w-5 h-5 rounded border-2 border-orange-400 text-fuchsia-600 focus:ring-fuchsia-500',
                    label: 'flex-1 text-sm font-medium text-stone-700 cursor-pointer',
                    count: 'px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold'
                  }}
                />
              </div>
            </div>

            {/* Right Side - Results */}
            <div className="lg:col-span-3">
              
              {/* Stats Bar */}
              <div className="bg-gradient-to-r from-orange-500 via-fuchsia-500 to-indigo-500 rounded-3xl p-6 mb-8 text-white shadow-2xl">
                <Stats
                  classNames={{
                    root: 'text-center',
                    text: 'text-xl font-bold'
                  }}
                  translations={{
                    rootElementText({ nbHits, processingTimeMS }) {
                      return `✨ Found ${nbHits.toLocaleString()} celebration${nbHits !== 1 ? 's' : ''} in ${processingTimeMS}ms`;
                    }
                  }}
                />
              </div>

              {/* Results */}
              <InquiryHits />
            </div>
          </div>
        </InstantSearch>
      </div>
    </div>
  );
}
