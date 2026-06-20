import { UserProfile, Folder, Contact, DebtTransaction, ActivityLog } from './types';

export const DEFAULT_USER: UserProfile = {
  email: 'alex@example.com',
  name: 'Alex Morgan',
  accountType: 'Premium Account',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'
};

export const INITIAL_FOLDERS: Folder[] = [
  { id: 'family', name: 'Family', count: 5 },
  { id: 'friends', name: 'Friends', count: 12 },
  { id: 'colleagues', name: 'Colleagues', count: 7 }
];

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c1',
    name: 'Sarah Jenkins',
    email: 'sarah.j@example.com',
    folderId: 'colleagues',
    avatarInitial: 'SJ',
    totalOwedToYou: 1450.00, // They owe you ($1200 + $250)
    totalYouOweThem: 0
  },
  {
    id: 'c2',
    name: 'John Doe',
    email: 'john.doe@example.com',
    folderId: 'friends',
    avatarInitial: 'JD',
    totalOwedToYou: 450.00,
    totalYouOweThem: 0
  },
  {
    id: 'c3',
    name: 'Sarah Smith',
    email: 'sarah.s@example.com',
    folderId: 'colleagues',
    avatarInitial: 'SS',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDid3rsMG_wZ52nUofzkLzoWgMyhLoAORaDqZdIs09l6g0BmDV5bd9GEKhRrWfzz9rnqD0eBaEt6fVjS9jivHp4H7Es_s4sbsEWVFj6xXfJxsuS_sLsIjkMg4Nui7eVWG9L-XokYBbxr_dneA4Hbnnp14LbnZi-tR_MRfGq4LiBHE6wVJDG4dD0Nx4KXN8mIisp0z9c1k5rmV-ZnzXmIIDazpzissMsDFLW4KOpVxKyRocpRsE_8BUXogdqpZBlD8YVILqYUqLF26k',
    totalOwedToYou: 0,
    totalYouOweThem: 125.50
  },
  {
    id: 'c4',
    name: 'Mike Wilson',
    email: 'mike.w@example.com',
    folderId: 'family',
    avatarInitial: 'MW',
    totalOwedToYou: 0,
    totalYouOweThem: 0
  },
  {
    id: 'c5',
    name: 'Michael Chen',
    email: 'michael.c@example.com',
    folderId: 'friends',
    avatarInitial: 'MC',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDpiM3vRvLolGcsrx_JbxWsrGxEJTNqbB974sJptqL_UF6OrUkXUuo97xkO75rwqUXAbGMCpwEDLX0TCnxc-XCa4oVfeffqNMw0AB-ljPUZ-HCTo1sAWdLDSi93MFh8FwGUxeTui6SFZlF_YxCFEXRX41r5SU39VD_VYxoBfZYPiF9XP4QP9kqmIf3IS8nYusZN99i_fQWIPiQEUcKTwKiaBwYWZIzGNXT7vvDHgSPMn_6GtOUvyTrY_y3j_rScTkGeNEaS8FwEqgA',
    totalOwedToYou: 0,
    totalYouOweThem: 85.50
  },
  {
    id: 'c6',
    name: 'Laura Lane',
    email: 'laura.l@example.com',
    folderId: 'family',
    avatarInitial: 'LL',
    totalOwedToYou: 150.00,
    totalYouOweThem: 0
  },
  {
    id: 'c7',
    name: 'Mike Ross',
    email: 'mike.ross@specter.com',
    folderId: 'friends',
    avatarInitial: 'MR',
    totalOwedToYou: 850.00,
    totalYouOweThem: 0
  },
  {
    id: 'c8',
    name: 'Home Depot',
    email: 'billing@homedepot.com',
    folderId: 'colleagues',
    avatarInitial: 'HD',
    totalOwedToYou: 0,
    totalYouOweThem: 420.75
  }
];

export const INITIAL_DEBTS: DebtTransaction[] = [
  {
    id: 'd1',
    contactId: 'c1',
    contactName: 'Sarah Jenkins',
    description: 'Business Trip Expense',
    amount: 1200.00,
    dueDate: '2023-10-15',
    dateAdded: '2023-09-15',
    status: 'Pending',
    folderId: 'colleagues'
  },
  {
    id: 'd2',
    contactId: 'c1',
    contactName: 'Sarah Jenkins',
    description: 'Dinner split - Downtown',
    amount: 250.00,
    dueDate: '2023-11-26',
    dateAdded: '2023-10-26',
    status: 'Paid',
    folderId: 'colleagues'
  },
  {
    id: 'd3',
    contactId: 'c5',
    contactName: 'Michael Chen',
    description: 'Dinner Split',
    amount: -85.50,
    dueDate: '2023-10-01',
    dateAdded: '2023-09-01',
    status: 'Overdue',
    folderId: 'friends' // references foldertypes or tags
  },
  {
    id: 'd4',
    contactId: 'c6',
    contactName: 'Laura Lane',
    description: 'Concert Tickets',
    amount: 150.00,
    dueDate: '2023-09-20',
    dateAdded: '2023-08-20',
    status: 'Settled',
    folderId: 'family'
  },
  {
    id: 'd5',
    contactId: 'c7',
    contactName: 'Mike Ross',
    description: 'Rent contribution',
    amount: 850.00,
    dueDate: '2023-10-25',
    dateAdded: '2023-09-25',
    status: 'Pending',
    folderId: 'friends'
  },
  {
    id: 'd6',
    contactId: 'c8',
    contactName: 'Home Depot',
    description: 'Patio materials',
    amount: -420.75,
    dueDate: '2023-10-24',
    dateAdded: '2023-09-24',
    status: 'Overdue',
    folderId: 'colleagues'
  }
];

export const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    id: 'a1',
    type: 'received',
    description: 'Payment received from Sarah Jenkins',
    date: '2023-10-26',
    timeAdded: '10:42 AM',
    amount: 250.00,
    contactName: 'Sarah Jenkins'
  },
  {
    id: 'a2',
    type: 'added',
    description: 'New debt added for Office Supplies',
    date: '2023-10-25',
    timeAdded: '4:15 PM',
    amount: -125.50,
    contactName: 'Office Supplies'
  },
  {
    id: 'a3',
    type: 'settled',
    description: 'Settled account with David Chen',
    date: '2023-10-24',
    timeAdded: '11:00 AM',
    amount: 0.00,
    contactName: 'David Chen'
  },
  {
    id: 'a4',
    type: 'received',
    description: 'Payment received from Tech Solutions Inc.',
    date: '2023-10-22',
    timeAdded: '2:30 PM',
    amount: 1200.00,
    contactName: 'Tech Solutions Inc.'
  }
];

/**
 * Loads storage data for the specified user email. Falls back to default initial values if none exist.
 */
export function getStorageData(email: string) {
  const prefix = `softcrm_${email}`;
  
  const foldersStr = localStorage.getItem(`${prefix}_folders`);
  const contactsStr = localStorage.getItem(`${prefix}_contacts`);
  const debtsStr = localStorage.getItem(`${prefix}_debts`);
  const activitiesStr = localStorage.getItem(`${prefix}_activities`);

  return {
    folders: foldersStr ? JSON.parse(foldersStr) : INITIAL_FOLDERS,
    contacts: contactsStr ? JSON.parse(contactsStr) : INITIAL_CONTACTS,
    debts: debtsStr ? JSON.parse(debtsStr) : INITIAL_DEBTS,
    activities: activitiesStr ? JSON.parse(activitiesStr) : INITIAL_ACTIVITIES,
  };
}

/**
 * Saves state parameters back to local storage for persistent access.
 */
export function saveStorageData(
  email: string,
  data: {
    folders: Folder[];
    contacts: Contact[];
    debts: DebtTransaction[];
    activities: ActivityLog[];
  }
) {
  const prefix = `softcrm_${email}`;
  localStorage.setItem(`${prefix}_folders`, JSON.stringify(data.folders));
  localStorage.setItem(`${prefix}_contacts`, JSON.stringify(data.contacts));
  localStorage.setItem(`${prefix}_debts`, JSON.stringify(data.debts));
  localStorage.setItem(`${prefix}_activities`, JSON.stringify(data.activities));
}
