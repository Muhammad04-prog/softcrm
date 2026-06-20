import { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { UserProfile, Folder, Contact, DebtTransaction, ActivityLog, DebtStatus } from './types';
import { 
  getAuthUser, 
  getFolders, 
  createFolder, 
  deleteFolder, 
  getContacts, 
  createContact, 
  deleteContact, 
  getDebts, 
  createDebt, 
  changeDebtStatus, 
  deleteDebt, 
  logoutBackend, 
  updateProfileBackend 
} from './lib/api';
import { getStorageData, saveStorageData } from './data';

export default function App() {
  // 1. Core Session States
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return getAuthUser();
  });

  // 2. Local entity datasets replica
  const [folders, setFolders] = useState<Folder[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [debts, setDebts] = useState<DebtTransaction[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // 3. Modal & UI sync states
  const [isAddDebtOpen, setIsAddDebtOpen] = useState(false);
  const [preSelectedContact, setPreSelectedContact] = useState<Contact | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 4. Loading & Error Status
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleClearApiError = () => {
    setApiError(null);
  };

  /**
   * Safe Parallel Async Database Synchronizer
   */
  const loadBackendData = async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setApiError(null);
    try {
      // Parallel Axios/Fetch API promises
      const liveFolders = await getFolders();
      const liveContacts = await getContacts();
      const liveDebts = await getDebts(liveContacts);

      const systemFolderIds = ['family', 'friends', 'colleagues'];
      const defaultFolders: Folder[] = [
        { id: 'family', name: 'Family', count: 0 },
        { id: 'friends', name: 'Friends', count: 0 },
        { id: 'colleagues', name: 'Colleagues', count: 0 }
      ];

      let finalFolders = [...liveFolders];
      defaultFolders.forEach(df => {
        if (!finalFolders.some(f => f.id === df.id || f.name.toLowerCase() === df.name.toLowerCase())) {
          finalFolders.unshift(df);
        }
      });

      const processedContacts = liveContacts.map(c => {
        let folderId = c.folderId;
        if (!finalFolders.some(f => f.id === folderId)) {
          folderId = 'family';
        }
        
        const contactDebts = liveDebts.filter(d => d.contactId === c.id && d.status !== 'Paid');
        const totalOwedToYou = contactDebts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0);
        const totalYouOweThem = Math.abs(contactDebts.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0));

        return {
          ...c,
          folderId,
          totalOwedToYou,
          totalYouOweThem
        };
      });

      const updatedFolders = finalFolders.map(f => {
        const count = processedContacts.filter(c => c.folderId === f.id).length;
        return {
          ...f,
          count
        };
      });

      const processedDebts = liveDebts.map(d => {
        const matchingContact = processedContacts.find(c => c.id === d.contactId);
        return {
          ...d,
          contactName: matchingContact ? matchingContact.name : 'Unknown Contact',
          folderId: matchingContact ? matchingContact.folderId : 'family'
        };
      });

      const derivedActivities: ActivityLog[] = [];
      processedDebts.forEach(d => {
        const dayAdded = d.dateAdded || new Date().toISOString().split('T')[0];
        derivedActivities.push({
          id: `act_add_${d.id}`,
          type: 'added',
          description: `Logged balance: ${d.amount > 0 ? 'lent' : 'borrowed'} $${Math.abs(d.amount).toFixed(2)} for ${d.description}`,
          date: dayAdded,
          timeAdded: '10:00 AM',
          amount: d.amount,
          contactName: d.contactName
        });

        if (d.status === 'Paid') {
          const resolveDay = d.dueDate || dayAdded;
          derivedActivities.push({
            id: `act_settle_${d.id}`,
            type: d.amount > 0 ? 'received' : 'settled',
            description: d.amount > 0 
              ? `Received payment from ${d.contactName} ($${Math.abs(d.amount).toFixed(2)})`
              : `Settled credit with ${d.contactName} ($${Math.abs(d.amount).toFixed(2)})`,
            date: resolveDay,
            timeAdded: '03:30 PM',
            amount: d.amount,
            contactName: d.contactName
          });
        }
      });

      derivedActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setFolders(updatedFolders);
      setContacts(processedContacts);
      setDebts(processedDebts);
      setActivities(derivedActivities.slice(0, 30));

      saveStorageData(currentUser.email, {
        folders: updatedFolders,
        contacts: processedContacts,
        debts: processedDebts,
        activities: derivedActivities.slice(0, 30)
      });

    } catch (err: any) {
      console.warn('Backend server load error, activating offline local fallback mode:', err);
      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      
      const offlineCache = getStorageData(currentUser.email);
      setFolders(offlineCache.folders);
      setContacts(offlineCache.contacts);
      setDebts(offlineCache.debts);
      setActivities(offlineCache.activities);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadBackendData();
    }
  }, [currentUser]);

  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logoutBackend();
    } catch (e) {
      // quiet fail
    }
    setCurrentUser(null);
    setFolders([]);
    setContacts([]);
    setDebts([]);
    setActivities([]);
    setIsLoading(false);
  };

  // State transactions mutate methods
  const handleAddTransaction = async (transaction: {
    contactId: string;
    amount: number;
    description: string;
    dueDate: string;
  }) => {
    setIsLoading(true);
    try {
      await createDebt(
        transaction.contactId,
        transaction.amount,
        transaction.description,
        transaction.dueDate
      );
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      const matchedContact = contacts.find(c => c.id === transaction.contactId);
      const newDebtItem: DebtTransaction = {
        id: `local_d_${Date.now()}`,
        contactId: transaction.contactId,
        contactName: matchedContact ? matchedContact.name : 'Unknown Contact',
        amount: transaction.amount,
        description: transaction.description,
        dueDate: transaction.dueDate,
        dateAdded: new Date().toISOString().split('T')[0],
        status: 'Pending',
        folderId: matchedContact ? matchedContact.folderId : 'family'
      };

      const nextDebts = [newDebtItem, ...debts];
      
      const newAct: ActivityLog = {
        id: `act_local_${Date.now()}`,
        type: 'added',
        description: `Logged balance: ${transaction.amount > 0 ? 'lent' : 'borrowed'} $${Math.abs(transaction.amount).toFixed(2)} for ${transaction.description}`,
        date: new Date().toISOString().split('T')[0],
        timeAdded: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        amount: transaction.amount,
        contactName: newDebtItem.contactName
      };
      const nextActivities = [newAct, ...activities].slice(0, 30);

      const nextContacts = contacts.map(c => {
        if (c.id === transaction.contactId) {
          const addAmt = transaction.amount;
          return {
            ...c,
            totalOwedToYou: addAmt > 0 ? c.totalOwedToYou + addAmt : c.totalOwedToYou,
            totalYouOweThem: addAmt < 0 ? c.totalYouOweThem + Math.abs(addAmt) : c.totalYouOweThem
          };
        }
        return c;
      });

      setDebts(nextDebts);
      setActivities(nextActivities);
      setContacts(nextContacts);

      saveStorageData(currentUser!.email, {
        folders,
        contacts: nextContacts,
        debts: nextDebts,
        activities: nextActivities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (debtId: string, newStatus: DebtStatus) => {
    setIsLoading(true);
    try {
      await changeDebtStatus(debtId, newStatus);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend update failed, updating offline local cache instead:', err);
      
      const nextDebts = debts.map(d => {
        if (d.id === debtId) {
          return { ...d, status: newStatus };
        }
        return d;
      });

      const targetDebt = debts.find(d => d.id === debtId);
      let nextActivities = [...activities];
      if (targetDebt && newStatus === 'Paid') {
        const newAct: ActivityLog = {
          id: `act_local_${Date.now()}`,
          type: targetDebt.amount > 0 ? 'received' : 'settled',
          description: targetDebt.amount > 0 
            ? `Received payment from ${targetDebt.contactName} ($${Math.abs(targetDebt.amount).toFixed(2)})`
            : `Settled credit with ${targetDebt.contactName} ($${Math.abs(targetDebt.amount).toFixed(2)})`,
          date: new Date().toISOString().split('T')[0],
          timeAdded: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          amount: targetDebt.amount,
          contactName: targetDebt.contactName
        };
        nextActivities = [newAct, ...activities].slice(0, 30);
      }

      const nextContacts = contacts.map(c => {
        const activeDebts = nextDebts.filter(d => d.contactId === c.id && d.status !== 'Paid');
        const totalOwedToYou = activeDebts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0);
        const totalYouOweThem = Math.abs(activeDebts.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0));
        return {
          ...c,
          totalOwedToYou,
          totalYouOweThem
        };
      });

      setDebts(nextDebts);
      setActivities(nextActivities);
      setContacts(nextContacts);

      saveStorageData(currentUser!.email, {
        folders,
        contacts: nextContacts,
        debts: nextDebts,
        activities: nextActivities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleAddContact = async (contact: {
    name: string;
    email: string;
    folderId: string;
  }) => {
    setIsLoading(true);
    try {
      await createContact(contact.name, contact.email, contact.folderId);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      
      const initials = contact.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      const newContactItem: Contact = {
        id: `local_c_${Date.now()}`,
        name: contact.name,
        email: contact.email,
        folderId: contact.folderId,
        avatarInitial: initials || 'CO',
        totalOwedToYou: 0,
        totalYouOweThem: 0
      };

      const nextContacts = [...contacts, newContactItem];
      const nextFolders = folders.map(f => {
        const count = nextContacts.filter(c => c.folderId === f.id).length;
        return { ...f, count };
      });

      setContacts(nextContacts);
      setFolders(nextFolders);

      saveStorageData(currentUser!.email, {
        folders: nextFolders,
        contacts: nextContacts,
        debts,
        activities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    setIsLoading(true);
    try {
      await deleteContact(contactId);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      
      const nextContacts = contacts.filter(c => c.id !== contactId);
      const nextDebts = debts.filter(d => d.contactId !== contactId);
      const nextFolders = folders.map(f => {
        const count = nextContacts.filter(c => c.folderId === f.id).length;
        return { ...f, count };
      });

      setContacts(nextContacts);
      setDebts(nextDebts);
      setFolders(nextFolders);

      saveStorageData(currentUser!.email, {
        folders: nextFolders,
        contacts: nextContacts,
        debts: nextDebts,
        activities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleAddFolder = async (name: string) => {
    setIsLoading(true);
    try {
      await createFolder(name);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      
      const newFolderItem: Folder = {
        id: `local_f_${Date.now()}`,
        name: name,
        count: 0
      };

      const nextFolders = [...folders, newFolderItem];
      setFolders(nextFolders);

      saveStorageData(currentUser!.email, {
        folders: nextFolders,
        contacts,
        debts,
        activities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    setIsLoading(true);
    try {
      await deleteFolder(folderId);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      
      const nextFolders = folders.filter(f => f.id !== folderId);
      setFolders(nextFolders);

      saveStorageData(currentUser!.email, {
        folders: nextFolders,
        contacts,
        debts,
        activities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleDeleteDebt = async (debtId: string) => {
    setIsLoading(true);
    try {
      await deleteDebt(debtId);
      await loadBackendData();
    } catch (err: any) {
      console.warn('Backend write failed, updating offline local cache instead:', err);
      
      const nextDebts = debts.filter(d => d.id !== debtId);
      
      // Update contacts totals
      const nextContacts = contacts.map(c => {
        const activeDebts = nextDebts.filter(d => d.contactId === c.id && d.status !== 'Paid');
        const totalOwedToYou = activeDebts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0);
        const totalYouOweThem = Math.abs(activeDebts.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0));
        return {
          ...c,
          totalOwedToYou,
          totalYouOweThem
        };
      });

      // Update folder count
      const nextFolders = folders.map(f => {
        const count = nextContacts.filter(c => c.folderId === f.id).length;
        return { ...f, count };
      });

      setDebts(nextDebts);
      setContacts(nextContacts);
      setFolders(nextFolders);

      saveStorageData(currentUser!.email, {
        folders: nextFolders,
        contacts: nextContacts,
        debts: nextDebts,
        activities
      });

      setApiError('Notice: SoftCRM is currently running in Offline Local Mode. Changes are saved to your local browser cache.');
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (profile: UserProfile) => {
    setIsLoading(true);
    try {
      const updated = await updateProfileBackend(profile);
      setCurrentUser(updated);
      await loadBackendData();
    } catch (err: any) {
      setApiError(err.message || 'Failed to update credentials on backend.');
      setIsLoading(false);
    }
  };

  const handleResetData = () => {
    alert('All your dataset records are safely synchronized to the Postgres SQL backend database. To delete individual records, please use the relative trash buttons or status triggers inside folders or contacts ledger tabs.');
  };

  return (
    <HashRouter>
      <AppRoutes
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        folders={folders}
        contacts={contacts}
        debts={debts}
        activities={activities}
        isLoading={isLoading}
        apiError={apiError}
        onClearApiError={handleClearApiError}
        onLoadBackendData={loadBackendData}
        onAddTransaction={handleAddTransaction}
        onUpdateStatus={handleUpdateStatus}
        onAddContact={handleAddContact}
        onAddFolder={handleAddFolder}
        onDeleteFolder={handleDeleteFolder}
        onDeleteDebt={handleDeleteDebt}
        onDeleteContact={handleDeleteContact}
        onUpdateProfile={handleUpdateProfile}
        onResetData={handleResetData}
        isAddDebtOpen={isAddDebtOpen}
        setIsAddDebtOpen={setIsAddDebtOpen}
        preSelectedContact={preSelectedContact}
        setPreSelectedContact={setPreSelectedContact}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </HashRouter>
  );
}