import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEvents } from '../firebase';
import { useAuth } from '../context/AuthContext';

const Explore = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const list = await getEvents();
        setEvents(list);
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleRegisterClick = (eventId) => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/register/${eventId}`);
    }
  };

  // Filter logic
  const filteredEvents = events.filter(evt => {
    const matchesSearch = evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          evt.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || evt.type === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto w-full px-8 py-12 flex flex-col gap-12">
      {/* Ambient background blur */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      {/* Header Section */}
      <section className="flex flex-col gap-6 pt-8">
        <h1 className="text-4xl md:text-6xl font-headline font-bold text-on-surface tracking-tight">
          Discover <span className="text-primary">Next-Gen</span> Events
        </h1>
        <p className="text-lg text-on-surface-variant max-w-2xl font-body">
          Explore cutting-edge workshops, seminars, and hackathons hosted by Evexa. Secure your spot in the future of tech.
        </p>

        {/* Filters and Search Bar Container */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-4">
          <div className="flex flex-wrap gap-3">
            {['All', 'Workshop', 'Seminar', 'Hackathon'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`glass-panel px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                  activeCategory === cat 
                    ? 'text-primary border-primary/60 shadow-[0_0_15px_rgba(125,211,252,0.15)] bg-primary/10' 
                    : 'text-on-surface-variant hover:text-primary hover:border-primary/30'
                }`}
              >
                {cat === 'All' ? 'All Events' : cat + 's'}
              </button>
            ))}
          </div>

          <div className="relative primary-glow rounded-full w-full md:w-80">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-panel text-sm text-on-surface rounded-full py-2.5 pl-10 pr-4 w-full border-primary/20 focus:border-primary/50 focus:ring-0 focus:outline-none transition-all placeholder:text-on-surface-variant/50"
            />
          </div>
        </div>
      </section>

      {/* Events Grid (Bento Style) */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl p-12">
          <span className="material-symbols-outlined text-primary text-5xl mb-4">search_off</span>
          <h3 className="text-xl font-bold text-on-surface">No events found</h3>
          <p className="text-on-surface-variant text-sm mt-2">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt, idx) => {
            // Make the first card featured (span 2 columns on desktop) if it matches 'All' or is the first element
            const isFeatured = idx === 0 && activeCategory === 'All';
            
            if (isFeatured) {
              return (
                <div key={evt.id} className="glass-panel-elevated rounded-xl p-1 flex flex-col md:col-span-2 lg:col-span-2 group overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                  <div className="h-64 w-full rounded-lg bg-surface-container relative overflow-hidden mb-4">
                    <img 
                      src={evt.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"} 
                      alt={evt.title} 
                      className="w-full h-full object-cover opacity-80 mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-700 group-hover:scale-105" 
                    />
                    <div className="absolute top-4 left-4 glass-panel px-3 py-1 rounded-full text-xs font-semibold text-primary uppercase tracking-wider">
                      Featured {evt.type}
                    </div>
                  </div>
                  <div className="px-6 pb-6 flex flex-col gap-4 flex-grow justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2 gap-4">
                        <h2 className="text-2xl font-headline font-bold text-on-surface group-hover:text-primary transition-colors">
                          {evt.title}
                        </h2>
                        <span className="text-xl font-bold text-tertiary whitespace-nowrap">
                          {evt.amount === 0 ? 'Free' : `₹${evt.amount}`}
                        </span>
                      </div>
                      <p className="text-on-surface-variant text-sm line-clamp-3">
                        {evt.description}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 mt-4">
                      <div className="flex flex-wrap items-center gap-4 text-sm text-on-surface-variant">
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[18px] text-primary/70">calendar_month</span>
                          <span>{evt.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[18px] text-primary/70">location_on</span>
                          <span>{evt.venue}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[18px] text-primary/70">account_balance_wallet</span>
                          <span>{evt.upiId}</span>
                        </div>
                      </div>
                      
                      {evt.registrationOpen ? (
                        <button 
                          onClick={() => handleRegisterClick(evt.id)}
                          className="w-full bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 hover:border-primary/50 transition-all duration-300 py-3 rounded-lg font-semibold mt-2 shadow-[0_0_15px_rgba(125,211,252,0.05)] hover:shadow-[0_0_20px_rgba(125,211,252,0.15)] flex justify-center items-center gap-2 cursor-pointer"
                        >
                          Register Now
                          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                        </button>
                      ) : (
                        <button 
                          disabled
                          className="w-full bg-surface-container-high text-on-surface-variant/40 border border-primary/5 py-3 rounded-lg font-semibold mt-2 cursor-not-allowed flex justify-center items-center gap-2"
                        >
                          Registrations Closed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={evt.id} className="glass-panel rounded-xl p-1 flex flex-col group overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-tertiary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                <div className="h-48 w-full rounded-lg bg-surface-container relative overflow-hidden mb-4">
                  <img 
                    src={evt.image || "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=500"} 
                    alt={evt.title} 
                    className="w-full h-full object-cover opacity-70 mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-700 group-hover:scale-105" 
                  />
                  <div className={`absolute top-4 left-4 glass-panel px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    evt.type === 'Hackathon' ? 'text-primary' : evt.type === 'Workshop' ? 'text-tertiary' : 'text-secondary'
                  }`}>
                    {evt.type}
                  </div>
                </div>
                <div className="px-5 pb-5 flex flex-col gap-4 flex-grow justify-between">
                  <div>
                    <h3 className="text-lg font-headline font-semibold text-on-surface group-hover:text-primary transition-colors leading-tight min-h-[50px] line-clamp-2">
                      {evt.title}
                    </h3>
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-sm font-semibold text-primary">
                        {evt.amount === 0 ? 'Free' : `₹${evt.amount}`}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2 text-xs text-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-tertiary/70">schedule</span>
                        <span>{evt.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-tertiary/70">meeting_room</span>
                        <span>{evt.venue}</span>
                      </div>
                    </div>
                    {evt.registrationOpen ? (
                      <button 
                        onClick={() => handleRegisterClick(evt.id)}
                        className="w-full bg-surface-container hover:bg-primary/10 text-on-surface hover:text-primary border border-primary/10 hover:border-primary/30 transition-all duration-300 py-2.5 rounded-lg font-medium mt-1 text-sm cursor-pointer"
                      >
                        Register Now
                      </button>
                    ) : (
                      <button 
                        disabled
                        className="w-full bg-surface-container-high text-on-surface-variant/40 border border-primary/5 py-2.5 rounded-lg font-medium mt-1 text-sm cursor-not-allowed"
                      >
                        Closed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default Explore;
