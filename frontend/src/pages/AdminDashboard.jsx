import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getEvents, 
  getRegistrations, 
  verifyRegistration, 
  createEvent, 
  updateEvent, 
  deleteEvent, 
  sendAnnouncement,
  getAnalytics 
} from '../firebase';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('analytics');
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);

  // Form Builder state (for creating/editing events)
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventAmount, setEventAmount] = useState(0);
  const [eventUpi, setEventUpi] = useState('ieeelmcst@okicici');
  const [eventPayee, setEventPayee] = useState('IEEE SB LMCST');
  const [eventCode, setEventCode] = useState('');
  const [eventFields, setEventFields] = useState([
    { label: "Full Name", type: "text", required: true }
  ]);

  // Form Builder temporary field
  const [tempLabel, setTempLabel] = useState('');
  const [tempType, setTempType] = useState('text');
  const [tempRequired, setTempRequired] = useState(false);
  const [tempOptions, setTempOptions] = useState('');

  // Rejection Dialog state
  const [rejectionRegId, setRejectionRegId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annSending, setAnnSending] = useState(false);

  const fetchAdminData = async () => {
    try {
      const list = await getEvents();
      const regs = await getRegistrations();
      const stats = await getAnalytics();
      setEvents(list);
      setRegistrations(regs);
      setAnalytics(stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleAddField = () => {
    if (!tempLabel) return;
    const newField = {
      label: tempLabel,
      type: tempType,
      required: tempRequired,
      options: tempType === 'dropdown' ? tempOptions.split(',').map(s => s.trim()) : []
    };
    setEventFields(prev => [...prev, newField]);
    setTempLabel('');
    setTempOptions('');
    setTempRequired(false);
  };

  const handleRemoveField = (idx) => {
    setEventFields(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const eventData = {
      title: eventTitle,
      description: eventDesc,
      date: eventDate,
      venue: eventVenue,
      amount: Number(eventAmount),
      upiId: eventUpi,
      payeeName: eventPayee,
      eventCode: eventCode,
      registrationOpen: true,
      fields: eventFields,
      type: eventAmount > 0 ? "Workshop" : "Hackathon" // Sample type logic
    };

    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, eventData);
        alert("Event updated successfully!");
      } else {
        await createEvent(eventData);
        alert("Event created successfully!");
      }
      setShowEventForm(false);
      setEditingEvent(null);
      resetEventForm();
      fetchAdminData();
    } catch (err) {
      alert("Error saving event: " + err.message);
    }
  };

  const resetEventForm = () => {
    setEventTitle('');
    setEventDesc('');
    setEventDate('');
    setEventVenue('');
    setEventAmount(0);
    setEventUpi('ieeelmcst@okicici');
    setEventPayee('IEEE SB LMCST');
    setEventCode('');
    setEventFields([{ label: "Full Name", type: "text", required: true }]);
  };

  const handleEditEvent = (evt) => {
    setEditingEvent(evt);
    setEventTitle(evt.title);
    setEventDesc(evt.description);
    setEventDate(evt.date);
    setEventVenue(evt.venue);
    setEventAmount(evt.amount);
    setEventUpi(evt.upiId);
    setEventPayee(evt.payeeName);
    setEventCode(evt.eventCode);
    setEventFields(evt.fields || []);
    setShowEventForm(true);
  };

  const handleDeleteEvent = async (evtId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteEvent(evtId);
      alert("Event deleted.");
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleApprove = async (regId) => {
    try {
      await verifyRegistration(regId, 'approved');
      alert(`Registration ${regId} Approved!`);
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason) return;
    try {
      await verifyRegistration(rejectionRegId, 'rejected', rejectionReason);
      alert(`Registration ${rejectionRegId} Rejected.`);
      setRejectionRegId(null);
      setRejectionReason('');
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle || !annMessage) return;
    setAnnSending(true);
    try {
      await sendAnnouncement(annTitle, annMessage);
      alert("Announcement broadcasted successfully to all users!");
      setAnnTitle('');
      setAnnMessage('');
    } catch (err) {
      alert("Failed to send: " + err.message);
    } finally {
      setAnnSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-6 py-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 glass-panel rounded-2xl p-6 flex flex-col gap-6 shrink-0 h-fit">
        <div className="px-6 mb-4 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border-2 border-primary/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-5xl">shield_person</span>
          </div>
          <h2 className="text-base font-bold text-primary">Admin Center</h2>
          <p className="text-on-surface-variant text-[10px] uppercase mt-1">Evexa Control Panel</p>
        </div>

        <nav className="flex flex-col gap-2 font-body text-sm">
          {[
            { id: 'analytics', label: 'Analytics', icon: 'analytics' },
            { id: 'approvals', label: 'Pending Approvals', icon: 'pending_actions', badge: registrations.filter(r => r.status === 'pending').length },
            { id: 'events', label: 'Manage Events', icon: 'event' },
            { id: 'announcements', label: 'Announcements', icon: 'campaign' },
            { id: 'attendance', label: 'Gate Check-In', icon: 'qr_code_scanner' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'attendance') {
                  navigate('/admin/scanner');
                } else {
                  setActiveTab(tab.id);
                }
              }}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-primary/20 text-primary border-r-4 border-primary font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface hover:translate-x-1 duration-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </div>
              {tab.badge > 0 && (
                <span className="bg-primary text-on-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 space-y-6">
        {/* Tab 1: Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <h3 className="font-headline text-xl font-bold text-on-surface border-b border-primary/10 pb-4">
              System Metrics
            </h3>

            {/* High Level Stats Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel-elevated rounded-xl p-6 relative overflow-hidden group">
                <p className="text-xs font-body text-on-surface-variant uppercase tracking-wider">Total Registrations</p>
                <h3 className="text-3xl font-headline font-bold text-on-surface mt-2">{analytics.totalRegistrations}</h3>
                <div className="mt-4 text-[10px] text-on-surface-variant flex gap-4">
                  <span className="text-primary font-semibold">🟢 Approved: {analytics.approved}</span>
                  <span className="text-tertiary font-semibold">🟡 Pending: {analytics.pending}</span>
                </div>
              </div>

              <div className="glass-panel-elevated rounded-xl p-6 relative overflow-hidden group">
                <p className="text-xs font-body text-on-surface-variant uppercase tracking-wider">Total Revenue</p>
                <h3 className="text-3xl font-headline font-bold text-primary mt-2">₹{analytics.totalRevenue}</h3>
                <p className="text-[10px] text-on-surface-variant mt-4">Verified UPI payments collected</p>
              </div>

              <div className="glass-panel-elevated rounded-xl p-6 relative overflow-hidden group">
                <p className="text-xs font-body text-on-surface-variant uppercase tracking-wider">Attendance Rate</p>
                <h3 className="text-3xl font-headline font-bold text-tertiary mt-2">{analytics.attendanceRate}%</h3>
                <p className="text-[10px] text-on-surface-variant mt-4">Attendees marked present at gate</p>
              </div>
            </div>

            {/* Revenue breakdown by event */}
            <div className="glass-panel rounded-2xl p-6">
              <h4 className="text-sm font-bold text-on-surface uppercase tracking-widest mb-4">Revenue Breakdown</h4>
              <div className="space-y-4">
                {Object.entries(analytics.revenuePerEvent || {}).map(([title, amount]) => (
                  <div key={title} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-on-surface-variant">{title}</span>
                      <span className="font-semibold text-primary">₹{amount}</span>
                    </div>
                    <div className="w-full bg-surface-container-high rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${analytics.totalRevenue > 0 ? (amount / analytics.totalRevenue) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Approvals */}
        {activeTab === 'approvals' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface border-b border-primary/10 pb-4">
              Pending Approvals ({registrations.filter(r => r.status === 'pending').length})
            </h3>

            {registrations.filter(r => r.status === 'pending').length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-primary text-4xl mb-2">done_all</span>
                <p className="text-on-surface-variant text-sm">All registrations are processed. Good job!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {registrations.filter(r => r.status === 'pending').map(reg => {
                  const evt = events.find(e => e.id === reg.eventId) || {};
                  return (
                    <div key={reg.registrationId} className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row gap-6">
                      
                      {/* Left: Metadata and Responses */}
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-bold text-on-surface">{reg.userName}</h4>
                            <p className="text-xs text-primary">{reg.userEmail}</p>
                          </div>
                          <span className="font-mono text-xs font-semibold text-tertiary select-all">{reg.registrationId}</span>
                        </div>

                        <div className="p-3 bg-surface-container/30 rounded-xl space-y-1 text-xs border border-primary/5">
                          <div className="text-on-surface font-semibold mb-2 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">local_activity</span> Event: {evt.title}
                          </div>
                          {Object.entries(reg.responses || {}).map(([lbl, val]) => (
                            <div key={lbl} className="flex justify-between border-b border-primary/5 pb-1">
                              <span className="text-on-surface-variant">{lbl}:</span>
                              <span className="font-semibold text-on-surface">{typeof val === 'string' && val.startsWith('data:') ? 'Attached File' : String(val)}</span>
                            </div>
                          ))}
                        </div>

                        {/* OCR Result Card */}
                        {reg.ocrData && (
                          <div className="p-4 rounded-xl bg-surface-container-high/35 border border-primary/10 space-y-2">
                            <h5 className="text-xs font-bold text-primary uppercase tracking-wider">OCR Scan Output</h5>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>OCR Status: 
                                <strong className={reg.ocrData.status === 'LIKELY_VALID' ? ' text-primary ml-1' : ' text-error ml-1'}>
                                  {reg.ocrData.status}
                                </strong>
                              </div>
                              <div>Extracted Amt: <strong className="text-on-surface">₹{reg.ocrData.amount || 'None'}</strong></div>
                              <div>UPI Target: <strong className="text-on-surface">{reg.ocrData.upiId === evt.upiId ? 'Match' : 'No Match'}</strong></div>
                              <div className="col-span-2 text-[10px] font-mono bg-background/50 p-2 rounded max-h-[80px] overflow-y-auto mt-1 whitespace-pre-line text-on-surface-variant">
                                {reg.ocrData.extractedText}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-4">
                          <button
                            onClick={() => handleApprove(reg.registrationId)}
                            className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/35 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setRejectionRegId(reg.registrationId)}
                            className="bg-error/20 text-error border border-error/30 hover:bg-error/35 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>

                      {/* Right: Payment Screenshot Preview */}
                      {reg.paymentProofUrl && (
                        <div className="w-full lg:w-72 border border-primary/10 rounded-xl overflow-hidden bg-background/60 flex items-center justify-center p-2 relative aspect-[4/3] self-center shrink-0">
                          <img 
                            src={reg.paymentProofUrl} 
                            alt="Payment Screenshot Proof" 
                            className="h-full max-h-[220px] object-contain hover:scale-105 transition-transform cursor-zoom-in"
                            onClick={() => window.open(reg.paymentProofUrl)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Manage Events */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-primary/10 pb-4">
              <h3 className="font-headline text-xl font-bold text-on-surface">
                Event Builder & Config
              </h3>
              {!showEventForm && (
                <button
                  onClick={() => {
                    setEditingEvent(null);
                    resetEventForm();
                    setShowEventForm(true);
                  }}
                  className="glass-button-primary px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  Create Event
                </button>
              )}
            </div>

            {showEventForm ? (
              <div className="glass-panel-elevated p-8 rounded-2xl relative">
                <h4 className="text-lg font-bold text-on-surface mb-6">
                  {editingEvent ? `Edit Event: ${editingEvent.title}` : 'Create New Event'}
                </h4>

                <form onSubmit={handleSaveEvent} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Event Title</label>
                      <input 
                        type="text" 
                        required 
                        value={eventTitle} 
                        onChange={(e) => setEventTitle(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="e.g. AI INTELLI WEEK 2026"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Event Code (Unique)</label>
                      <input 
                        type="text" 
                        required 
                        value={eventCode} 
                        onChange={(e) => setEventCode(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="e.g. AIW26"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Event Date</label>
                      <input 
                        type="date" 
                        required 
                        value={eventDate} 
                        onChange={(e) => setEventDate(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Venue</label>
                      <input 
                        type="text" 
                        required 
                        value={eventVenue} 
                        onChange={(e) => setEventVenue(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="e.g. Main Auditorium"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Registration Fee (INR, 0 for free)</label>
                      <input 
                        type="number" 
                        required 
                        value={eventAmount} 
                        onChange={(e) => setEventAmount(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-on-surface-variant font-semibold">Payee Name (UPI Recipient)</label>
                      <input 
                        type="text" 
                        value={eventPayee} 
                        onChange={(e) => setEventPayee(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="e.g. IEEE SB LMCST"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs text-on-surface-variant font-semibold">UPI ID (e.g. upi@okicici)</label>
                      <input 
                        type="text" 
                        value={eventUpi} 
                        onChange={(e) => setEventUpi(e.target.value)} 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="e.g. ieeelmcst@okicici"
                      />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs text-on-surface-variant font-semibold">Description</label>
                      <textarea 
                        required 
                        value={eventDesc} 
                        onChange={(e) => setEventDesc(e.target.value)} 
                        rows="3" 
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm" 
                        placeholder="Provide details about the event..."
                      />
                    </div>
                  </div>

                  {/* Form Builder Section */}
                  <div className="border-t border-primary/10 pt-6 mt-6">
                    <h5 className="text-sm font-bold text-on-surface mb-4">Registration Form Builder</h5>
                    
                    {/* Added Fields */}
                    <div className="space-y-2 mb-4">
                      {eventFields.map((f, fIdx) => (
                        <div key={fIdx} className="flex justify-between items-center bg-surface-container/50 px-4 py-2.5 rounded-lg border border-primary/5 text-xs text-on-surface-variant">
                          <div>
                            <strong className="text-on-surface">{f.label}</strong> ({f.type})
                            {f.required && <span className="text-error font-bold ml-1">* Required</span>}
                            {f.options?.length > 0 && <span className="ml-2 opacity-65">Options: [{f.options.join(', ')}]</span>}
                          </div>
                          <button 
                            type="button" 
                            onClick={() => handleRemoveField(fIdx)} 
                            className="text-error hover:text-error/80 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Field builder input */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-surface-container-low/40 p-4 rounded-xl border border-primary/5">
                      <div className="space-y-1">
                        <label className="text-[10px] text-on-surface-variant font-bold">Field Name</label>
                        <input 
                          type="text" 
                          value={tempLabel} 
                          onChange={(e) => setTempLabel(e.target.value)} 
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-xs" 
                          placeholder="e.g. Phone Number"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-on-surface-variant font-bold">Field Type</label>
                        <select 
                          value={tempType} 
                          onChange={(e) => setTempType(e.target.value)} 
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-xs appearance-none"
                        >
                          <option value="text" className="bg-surface text-on-surface">Text Input</option>
                          <option value="dropdown" className="bg-surface text-on-surface">Dropdown</option>
                          <option value="checkbox" className="bg-surface text-on-surface">Checkbox</option>
                          <option value="file" className="bg-surface text-on-surface">File Upload</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-on-surface-variant font-bold">Dropdown Options (Comma Separated)</label>
                        <input 
                          type="text" 
                          disabled={tempType !== 'dropdown'}
                          value={tempOptions} 
                          onChange={(e) => setTempOptions(e.target.value)} 
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-xs disabled:opacity-50" 
                          placeholder="e.g. ECE, CSE"
                        />
                      </div>
                      <div className="flex items-center gap-4 h-10">
                        <label className="flex items-center gap-1 text-[10px] text-on-surface-variant font-bold cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={tempRequired} 
                            onChange={() => setTempRequired(!tempRequired)} 
                            className="rounded border-primary/20 bg-surface text-primary"
                          />
                          Required
                        </label>
                        <button
                          type="button"
                          onClick={handleAddField}
                          className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/35 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer grow text-center"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button
                      type="submit"
                      className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/35 px-6 py-3 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Save Event
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEventForm(false);
                        setEditingEvent(null);
                        resetEventForm();
                      }}
                      className="glass-button-secondary px-6 py-3 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                {events.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">No events created yet.</p>
                ) : (
                  events.map(evt => (
                    <div key={evt.id} className="glass-panel p-5 rounded-xl flex justify-between items-center">
                      <div>
                        <h4 className="text-base font-bold text-on-surface">{evt.title}</h4>
                        <p className="text-xs text-on-surface-variant mt-1">
                          Code: <strong className="text-primary">{evt.eventCode}</strong> | Fee: ₹{evt.amount} | Date: {evt.date}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEditEvent(evt)}
                          className="text-xs text-primary hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(evt.id)}
                          className="text-xs text-error hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Announcements */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface border-b border-primary/10 pb-4">
              Broadcast System
            </h3>

            <div className="glass-panel rounded-2xl p-6 max-w-xl">
              <p className="text-xs text-on-surface-variant mb-6 leading-relaxed">
                Send a real-time broadcast notification containing important announcements or event venue changes. This alerts all registered participants in their dashboard.
              </p>

              <form onSubmit={handleSendAnnouncement} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-on-surface-variant font-semibold">Announcement Title</label>
                  <input 
                    type="text" 
                    required 
                    value={annTitle} 
                    onChange={(e) => setAnnTitle(e.target.value)} 
                    placeholder="e.g. Schedule Update - Room Changed"
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-0 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-on-surface-variant font-semibold">Announcement Message</label>
                  <textarea 
                    required 
                    value={annMessage} 
                    onChange={(e) => setAnnMessage(e.target.value)} 
                    placeholder="Provide detailed message here..."
                    rows="4"
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-0 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={annSending}
                  className="w-full glass-button-primary rounded-xl py-3.5 px-4 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
                >
                  {annSending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                      Broadcasting...
                    </>
                  ) : (
                    <>
                      Broadcast Announcement
                      <span className="material-symbols-outlined text-sm">campaign</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Rejection Reason Modal */}
      {rejectionRegId && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel-elevated rounded-2xl p-6 max-w-md w-full space-y-4">
            <h4 className="text-lg font-bold text-on-surface">Rejection Reason</h4>
            <p className="text-xs text-on-surface-variant">Please specify why the registration for {rejectionRegId} is rejected. This is sent to the participant.</p>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                required
                rows="3"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Screen shot blurry, Transaction Reference mismatch."
                className="w-full glass-input rounded-xl px-3 py-2.5 text-xs"
              />
              <div className="flex gap-4 justify-end">
                <button
                  type="submit"
                  className="bg-error/20 text-error border border-error/30 hover:bg-error/35 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Confirm Reject
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectionRegId(null);
                    setRejectionReason('');
                  }}
                  className="glass-button-secondary px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
