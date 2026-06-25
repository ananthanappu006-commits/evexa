import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { getParticipantRegistrations, getEvents, getNotifications, markNotificationRead } from '../firebase';
import { useAuth } from '../context/AuthContext';

const ParticipantDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('events');
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [qrCodes, setQrCodes] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!user) return;
    try {
      const regList = await getParticipantRegistrations(user.uid);
      const evts = await getEvents();
      const notifs = await getNotifications(user.uid);

      setRegistrations(regList);
      setEvents(evts);
      setNotifications(notifs);

      // Pre-generate QR codes for approved tickets
      const codes = {};
      for (const reg of regList) {
        if (reg.status === 'approved') {
          const qrDataStr = JSON.stringify({
            ticketId: reg.ticketId,
            userId: reg.userId,
            eventId: reg.eventId
          });
          const url = await QRCode.toDataURL(qrDataStr, { width: 180, margin: 1 });
          codes[reg.ticketId] = url;
        }
      }
      setQrCodes(codes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const handleNotificationClick = async (nId) => {
    try {
      await markNotificationRead(nId);
      // Refresh notifications
      const updated = await getNotifications(user.uid);
      setNotifications(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const generateCertificate = (reg, evt) => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [640, 480]
    });

    const certId = `CERT-${reg.eventId}-${reg.registrationId}`;

    // Draw Certificate Border & Styling
    doc.setFillColor(15, 21, 36); // Deep Navy background
    doc.rect(0, 0, 640, 480, 'F');

    // Inner gold border
    doc.setDrawColor(125, 211, 252); // Sky blue frame
    doc.setLineWidth(3);
    doc.rect(20, 20, 600, 440);

    doc.setDrawColor(200, 160, 240); // Lavender thin double border
    doc.setLineWidth(1);
    doc.rect(25, 25, 590, 430);

    // Title
    doc.setTextColor(125, 211, 252); // Sky blue
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(28);
    doc.text('CERTIFICATE OF PARTICIPATION', 320, 100, { align: 'center' });

    // Subtitle
    doc.setTextColor(224, 232, 240);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(16);
    doc.text('THIS IS PROUDLY PRESENTED TO', 320, 160, { align: 'center' });

    // Name
    doc.setTextColor(200, 160, 240); // Lavender
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(24);
    doc.text(reg.userName.toUpperCase(), 320, 210, { align: 'center' });

    // Description
    doc.setTextColor(160, 180, 196);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);
    const line1 = `for successful participation and attendance in the collegiate event`;
    const line2 = `"${evt.title}"`;
    const line3 = `held on ${evt.date} at ${evt.venue}.`;
    doc.text(line1, 320, 260, { align: 'center' });
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(224, 232, 240);
    doc.text(line2, 320, 280, { align: 'center' });
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(160, 180, 196);
    doc.text(line3, 320, 300, { align: 'center' });

    // Certificate ID & Signatures
    doc.setFontSize(10);
    doc.setTextColor(125, 211, 252);
    doc.text(`ID: ${certId}`, 50, 400);

    doc.setTextColor(160, 180, 196);
    doc.line(450, 390, 570, 390);
    doc.text('AUTHORIZED IEEE SIGNATURE', 510, 405, { align: 'center' });

    // Save Certificate
    doc.save(`${certId}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-7xl mx-auto w-full px-6 py-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar Rail */}
      <aside className="w-full md:w-64 glass-panel rounded-2xl p-6 flex flex-col gap-6 shrink-0 h-fit">
        <div className="flex items-center gap-4 border-b border-primary/10 pb-4">
          <div className="w-12 h-12 rounded-full glass-elevated flex items-center justify-center overflow-hidden border border-primary/20">
            <span className="material-symbols-outlined text-primary text-3xl">account_circle</span>
          </div>
          <div className="truncate">
            <h2 className="text-sm font-bold text-on-surface truncate">{user.displayName || user.email.split('@')[0]}</h2>
            <p className="text-xs text-on-surface-variant truncate">Participant Portal</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2 font-body text-sm">
          {[
            { id: 'events', label: 'My Events', icon: 'event' },
            { id: 'tickets', label: 'My Tickets', icon: 'qr_code' },
            { id: 'certificates', label: 'My Certificates', icon: 'workspace_premium' },
            { id: 'notifications', label: 'Notifications', icon: 'notifications', badge: unreadCount },
            { id: 'profile', label: 'My Profile', icon: 'account_circle' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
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
                <span className="bg-error text-on-error text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Panel Canvas */}
      <main className="flex-1 space-y-6">
        {/* Welcome Banner */}
        {activeTab === 'events' && (
          <div className="glass-elevated p-8 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl -mr-20 -mt-20 pointer-events-none"></div>
            <h2 className="font-headline text-3xl font-bold text-on-surface mb-2">Welcome back, {user.displayName || 'Participant'}</h2>
            <p className="text-on-surface-variant mb-6 max-w-md">Your event checklist is looking strong. Keep learning, building, and growing.</p>
            <button 
              onClick={() => navigate('/explore')} 
              className="bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors px-5 py-2.5 rounded-lg text-sm font-semibold shadow-[0_0_15px_rgba(125,211,252,0.1)] flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">explore</span>
              Browse Catalog
            </button>
          </div>
        )}

        {/* Tab 1: My Events */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2 border-b border-primary/10 pb-4">
              <span className="material-symbols-outlined text-primary">calendar_month</span>
              Registered Events
            </h3>

            {registrations.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-2">calendar_today</span>
                <p className="text-on-surface-variant text-sm">You haven't registered for any events yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {registrations.map(reg => {
                  const evt = events.find(e => e.id === reg.eventId) || {};
                  return (
                    <div 
                      key={reg.registrationId} 
                      className={`glass-panel rounded-xl p-5 border-l-4 group hover:-translate-y-1 transition-all duration-300 ${
                        reg.status === 'approved' ? 'border-l-primary' : reg.status === 'rejected' ? 'border-l-error' : 'border-l-tertiary'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          reg.status === 'approved' 
                            ? 'bg-primary/15 text-primary border border-primary/20' 
                            : reg.status === 'rejected' 
                            ? 'bg-error/15 text-error border border-error/20' 
                            : 'bg-tertiary/15 text-tertiary border border-tertiary/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            reg.status === 'approved' ? 'bg-primary' : reg.status === 'rejected' ? 'bg-error' : 'bg-tertiary animate-pulse'
                          }`}></span>
                          {reg.status}
                        </span>
                        <span className="text-xs text-on-surface-variant font-mono">{reg.registrationId}</span>
                      </div>

                      <h4 className="text-lg font-bold text-on-surface group-hover:text-primary transition-colors">
                        {evt.title}
                      </h4>
                      <p className="text-xs text-on-surface-variant mt-1.5 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm">schedule</span> {evt.date} | 
                        <span className="material-symbols-outlined text-sm">meeting_room</span> {evt.venue}
                      </p>

                      <div className="mt-4 pt-4 border-t border-primary/5 text-xs space-y-1.5 text-on-surface-variant">
                        {Object.entries(reg.responses || {}).map(([lbl, val]) => (
                          <div key={lbl} className="flex justify-between">
                            <span>{lbl}:</span>
                            <span className="font-semibold text-on-surface">{typeof val === 'string' && val.startsWith('data:') ? 'Attached File' : String(val)}</span>
                          </div>
                        ))}
                      </div>

                      {reg.status === 'pending' && reg.paymentStatus === 'pending' && (
                        <button
                          onClick={() => navigate(`/payment/${reg.registrationId}`)}
                          className="w-full mt-4 glass-button-primary py-2.5 rounded-lg text-xs font-semibold flex justify-center items-center gap-2 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">payments</span>
                          Proceed to Payment (₹{evt.amount})
                        </button>
                      )}

                      {reg.status === 'rejected' && reg.rejectionReason && (
                        <div className="mt-3 p-3 rounded-lg bg-error-container/30 border border-error/15 text-xs text-error font-medium">
                          Rejection Reason: {reg.rejectionReason}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Tickets */}
        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2 border-b border-primary/10 pb-4">
              <span className="material-symbols-outlined text-primary">qr_code</span>
              Active Tickets
            </h3>

            {registrations.filter(r => r.status === 'approved').length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-2">confirmation_number</span>
                <p className="text-on-surface-variant text-sm">Tickets appear here after your registration gets approved.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {registrations.filter(r => r.status === 'approved').map(reg => {
                  const evt = events.find(e => e.id === reg.eventId) || {};
                  return (
                    <div key={reg.ticketId} className="glass-panel-elevated rounded-2xl overflow-hidden flex flex-col border border-primary/10">
                      {/* Ticket Header */}
                      <div className="bg-primary/10 p-5 border-b border-primary/10 text-center relative">
                        <div className="absolute top-2 left-2 text-[8px] font-bold text-primary font-mono tracking-widest">EVEXA PASS</div>
                        <h4 className="text-md font-bold text-primary truncate px-8">{evt.title}</h4>
                      </div>

                      {/* Ticket Body */}
                      <div className="p-6 flex flex-col items-center gap-4 text-center">
                        <div className="p-2 bg-white rounded-xl border border-primary/20">
                          {qrCodes[reg.ticketId] ? (
                            <img src={qrCodes[reg.ticketId]} alt="Ticket QR" className="w-36 h-36" />
                          ) : (
                            <div className="w-36 h-36 flex items-center justify-center text-background text-xs">Loading QR...</div>
                          )}
                        </div>

                        <div className="space-y-1 w-full">
                          <div className="text-xs text-on-surface-variant uppercase tracking-wider">Attendee</div>
                          <div className="text-md font-bold text-on-surface">{reg.userName}</div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-primary/5 text-xs text-on-surface-variant">
                          <div>
                            <div>Date</div>
                            <strong className="text-on-surface">{evt.date}</strong>
                          </div>
                          <div>
                            <div>Venue</div>
                            <strong className="text-on-surface truncate block">{evt.venue}</strong>
                          </div>
                        </div>

                        <div className="w-full mt-2 pt-4 border-t border-primary/5 flex justify-between items-center text-xs">
                          <span className="font-mono text-on-surface-variant">ID: {reg.ticketId}</span>
                          <span className={`inline-flex items-center gap-1 font-bold ${
                            reg.attendance ? 'text-primary' : 'text-tertiary'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${reg.attendance ? 'bg-primary' : 'bg-tertiary animate-pulse'}`}></span>
                            {reg.attendance ? 'Checked In' : 'Active Pass'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Certificates */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2 border-b border-primary/10 pb-4">
              <span className="material-symbols-outlined text-primary">workspace_premium</span>
              Event Certificates
            </h3>

            {registrations.filter(r => r.status === 'approved' && r.attendance).length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-2">award_star</span>
                <p className="text-on-surface-variant text-sm">
                  Certificates are issued once your payment is approved and your attendance is marked present at the venue.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {registrations.filter(r => r.status === 'approved' && r.attendance).map(reg => {
                  const evt = events.find(e => e.id === reg.eventId) || {};
                  return (
                    <div 
                      key={reg.registrationId} 
                      className="glass-panel rounded-xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex gap-4 items-center">
                        <div className="w-12 h-12 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center text-tertiary">
                          <span className="material-symbols-outlined text-2xl">workspace_premium</span>
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-on-surface">{evt.title}</h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">Checked-in on: {new Date(reg.checkedInAt).toLocaleDateString()}</p>
                          <span className="font-mono text-[10px] text-primary/70">ID: CERT-{reg.eventId}-{reg.registrationId}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => generateCertificate(reg, evt)}
                        className="glass-button-primary px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">download</span>
                        Download Certificate (PDF)
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Notifications */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2 border-b border-primary/10 pb-4">
              <span className="material-symbols-outlined text-primary">notifications</span>
              Alerts & Updates
            </h3>

            {notifications.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl">
                <span className="material-symbols-outlined text-on-surface-variant text-4xl mb-2">notifications_off</span>
                <p className="text-on-surface-variant text-sm">No updates yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    onClick={() => handleNotificationClick(notif.id)}
                    className={`glass-panel p-5 rounded-xl flex gap-4 items-start transition-all cursor-pointer ${
                      notif.read ? 'opacity-60 border-primary/5' : 'border-l-4 border-l-primary bg-primary/5 shadow-md'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-xl mt-0.5 ${notif.read ? 'text-on-surface-variant' : 'text-primary'}`}>
                      {notif.title.includes('ANNOUNCEMENT') ? 'campaign' : 'info'}
                    </span>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-on-surface flex items-center gap-2">
                        {notif.title}
                        {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block"></span>}
                      </h4>
                      <p className="text-xs text-on-surface-variant mt-1">{notif.message}</p>
                      <span className="text-[10px] text-on-surface-variant/40 mt-1 block">
                        {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2 border-b border-primary/10 pb-4">
              <span className="material-symbols-outlined text-primary">account_circle</span>
              Participant Account
            </h3>

            <div className="glass-panel p-6 rounded-2xl space-y-6 max-w-xl">
              <div className="grid grid-cols-2 gap-4 text-sm font-body">
                <div className="text-on-surface-variant">Name:</div>
                <div className="font-semibold text-on-surface">{user.displayName || 'Sarah Jenkins'}</div>

                <div className="text-on-surface-variant">Email Address:</div>
                <div className="font-semibold text-on-surface select-all">{user.email}</div>

                <div className="text-on-surface-variant">User Role:</div>
                <div className="font-semibold text-primary capitalize">{user.role}</div>

                <div className="text-on-surface-variant">User Status:</div>
                <div className="font-semibold text-tertiary capitalize">{user.status}</div>

                <div className="text-on-surface-variant">User UID:</div>
                <div className="font-mono text-xs text-on-surface-variant truncate select-all">{user.uid}</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ParticipantDashboard;
