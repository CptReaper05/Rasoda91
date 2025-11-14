// Order age and timing utilities

export interface OrderAge {
  minutes: number;
  displayText: string;
  isOverdue: boolean;
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
}

export function calculateOrderAge(createdAt: string | Date): OrderAge {
  const now = new Date();
  const orderTime = new Date(createdAt);
  const diffMs = now.getTime() - orderTime.getTime();
  const minutes = Math.floor(diffMs / 60000);

  let displayText: string;
  if (minutes < 1) {
    displayText = 'Just now';
  } else if (minutes < 60) {
    displayText = `${minutes}m ago`;
  } else {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    displayText = mins > 0 ? `${hours}h ${mins}m ago` : `${hours}h ago`;
  }

  // Determine urgency based on order age
  let urgencyLevel: OrderAge['urgencyLevel'] = 'low';
  let isOverdue = false;

  if (minutes >= 45) {
    urgencyLevel = 'critical';
    isOverdue = true;
  } else if (minutes >= 30) {
    urgencyLevel = 'high';
    isOverdue = true;
  } else if (minutes >= 20) {
    urgencyLevel = 'medium';
  } else {
    urgencyLevel = 'low';
  }

  return {
    minutes,
    displayText,
    isOverdue,
    urgencyLevel,
  };
}

export function getUrgencyColor(urgencyLevel: OrderAge['urgencyLevel']): string {
  switch (urgencyLevel) {
    case 'critical':
      return 'bg-red-600 text-white animate-pulse';
    case 'high':
      return 'bg-orange-500 text-white';
    case 'medium':
      return 'bg-yellow-500 text-white';
    case 'low':
    default:
      return 'bg-green-500 text-white';
  }
}

export function getEstimatedPrepTime(itemCount: number, status: string): number {
  // Base time in minutes
  const baseTime = 15;
  const perItemTime = 3;
  
  let estimatedTime = baseTime + (itemCount * perItemTime);
  
  // Adjust based on status
  switch (status) {
    case 'PENDING':
      return estimatedTime;
    case 'PREPARING':
      return Math.max(10, estimatedTime - 10); // Remaining time
    case 'READY':
      return 0;
    case 'COMPLETED':
      return 0;
    default:
      return estimatedTime;
  }
}

export function shouldPlayAlert(orderAge: OrderAge, status: string): boolean {
  // Play alert for overdue orders that are still in progress
  return orderAge.isOverdue && ['PENDING', 'PREPARING'].includes(status);
}

// Format time for display
export function formatTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

// Get status badge color
export function getStatusBadgeColor(status: string): string {
  switch (status) {
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'PREPARING':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'READY':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'COMPLETED':
      return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}
