export interface UserProfile {
  email: string;
  name: string;
  accountType: 'Premium Account' | 'Standard Account';
  avatarUrl?: string;
  telegram?: string;
  github?: string;
  phone?: string;
  bio?: string;
}

export type DebtStatus = 'Paid' | 'Pending' | 'Overdue' | 'Settled';

export interface Folder {
  id: string;
  name: string;
  count: number;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  folderId: string;
  avatarInitial: string;
  avatarUrl?: string;
  totalOwedToYou: number; 
  totalYouOweThem: number;
}

export interface DebtTransaction {
  id: string;
  contactId: string;
  contactName: string;
  description: string;
  amount: number;
  dueDate: string;
  dateAdded: string;
  status: DebtStatus;
  folderId: string;
  notes?: string;
}

export interface ActivityLog {
  id: string;
  type: 'received' | 'added' | 'settled';
  description: string;
  date: string;
  timeAdded: string;
  amount: number;
  contactName: string;
}
