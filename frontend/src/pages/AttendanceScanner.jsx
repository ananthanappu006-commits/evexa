import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRegistrations, markAttendance } from '../firebase';
import { useAuth } from '../context/AuthContext';

const AttendanceScanner = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticketInput, setTicketInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Simulation helpers
  const [approvedRegistrations, setApprovedRegistrations] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    const fetchApproved = async () => {
      try {
        const regs = await getRegistrations();
        // Only show approved registrations that are not checked in yet
        setApprovedRegistrations(regs.filter(r => r.status === 'approved'));
      } catch (err) {
        console.error(err);
      }
    };
    fetchApproved();
  }, [user, navigate]);

  const handleCheckIn = async (ticketId) => {
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const reg = await markAttendance(ticketId);
      setSuccessMsg(`SUCCESS: Checked in ${reg.userName} (${reg.registrationId}) for event!`);
      setTicketInput('');
      
      // Refresh list
      const regs = await getRegistrations();
      setApprovedRegistrations(regs.filter(r => r.status === 'approved'));
    } catch (err) {
      setErrorMsg(err.message || 'Check-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!ticketInput) return;
    handleCheckIn(ticketInput.trim());
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-6 py-12">
      <div className="glass-panel-elevated rounded-2xl p-8 sm:p-12 relative overflow-hidden">
        
        <button 
          onClick={() => navigate('/admin-dashboard')} 
          className="flex items-center gap-2 text-sm text-primary mb-6 hover:underline cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          Back to Admin Dashboard
        </button>

        <h2 className="text-3xl font-headline font-bold text-on-surface mb-2">Gate Check-In & Scanner</h2>
        <p className="text-on-surface-variant text-sm mb-8">Mark attendance by scanning ticket QR codes or entering the Ticket ID.</p>

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-primary/20 border border-primary/30 text-primary text-sm font-semibold">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-error/20 border border-error/30 text-error text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-primary/10">
          
          {/* Manual Entry */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface">Manual Ticket Check-In</h3>
            
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-on-surface-variant font-semibold">Enter Ticket ID</label>
                <input 
                  type="text" 
                  value={ticketInput}
                  onChange={(e) => setTicketInput(e.target.value)}
                  placeholder="e.g. AIW26-0001"
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-0 focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !ticketInput}
                className="w-full glass-button-primary rounded-xl py-3.5 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer flex justify-center items-center gap-2"
              >
                {loading ? 'Processing...' : 'Mark Present'}
                <span className="material-symbols-outlined text-sm">how_to_reg</span>
              </button>
            </form>

            {/* List of Approved Attendees for Easy Checking */}
            <div className="space-y-3 pt-4">
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Approved Attendees</h4>
              
              <div className="max-h-[220px] overflow-y-auto space-y-2 border border-primary/5 p-2 rounded-xl bg-background/30">
                {approvedRegistrations.length === 0 ? (
                  <p className="text-xs text-on-surface-variant/70 p-4 text-center">No approved attendees found.</p>
                ) : (
                  approvedRegistrations.map(reg => (
                    <div key={reg.registrationId} className="flex justify-between items-center bg-surface-container/40 p-3 rounded-lg text-xs">
                      <div>
                        <strong className="text-on-surface">{reg.userName}</strong>
                        <span className="block text-[10px] text-on-surface-variant">{reg.registrationId}</span>
                      </div>
                      
                      {reg.attendance ? (
                        <span className="text-primary font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">done</span> Present
                        </span>
                      ) : (
                        <button
                          onClick={() => handleCheckIn(reg.registrationId)}
                          className="bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary px-3 py-1 rounded cursor-pointer"
                        >
                          Check-In
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* QR Simulator View */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px]">
            <span className="material-symbols-outlined text-primary text-6xl opacity-70 animate-pulse">
              qr_code_scanner
            </span>
            <h3 className="text-md font-bold text-on-surface">QR Scanner Active</h3>
            <p className="text-xs text-on-surface-variant max-w-[240px]">
              Ready to scan attendees at the entrance. In production, this hooks into the device camera.
            </p>

            <div className="border border-primary/10 rounded-xl p-4 bg-background/50 text-xs w-full text-left space-y-3">
              <h4 className="font-bold text-primary">Check-In Instructions:</h4>
              <ul className="list-disc pl-4 space-y-1 text-on-surface-variant">
                <li>Scan the QR code shown on the attendee's dashboard/ticket.</li>
                <li>Make sure the ticket status is <strong>Approved</strong>.</li>
                <li>Once checked in, the participant will immediately unlock their <strong>PDF Certificate</strong>.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceScanner;
