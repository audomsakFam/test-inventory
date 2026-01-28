import type { ActivityLog } from '../types';
import { mockActivityLogs } from './mockData';
import { STORAGE_KEYS } from './storage';
import { authAPI } from './auth.api';

function parseActivityDates(log: any): ActivityLog {
  return {
    ...log,
    timestamp: new Date(log.timestamp),
  };
}


function initializeActivities() {
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(mockActivityLogs));
  }
}

export const activityAPI = {
  getAll: (): ActivityLog[] => {
    initializeActivities();
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || '[]');
    return logs.map(parseActivityDates).sort((a: any, b: any) => b.timestamp.getTime() - a.timestamp.getTime());
  },

  log: (
    action: ActivityLog['action'],
    itemId: string,
    itemName: string,
    userId: string,
    details: string,
    quantityChange?: number
  ): void => {
    const logs = activityAPI.getAll();
    const user = authAPI.getCurrentUser();

    const newLog: ActivityLog = {
      id: Date.now().toString(),
      action,
      itemId,
      itemName,
      userId,
      userName: user?.fullName || 'Unknown User',
      details,
      timestamp: new Date(),
      quantityChange,
    };

    logs.unshift(newLog);
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(logs));
  },

  getByDateRange: (startDate: Date, endDate: Date): ActivityLog[] => {
    const logs = activityAPI.getAll();
    return logs.filter(log => 
      log.timestamp >= startDate && log.timestamp <= endDate
    );
  },
};
