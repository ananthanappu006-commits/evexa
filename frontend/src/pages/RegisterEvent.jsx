import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEvent, registerForEvent } from '../firebase';
import { useAuth } from '../context/AuthContext';

const RegisterEvent = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchEvent = async () => {
      try {
        const data = await getEvent(eventId);
        if (!data) {
          navigate('/explore');
          return;
        }
        setEvent(data);
        // Initialize form fields
        const initialForm = {};
        data.fields?.forEach(f => {
          initialForm[f.label] = f.type === 'checkbox' ? false : '';
        });
        setFormData(initialForm);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, user, navigate]);

  const handleChange = (label, type, val) => {
    setFormData(prev => ({
      ...prev,
      [label]: type === 'checkbox' ? !prev[label] : val
    }));
  };

  const handleFileUpload = (label, e) => {
    const file = e.target.files[0];
    if (file) {
      // In a real application, we would upload this file to storage.
      // For this dynamic form, we can convert to base64 or object URL for local simulation
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          [label]: reader.result // Save base64 string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const errs = {};
    event.fields?.forEach(f => {
      if (f.required && !formData[f.label]) {
        errs[f.label] = `${f.label} is required`;
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const regId = await registerForEvent(
        event.id,
        user.uid,
        user.email,
        user.displayName,
        formData
      );

      if (event.amount === 0) {
        // Free Event -> Registration direct to Dashboard
        alert("Registration successful!");
        navigate('/dashboard');
      } else {
        // Paid Event -> Redirect to Payment screen
        navigate(`/payment/${regId}`);
      }
    } catch (err) {
      console.error(err);
      alert("Registration failed: " + err.message);
    } finally {
      setSubmitting(false);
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
    <div className="max-w-3xl mx-auto w-full px-6 py-12">
      <div className="glass-panel-elevated rounded-2xl p-8 sm:p-12 relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>

        <button 
          onClick={() => navigate('/explore')} 
          className="flex items-center gap-2 text-sm text-primary mb-6 hover:underline cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          Back to Explorer
        </button>

        <h2 className="text-3xl font-headline font-bold text-on-surface mb-2">{event.title}</h2>
        <p className="text-on-surface-variant text-sm mb-8">{event.description}</p>

        <div className="border-t border-primary/10 pt-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {event.fields?.map((f, idx) => (
              <div key={idx} className="space-y-2">
                <label className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                  {f.label}
                  {f.required && <span className="text-error font-bold">*</span>}
                </label>

                {f.type === 'text' && (
                  <input
                    type="text"
                    required={f.required}
                    value={formData[f.label] || ''}
                    onChange={(e) => handleChange(f.label, 'text', e.target.value)}
                    placeholder={`Enter ${f.label.toLowerCase()}`}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-0 focus:outline-none"
                  />
                )}

                {f.type === 'dropdown' && (
                  <select
                    required={f.required}
                    value={formData[f.label] || ''}
                    onChange={(e) => handleChange(f.label, 'dropdown', e.target.value)}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm focus:ring-0 focus:outline-none appearance-none"
                  >
                    <option value="" className="bg-surface text-on-surface-variant">Select option</option>
                    {f.options?.map((opt, oIdx) => (
                      <option key={oIdx} value={opt} className="bg-surface text-on-surface">{opt}</option>
                    ))}
                  </select>
                )}

                {f.type === 'checkbox' && (
                  <div className="flex items-center gap-3 py-1">
                    <input
                      type="checkbox"
                      id={`chk-${idx}`}
                      checked={!!formData[f.label]}
                      onChange={() => handleChange(f.label, 'checkbox')}
                      className="w-5 h-5 rounded border-primary/20 bg-surface-container text-primary focus:ring-0 focus:outline-none cursor-pointer"
                    />
                    <label htmlFor={`chk-${idx}`} className="text-sm text-on-surface-variant cursor-pointer">
                      Yes, I agree / confirm
                    </label>
                  </div>
                )}

                {f.type === 'file' && (
                  <div className="flex flex-col gap-2">
                    <input
                      type="file"
                      required={f.required}
                      onChange={(e) => handleFileUpload(f.label, e)}
                      className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 file:cursor-pointer"
                    />
                    {formData[f.label] && (
                      <span className="text-[10px] text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">check_circle</span> File attached
                      </span>
                    )}
                  </div>
                )}

                {errors[f.label] && (
                  <p className="text-xs text-error mt-1">{errors[f.label]}</p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full glass-button-primary rounded-xl py-4 font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer mt-6 flex justify-center items-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-primary"></div>
                  Processing...
                </>
              ) : (
                <>
                  {event.amount === 0 ? 'Confirm Registration' : `Proceed to Payment (₹${event.amount})`}
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterEvent;
