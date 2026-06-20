import { Folder, Contact, DebtTransaction, ActivityLog, DebtStatus, UserProfile } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string || 'https://debt-back-prod.onrender.com';


interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

// Global tokens cache in memory
let cachedTokens: AuthTokens | null = null;

// Initialize cached tokens from localStorage
export function initAuth() {
  const saved = localStorage.getItem('softcrm_auth_tokens');
  if (saved) {
    try {
      cachedTokens = JSON.parse(saved);
    } catch (e) {
      cachedTokens = null;
    }
  }
  return cachedTokens;
}

export function getAuthUser(): UserProfile | null {
  const tokens = initAuth();
  if (!tokens) return null;
  
  // Try to load any overridden profile credentials (e.g. edited email/tier/avatar)
  const savedUser = localStorage.getItem('softcrm_session_user');
  if (savedUser) {
    try {
      const parsed = JSON.parse(savedUser);
      return {
        name: tokens.user.name, // always trust the cached tokens name
        email: parsed.email || tokens.user.email,
        accountType: parsed.accountType || 'Premium Account',
        avatarUrl: parsed.avatarUrl || (tokens.user.email === 'alex@example.com' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU' : undefined),
        telegram: parsed.telegram || '',
        github: parsed.github || '',
        phone: parsed.phone || '',
        bio: parsed.bio || ''
      };
    } catch(e) {}
  }

  return {
    name: tokens.user.name,
    email: tokens.user.email,
    accountType: 'Premium Account',
    telegram: '',
    github: '',
    phone: '',
    bio: '',
    avatarUrl: tokens.user.email === 'alex@example.com' 
      ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'
      : undefined
  };
}

export function saveAuth(tokens: AuthTokens) {
  cachedTokens = tokens;
  localStorage.setItem('softcrm_auth_tokens', JSON.stringify(tokens));
  localStorage.setItem('softcrm_session_user', JSON.stringify({
    name: tokens.user.name,
    email: tokens.user.email,
    accountType: 'Premium Account'
  }));
}

export function clearAuth() {
  cachedTokens = null;
  localStorage.removeItem('softcrm_auth_tokens');
  localStorage.removeItem('softcrm_session_user');
}

// Request Helper with automatic retry on 401 using Refresh Token
async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<any> {
  const tokens = initAuth();
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  if (tokens?.accessToken) {
    headers.set('Authorization', `Bearer ${tokens.accessToken}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers
  });

  // Handle auto-refresh if 401 Unauthorized
  if (res.status === 401 && tokens?.refreshToken) {
    console.log('Access token expired. Attempting token rotation...');
    try {
      const refreshRes = await fetch(`${BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken })
      });

      if (refreshRes.status === 200) {
        const newTokens = await refreshRes.json();
        // Update tokens
        const updatedTokens: AuthTokens = {
          ...tokens,
          accessToken: newTokens.accessToken,
          refreshToken: newTokens.refreshToken
        };
        saveAuth(updatedTokens);
        
        // Retry initial request with new access token
        headers.set('Authorization', `Bearer ${newTokens.accessToken}`);
        const retryRes = await fetch(`${BASE_URL}${path}`, {
          ...options,
          headers
        });
        if (!retryRes.ok) {
          throw new Error(`API error after retry: ${retryRes.status} ${retryRes.statusText}`);
        }
        if (retryRes.status === 204) return null;
        return await retryRes.json();
      } else {
        // Refresh token failed or is invalid/expired
        console.warn('Refresh token is invalid. Logging out.');
        clearAuth();
        window.location.reload();
        throw new Error('Session expired. Please log in again.');
      }
    } catch (err) {
      clearAuth();
      window.location.reload();
      throw err;
    }
  }

  if (!res.ok) {
    let errMsg = `Request failed: ${res.status} ${res.statusText}`;
    try {
      const errPayload = await res.json();
      if (errPayload?.error) {
        errMsg = errPayload.error;
      }
    } catch (e) {
      // ignore
    }
    throw new Error(errMsg);
  }

  if (res.status === 204) {
    return null;
  }

  return await res.json();
}

// ================= AUTH ENDPOINTS =================

export async function loginBackend(email: string, password: string): Promise<UserProfile> {
  const res = await fetchWithAuth('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  saveAuth(res);
  return getAuthUser()!;
}

export async function registerBackend(name: string, email: string, password: string): Promise<UserProfile> {
  const res = await fetchWithAuth('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  });
  saveAuth(res);
  return getAuthUser()!;
}

export async function logoutBackend() {
  const tokens = initAuth();
  if (tokens?.refreshToken) {
    try {
      await fetchWithAuth('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: tokens.refreshToken })
      });
    } catch (e) {
      console.error('Logout request failed:', e);
    }
  }
  clearAuth();
}

export async function updateProfileBackend(profile: UserProfile): Promise<UserProfile> {
  // Swagger supports PATCH /api/users/me with { name }
  const updatedUserFromBackend = await fetchWithAuth('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify({ name: profile.name })
  });
  
  const tokens = initAuth();
  if (tokens) {
    const nextTokens: AuthTokens = {
      ...tokens,
      user: {
        ...tokens.user,
        name: updatedUserFromBackend.name
      }
    };
    saveAuth(nextTokens);
  }

  // Update localStorage session values for local profile overrides
  localStorage.setItem('softcrm_session_user', JSON.stringify({
    name: profile.name,
    email: profile.email,
    accountType: profile.accountType,
    avatarUrl: profile.avatarUrl,
    telegram: profile.telegram,
    github: profile.github,
    phone: profile.phone,
    bio: profile.bio
  }));

  return getAuthUser()!;
}

// ================= FOLDER ENDPOINTS =================

export async function getFolders(): Promise<Folder[]> {
  const backendFolders = await fetchWithAuth('/api/folders');
  // Map backend color and uuid to frontend Folder
  return backendFolders.map((f: any) => ({
    id: f.id,
    name: f.name,
    count: 0 // Will be computed at frontend
  }));
}

export async function createFolder(name: string): Promise<Folder> {
  const f = await fetchWithAuth('/api/folders', {
    method: 'POST',
    body: JSON.stringify({ name, color: '#10B981' })
  });
  return {
    id: f.id,
    name: f.name,
    count: 0
  };
}

export async function deleteFolder(id: string): Promise<void> {
  await fetchWithAuth(`/api/folders/${id}`, {
    method: 'DELETE'
  });
}

// ================= CONTACT ENDPOINTS =================

export async function getContacts(): Promise<Contact[]> {
  const backendContacts = await fetchWithAuth('/api/contacts');
  return backendContacts.map((c: any) => {
    const avatar = c.name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '??';
    return {
      id: c.id,
      name: c.name,
      email: c.email || '',
      folderId: c.folder_id || 'family',
      avatarInitial: avatar,
      totalOwedToYou: 0,  // calculated dynamically per state
      totalYouOweThem: 0 // calculated dynamically per state
    };
  });
}

export async function createContact(name: string, email: string, folderId: string): Promise<Contact> {
  const body: any = { name, email };
  // Send folder_id if it's a valid UUID
  if (folderId && folderId !== 'all' && folderId.length > 20) {
    body.folder_id = folderId;
  }
  const c = await fetchWithAuth('/api/contacts', {
    method: 'POST',
    body: JSON.stringify(body)
  });
  const avatar = c.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '??';
  return {
    id: c.id,
    name: c.name,
    email: c.email || '',
    folderId: c.folder_id || 'family',
    avatarInitial: avatar,
    totalOwedToYou: 0,
    totalYouOweThem: 0
  };
}

export async function deleteContact(id: string): Promise<void> {
  await fetchWithAuth(`/api/contacts/${id}`, {
    method: 'DELETE'
  });
}

// ================= DEBT ENDPOINTS =================

function parseStatus(backendStatus: string, dueDateStr: string): DebtStatus {
  if (backendStatus === 'paid') return 'Paid';
  // Check if overdue
  if (dueDateStr) {
    const due = new Date(dueDateStr);
    const today = new Date();
    // Reset hours
    due.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    if (due < today) return 'Overdue';
  }
  return 'Pending';
}

export async function getDebts(contacts: Contact[] = []): Promise<DebtTransaction[]> {
  const backendDebts = await fetchWithAuth('/api/debts');
  return backendDebts.map((d: any) => {
    const amount = d.direction === 'they_owe_me' ? d.amount : -d.amount;
    const contact = contacts.find(c => c.id === d.contact_id);
    const contactName = contact ? contact.name : 'Unknown Contact';
    const folderId = contact ? contact.folderId : 'family';
    // Format created_at to YYYY-MM-DD
    const dateAdded = d.created_at ? d.created_at.split('T')[0] : new Date().toISOString().split('T')[0];
    
    return {
      id: d.id,
      contactId: d.contact_id,
      contactName,
      description: d.description || 'Transaction',
      amount,
      dueDate: d.due_date || '',
      dateAdded,
      status: parseStatus(d.status, d.due_date),
      folderId,
      notes: d.notes || ''
    };
  });
}

export async function createDebt(
  contactId: string,
  amount: number, // positive represents they_owe_me, negative represents i_owe_them
  description: string,
  dueDate: string
): Promise<DebtTransaction> {
  const direction = amount > 0 ? 'they_owe_me' : 'i_owe_them';
  const apiAmount = Math.abs(amount);
  
  const d = await fetchWithAuth('/api/debts', {
    method: 'POST',
    body: JSON.stringify({
      contact_id: contactId,
      direction,
      amount: apiAmount,
      description,
      due_date: dueDate || undefined
    })
  });

  const parsedAmt = d.direction === 'they_owe_me' ? d.amount : -d.amount;
  const dateAdded = d.created_at ? d.created_at.split('T')[0] : new Date().toISOString().split('T')[0];

  return {
    id: d.id,
    contactId: d.contact_id,
    contactName: 'Contact', // Filled dynamically at state level
    description: d.description || 'Transaction',
    amount: parsedAmt,
    dueDate: d.due_date || '',
    dateAdded,
    status: parseStatus(d.status, d.due_date),
    folderId: 'family', // Loaded dynamically at state level
    notes: d.notes || ''
  };
}

export async function changeDebtStatus(id: string, newStatus: DebtStatus): Promise<void> {
  const mappedStatus = newStatus === 'Paid' ? 'paid' : 'pending';
  await fetchWithAuth(`/api/debts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      status: mappedStatus
    })
  });
}

export async function deleteDebt(id: string): Promise<void> {
  await fetchWithAuth(`/api/debts/${id}`, {
    method: 'DELETE'
  });
}

export async function settleUpWithPayment(id: string, amount: number): Promise<void> {
  await fetchWithAuth(`/api/debts/${id}/payments`, {
    method: 'POST',
    body: JSON.stringify({
      amount: Math.abs(amount),
      note: 'Settled account via SoftCRM Payment endpoint'
    })
  });
}
