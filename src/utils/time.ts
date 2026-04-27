import { format, formatDistanceToNow, parseISO, addMinutes, subMinutes } from 'date-fns';
import { formatInTimeZone, toZonedTime, fromZonedTime } from 'date-fns-tz';

// IST timezone for Kochi operations
const IST_TZ = 'Asia/Kolkata';

/**
 * Get current time in IST
 */
export const getCurrentIST = (): Date => {
  return toZonedTime(new Date(), IST_TZ);
};

/**
 * Format any date to IST string
 */
export const formatIST = (date: Date | string, formatStr: string = 'yyyy-MM-dd HH:mm:ss'): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatInTimeZone(d, IST_TZ, formatStr);
};

/**
 * Display time for UI components
 */
export const getDisplayTime = (date?: Date): string => {
  const d = date || getCurrentIST();
  return formatIST(d, 'MMM dd, yyyy HH:mm:ss');
};

/**
 * Short time format 
 */
export const getShortTime = (date?: Date): string => {
  const d = date || getCurrentIST();
  return formatIST(d, 'HH:mm:ss');
};

/**
 * Relative time ("2 minutes ago")
 */
export const getRelativeTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const istDate = toZonedTime(d, IST_TZ);
  return formatDistanceToNow(istDate, { addSuffix: true });
};

/**
 * Check if we're in the nightly decision window (21:00-23:00 IST)
 */
export const isDecisionWindow = (): boolean => {
  const now = getCurrentIST();
  const hr = now.getHours();
  return hr >= 21 && hr < 23;
};

/**
 * When is the next decision window?
 */
export const getNextDecisionWindow = (): Date => {
  const now = getCurrentIST();
  const hr = now.getHours();
  
  if (hr < 21) {
    // Today at 21:00
    const today = new Date(now);
    today.setHours(21, 0, 0, 0);
    return today;
  } else {
    // Tomorrow at 21:00
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(21, 0, 0, 0);
    return tomorrow;
  }
};

/**
 * Generate operation timestamp (for mock data)
 */
export const generateOperationTimestamp = (minutesBack: number = 0): string => {
  const now = getCurrentIST();
  const timestamp = subMinutes(now, minutesBack);
  return formatIST(timestamp);
};

/**
 * Decision window status info
 */
export const getDecisionWindowStatus = (): { isActive: boolean; message: string; nextWindow?: string } => {
  const active = isDecisionWindow();
  
  if (active) {
    return {
      isActive: true,
      message: 'Decision Window Active (21:00-23:00 IST)'
    };
  }
  
  const next = getNextDecisionWindow();
  return {
    isActive: false,
    message: 'Outside Decision Window',
    nextWindow: formatIST(next, 'MMM dd, HH:mm')
  };
};

/**
 * Create mock timestamps for testing
 */
export const createMockTimestamps = () => {
  const base = getCurrentIST();
  
  return {
    // Recent activity
    recent1: generateOperationTimestamp(15), 
    recent2: generateOperationTimestamp(30),
    recent3: generateOperationTimestamp(45),
    
    // Decision window timestamps
    decisionTime1: generateOperationTimestamp(180), // 3h ago
    decisionTime2: generateOperationTimestamp(165), // 2h 45m ago
    
    // Maintenance events  
    maintenanceStart: generateOperationTimestamp(360), // 6h ago
    lastCleaning: generateOperationTimestamp(420), // 7h ago
    
    // System sync
    lastSync: generateOperationTimestamp(2), // 2min ago
  };
};