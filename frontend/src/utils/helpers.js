import { format, parseISO } from 'date-fns';

export const formatSlot = (slot) => {
  try {
    const date = typeof slot === 'string' ? parseISO(slot) : slot;
    return format(date, 'MMM d, yyyy h:mm a');
  } catch {
    return slot;
  }
};

export const formatDate = (slot) => {
  try {
    const date = typeof slot === 'string' ? parseISO(slot) : slot;
    return format(date, 'MMM d, yyyy');
  } catch {
    return slot;
  }
};

export const formatTime = (slot) => {
  try {
    const date = typeof slot === 'string' ? parseISO(slot) : slot;
    return format(date, 'h:mm a');
  } catch {
    return slot;
  }
};

export const generateSlots = (startHour, endHour, date) => {
  const slots = [];
  const d = date ? new Date(date) : new Date();
  for (let h = startHour; h < endHour; h++) {
    const slot = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 0, 0);
    slots.push(slot.toISOString().replace('Z', ''));
  }
  return slots;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getRoleBadgeColor = (role) => {
  switch (role) {
    case 'ADMIN': return 'bg-red-100 text-red-700';
    case 'DOCTOR': return 'bg-blue-100 text-blue-700';
    case 'USER': return 'bg-green-100 text-green-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};
