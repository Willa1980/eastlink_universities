export interface Notification {
  id: string;
  icon: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  kind: 'application' | 'scholarship' | 'visa' | 'event' | 'message' | 'system';
}

export const notifications: Notification[] = [
  {
    id: 'n1',
    icon: 'how_to_reg',
    title: 'Application under review',
    detail: 'Makerere University is reviewing your BSc. Mechanical Engineering application.',
    timestamp: '2h ago',
    read: false,
    kind: 'application',
  },
  {
    id: 'n2',
    icon: 'schedule',
    title: 'Interview scheduled',
    detail: 'University of Nairobi invited you to an interview for BSc. Civil Engineering.',
    timestamp: '5h ago',
    read: false,
    kind: 'application',
  },
  {
    id: 'n3',
    icon: 'notifications_active',
    title: 'New deadline approaching',
    detail: 'Mastercard Foundation Scholars Program closes in 14 days.',
    timestamp: 'Yesterday',
    read: false,
    kind: 'scholarship',
  },
  {
    id: 'n4',
    icon: 'flight',
    title: 'Visa processing update',
    detail: 'Your student visa application for Kenya has moved to processing.',
    timestamp: 'Yesterday',
    read: true,
    kind: 'visa',
  },
  {
    id: 'n5',
    icon: 'event',
    title: 'Upcoming open day',
    detail: 'Strathmore University Open Day is on Aug 15, 2026.',
    timestamp: '2 days ago',
    read: true,
    kind: 'event',
  },
  {
    id: 'n6',
    icon: 'forum',
    title: 'New message',
    detail: 'Strathmore Finance Office sent you a scholarship form.',
    timestamp: '3 days ago',
    read: true,
    kind: 'message',
  },
  {
    id: 'n7',
    icon: 'campaign',
    title: 'Welcome to East African Universities',
    detail: 'Set up your profile and documents to start applying to universities.',
    timestamp: '1 week ago',
    read: true,
    kind: 'system',
  },
];
