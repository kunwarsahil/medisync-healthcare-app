import React, { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isToday, isBefore, startOfDay } from 'date-fns';
import StatusBadge from './Badge';
import { getStatusBadgeStyle } from '../lib/formatters';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const PhysicianScheduleCalendar = ({ physician, bookedSlots = [], onSelectSlot, selectedSlot, appointments = [] }) => {
  const [displayedMonth, setDisplayedMonth] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);

  const monthStartDate = startOfMonth(displayedMonth);
  const monthEndDate = endOfMonth(displayedMonth);
  const calendarDays = eachDayOfInterval({ start: monthStartDate, end: monthEndDate });
  const leadingPadCount = monthStartDate.getDay();
  const paddingSlots = Array.from({ length: leadingPadCount }, () => null);

  const appointmentsByDate = useMemo(() => {
    const dateMap = {};
    appointments.forEach(appointmentRecord => {
      if (!appointmentRecord.slot) return;
      const dateKey = appointmentRecord.slot.split('T')[0];
      if (!dateMap[dateKey]) dateMap[dateKey] = { totalCount: 0, scheduledCount: 0, completedCount: 0, cancelledCount: 0 };
      dateMap[dateKey].totalCount++;
      if (appointmentRecord.status === 'SCHEDULED') dateMap[dateKey].scheduledCount++;
      else if (appointmentRecord.status === 'COMPLETED') dateMap[dateKey].completedCount++;
      else if (appointmentRecord.status === 'CANCELLED') dateMap[dateKey].cancelledCount++;
    });
    return dateMap;
  }, [appointments]);

  const availableTimeSlots = useMemo(() => {
    if (!selectedCalendarDate || !physician) return [];
    const dateString = format(selectedCalendarDate, 'yyyy-MM-dd');
    const slotEntries = [];
    for (let hourValue = physician.start_hour; hourValue < physician.end_hour; hourValue++) {
      const isoTimestamp = new Date(`${dateString}T${String(hourValue).padStart(2, '0')}:00:00`).toISOString();
      const isOccupied = bookedSlots.includes(isoTimestamp);
      const matchingAppointment = appointments.find(appt => appt.slot === isoTimestamp);
      slotEntries.push({ hourValue, isoTimestamp, isOccupied, appointmentStatus: matchingAppointment?.status || null });
    }
    return slotEntries;
  }, [selectedCalendarDate, physician, bookedSlots, appointments]);

  const isDateInPast = (dayDate) => isBefore(dayDate, startOfDay(new Date()));

  return (
    <div className="card p-5 animate-fade-up">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-[15px] text-slate-900 dark:text-white">
          {physician?.name ? `${physician.name}'s Availability` : 'Availability Calendar'}
        </h3>
        <div className="flex items-center gap-1">
          <button onClick={() => setDisplayedMonth(prevMonth => subMonths(prevMonth, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 min-w-[120px] text-center">{format(displayedMonth, 'MMMM yyyy')}</span>
          <button onClick={() => setDisplayedMonth(prevMonth => addMonths(prevMonth, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {WEEKDAY_LABELS.map(dayLabel => (<div key={dayLabel} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest py-1">{dayLabel}</div>))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {paddingSlots.map((_, padIndex) => <div key={`pad-${padIndex}`} />)}
        {calendarDays.map(calendarDay => {
          const dateKey = format(calendarDay, 'yyyy-MM-dd');
          const dayAppointments = appointmentsByDate[dateKey];
          const isPastDate = isDateInPast(calendarDay);
          const isTodaysDate = isToday(calendarDay);
          const isSelectedDate = selectedCalendarDate && isSameDay(calendarDay, selectedCalendarDate);
          const hasAppointments = dayAppointments?.totalCount > 0;

          return (
            <button key={dateKey} disabled={isPastDate} onClick={() => setSelectedCalendarDate(calendarDay)}
              className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all
                ${isPastDate ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer'}
                ${isSelectedDate ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700' : ''}
                ${isTodaysDate && !isSelectedDate ? 'ring-2 ring-blue-400 ring-offset-1 dark:ring-offset-slate-800' : ''}
              `}>
              <span className={`font-semibold text-[13px] ${isSelectedDate ? 'text-white' : ''}`}>{format(calendarDay, 'd')}</span>
              {hasAppointments && !isSelectedDate && (
                <div className="flex gap-0.5 mt-0.5">
                  {dayAppointments.scheduledCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                  {dayAppointments.completedCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                  {dayAppointments.cancelledCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
                </div>
              )}
              {hasAppointments && isSelectedDate && (<span className="text-[9px] font-bold text-blue-100">{dayAppointments.totalCount}</span>)}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="w-2 h-2 rounded-full bg-blue-500" /> Scheduled</div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Completed</div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500"><span className="w-2 h-2 rounded-full bg-slate-400" /> Cancelled</div>
      </div>

      {selectedCalendarDate && physician && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/50 animate-fade-up">
          <h4 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">{format(selectedCalendarDate, 'EEEE, MMM d')} — Time Slots</h4>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {availableTimeSlots.map(slotEntry => {
              const isActiveSlot = selectedSlot === slotEntry.isoTimestamp;
              const displayLabel = `${slotEntry.hourValue % 12 || 12}:00 ${slotEntry.hourValue >= 12 ? 'PM' : 'AM'}`;
              if (slotEntry.isOccupied) {
                return (
                  <div key={slotEntry.hourValue} className="py-2.5 rounded-xl text-xs font-semibold text-center bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 line-through cursor-not-allowed">
                    {displayLabel}
                    {slotEntry.appointmentStatus && (<StatusBadge className={`block mt-1 !text-[9px] ${getStatusBadgeStyle(slotEntry.appointmentStatus)}`}>{slotEntry.appointmentStatus}</StatusBadge>)}
                  </div>
                );
              }
              return (
                <button key={slotEntry.hourValue} onClick={() => onSelectSlot?.(slotEntry.isoTimestamp)}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${isActiveSlot
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 scale-105'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600'}`}>
                  {displayLabel}
                </button>
              );
            })}
          </div>
          {availableTimeSlots.length === 0 && (<p className="text-xs text-slate-400 text-center py-4">No available slots on this date</p>)}
        </div>
      )}
    </div>
  );
};

export default PhysicianScheduleCalendar;
