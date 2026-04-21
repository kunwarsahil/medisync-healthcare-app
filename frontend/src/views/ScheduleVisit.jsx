import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import usePhysicianRegistry from '../hooks/usePhysicians';
import useVisitManager from '../hooks/useVisits';
import physicianApiService from '../gateway/physicianGateway';
import PhysicianScheduleCalendar from '../ui/AvailabilityCalendar';
import { formatWorkingHours } from '../lib/formatters';

const BookingWizardView = () => {
  const { physicianList, isLoading } = usePhysicianRegistry(true);
  const { createVisitBooking } = useVisitManager();
  const navigateTo = useNavigate();

  const [wizardStepIndex, setWizardStepIndex] = useState(1);
  const [selectedPhysician, setSelectedPhysician] = useState(null);
  const [occupiedTimeSlots, setOccupiedTimeSlots] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [physicianSearchQuery, setPhysicianSearchQuery] = useState('');

  useEffect(() => {
    if (selectedPhysician) {
      physicianApiService.fetchBookedSlots(selectedPhysician.id).then(response => {
        setOccupiedTimeSlots(response.data.map(slotString => new Date(slotString).toISOString()));
      }).catch(() => {});
    }
  }, [selectedPhysician]);

  const filteredPhysicianList = physicianList.filter(physician =>
    physician.name.toLowerCase().includes(physicianSearchQuery.toLowerCase()) || physician.specialization.toLowerCase().includes(physicianSearchQuery.toLowerCase())
  );

  const handleBookingConfirm = async () => {
    if (!selectedPhysician || !selectedTimeSlot) return;
    setIsSubmitting(true);
    try {
      await createVisitBooking({ doctor_id: selectedPhysician.id, slot: selectedTimeSlot });
      toast.success('Visit booked successfully!');
      navigateTo('/hub');
    } catch (bookingError) { toast.error(bookingError.response?.data?.detail || 'Booking failed'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="page-inner animate-fade-up">
      <div className="page-header"><h1 className="page-title">Book a Visit</h1><p className="page-subtitle">Choose a physician, pick a date, and confirm</p></div>

      {/* Progress Steps */}
      <div className="flex items-center gap-3 mb-10">
        {['Physician', 'Calendar & Slot', 'Confirm'].map((stepLabel, stepIndex) => (
          <React.Fragment key={stepIndex}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                wizardStepIndex > stepIndex + 1 ? 'bg-emerald-500 text-white' : wizardStepIndex === stepIndex + 1 ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}>
                {wizardStepIndex > stepIndex + 1 ? '✓' : stepIndex + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${wizardStepIndex === stepIndex + 1 ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{stepLabel}</span>
            </div>
            {stepIndex < 2 && <div className={`flex-1 h-0.5 rounded-full ${wizardStepIndex > stepIndex + 1 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Physician Selection */}
      {wizardStepIndex === 1 && (
        <div>
          <div className="relative mb-5">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth={1.8}/><path strokeLinecap="round" d="M21 21l-4.35-4.35" strokeWidth={1.8}/></svg>
            <input type="text" value={physicianSearchQuery} onChange={e => setPhysicianSearchQuery(e.target.value)} placeholder="Search physicians..." className="input-field !pl-10 text-[13px]" />
          </div>
          <div className="grid gap-3 md:grid-cols-2 stagger-list">
            {filteredPhysicianList.map(physician => (
              <button key={physician.id} onClick={() => { setSelectedPhysician(physician); setWizardStepIndex(2); setSelectedTimeSlot(null); }}
                className="text-left card-hover p-4 animate-fade-up cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 flex-shrink-0">{physician.name.charAt(0)}</div>
                  <div className="min-w-0"><h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{physician.name}</h3><p className="text-xs text-slate-500">{physician.specialization} · {formatWorkingHours(physician.start_hour, physician.end_hour)}</p></div>
                </div>
              </button>
            ))}
          </div>
          {filteredPhysicianList.length === 0 && <p className="text-slate-400 text-center py-10 text-sm">No physicians found</p>}
        </div>
      )}

      {/* Step 2: Calendar Selection */}
      {wizardStepIndex === 2 && selectedPhysician && (
        <div>
          <button onClick={() => { setWizardStepIndex(1); setSelectedTimeSlot(null); }} className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-5 inline-flex items-center gap-1 font-medium">← Change physician</button>
          <div className="card p-4 mb-6 flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">{selectedPhysician.name.charAt(0)}</div>
            <div><h3 className="font-bold text-sm text-slate-900 dark:text-white">{selectedPhysician.name}</h3><p className="text-xs text-slate-500">{selectedPhysician.specialization} · {formatWorkingHours(selectedPhysician.start_hour, selectedPhysician.end_hour)}</p></div>
          </div>
          <PhysicianScheduleCalendar physician={selectedPhysician} bookedSlots={occupiedTimeSlots} selectedSlot={selectedTimeSlot} onSelectSlot={(isoString) => setSelectedTimeSlot(isoString)} />
          {selectedTimeSlot && <div className="mt-6 flex justify-end"><button onClick={() => setWizardStepIndex(3)} className="btn-primary">Continue to Confirm →</button></div>}
        </div>
      )}

      {/* Step 3: Confirmation */}
      {wizardStepIndex === 3 && selectedPhysician && selectedTimeSlot && (
        <div>
          <button onClick={() => setWizardStepIndex(2)} className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-5 inline-flex items-center gap-1 font-medium">← Back to calendar</button>
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Confirm Booking</h2>
          <div className="card p-6 mb-6 space-y-4 max-w-md">
            {[
              ['Physician', selectedPhysician.name],
              ['Specialty', selectedPhysician.specialization],
              ['Date & Time', new Date(selectedTimeSlot).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })],
            ].map(([fieldLabel, fieldValue]) => (
              <div key={fieldLabel} className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">{fieldLabel}</span>
                <span className={`font-semibold ${fieldLabel === 'Date & Time' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>{fieldValue}</span>
              </div>
            ))}
          </div>
          <button onClick={handleBookingConfirm} disabled={isSubmitting} className="btn-primary text-sm !px-10 !py-3 disabled:opacity-60">{isSubmitting ? 'Booking…' : 'Confirm Booking'}</button>
        </div>
      )}
    </div>
  );
};

export default BookingWizardView;
