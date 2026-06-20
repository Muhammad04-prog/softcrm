import React, { useState } from 'react';
import { 
  FolderIcon, 
  FolderOpenIcon, 
  Plus, 
  Filter, 
  UserPlus, 
  Search,
  MoreVertical,
  X,
  History,
  ArrowRightLeft,
  Trash2
} from 'lucide-react';
import { Contact, Folder, DebtTransaction } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useCurrency } from '../hooks/useCurrency';
import ContactForm from './ContactForm';

interface ContactsViewProps {
  contacts: Contact[];
  folders: Folder[];
  debts: DebtTransaction[];
  onAddContact: (contact: Omit<Contact, 'id' | 'totalOwedToYou' | 'totalYouOweThem'>) => void;
  onAddFolder: (name: string) => void;
  onQuickTransaction: (contact: Contact) => void;
  onDeleteContact?: (id: string) => void;
}

export default function ContactsView({
  contacts,
  folders,
  debts,
  onAddContact,
  onAddFolder,
  onQuickTransaction,
  onDeleteContact
}: ContactsViewProps) {
  const { t, language } = useCustomApp();
  const { formatCurrency } = useCurrency();
  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Folder State
  const [isAddFolderOpen, setIsAddFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Create Contact State
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);

  // Interactive History log overlay
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyContact, setHistoryContact] = useState<Contact | null>(null);

  // Dynamic count aggregation per folder
  const getFolderCount = (folderId: string) => {
    if (folderId === 'all') return contacts.length;
    return contacts.filter(c => c.folderId === folderId).length;
  };

  // Filter contacts by folder & search query
  const filteredContacts = contacts.filter(c => {
    const matchesFolder = activeFolderId === 'all' || c.folderId === activeFolderId;
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  // Handle submit folder
  const handleFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    onAddFolder(newFolderName.trim());
    setNewFolderName('');
    setIsAddFolderOpen(false);
  };



  // Open transaction history detail of a contact
  const handleOpenHistory = (contact: Contact) => {
    setHistoryContact(contact);
    setIsHistoryOpen(true);
  };

  // Fetch full details of contact's logs
  const getContactDebtLogs = (contactId: string) => {
    return debts.filter(d => d.contactId === contactId);
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row p-4 md:p-8 gap-6" id="contacts-view-wrapper">
      
      {/* 1. Left Inner Sidebar (Folders list) */}
      <aside className="w-full md:w-64 shrink-0 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-heading font-semibold uppercase text-text-muted tracking-wider">
            {t('contacts.folders')}
          </h2>
          <button 
            id="btn-add-folder-trigger"
            onClick={() => setIsAddFolderOpen(true)}
            className="text-text-muted hover:text-success-emerald transition-colors p-1 rounded-md hover:bg-bg-raised cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Folders List selection card */}
        <div className="bg-bg-card border border-border-subtle rounded-xl overflow-hidden shadow-md shadow-black/10">
          <ul className="flex flex-col">
            {/* All Contacts entry */}
            <li>
              <button
                onClick={() => setActiveFolderId('all')}
                className={`w-full flex items-center justify-between px-4 py-3 text-xs font-heading font-semibold transition-all border-l-2 text-left cursor-pointer ${
                  activeFolderId === 'all'
                    ? 'bg-bg-raised border-success-emerald text-success-emerald'
                    : 'border-transparent text-text-muted hover:bg-bg-primary/50 hover:text-text-primary'
                }`}
              >
                <div className="flex items-center gap-3">
                  <FolderOpenIcon className="w-4 h-4 shrink-0" />
                  <span>{t('contacts.allPartners')}</span>
                </div>
                <span className="text-[10px] bg-bg-raised px-2 py-0.5 rounded-full border border-border-subtle font-sans font-medium">
                  {contacts.length}
                </span>
              </button>
            </li>

            {/* Subfolders mapping */}
            {folders.map((f) => {
              const isActive = activeFolderId === f.id;
              return (
                <li key={f.id} className="border-t border-border-subtle/30">
                  <button
                    onClick={() => setActiveFolderId(f.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 text-xs font-heading font-semibold transition-all border-l-2 text-left cursor-pointer ${
                      isActive
                        ? 'bg-bg-raised border-success-emerald text-success-emerald'
                        : 'border-transparent text-text-muted hover:bg-bg-primary/50 hover:text-text-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FolderIcon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{f.name}</span>
                    </div>
                    <span className="text-[10px] bg-bg-raised px-2 py-0.5 rounded-full border border-border-subtle font-sans font-medium">
                      {getFolderCount(f.id)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* 2. Main Contacts Grid Area */}
      <section className="flex-1 flex flex-col gap-6 min-w-0">
        
        {/* Header line details */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle/50">
          <div>
            <h1 className="text-xl font-heading font-bold text-text-primary">
              {activeFolderId === 'all' ? t('contacts.allPartners') : folders.find(f=>f.id === activeFolderId)?.name}
            </h1>
            <p className="text-xs font-sans text-text-muted mt-1">
              {t('contacts.subtitle')}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Minimal Search inside core view */}
            <div className="relative w-40 sm:w-48">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted w-3.5 h-3.5" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('contacts.searchPlaceholder')}
                className="w-full bg-bg-card border border-border-subtle focus:border-success-emerald rounded-lg py-1.5 pl-8 pr-3 text-xs text-text-primary outline-none transition-all placeholder:text-text-muted/60"
              />
            </div>
            
            <button 
              id="btn-new-contact-trigger"
              onClick={() => setIsAddContactOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-emerald text-bg-primary text-xs font-heading font-semibold hover:bg-success-emerald-light transition-all cursor-pointer hover:scale-[1.01]"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{t('contacts.addContact')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Contacts Grid list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContacts.length === 0 ? (
            <div className="col-span-full py-16 text-center text-text-muted font-heading bg-bg-card/30 rounded-2xl border border-dashed border-border-subtle/60">
              <UserPlus className="w-12 h-12 text-text-muted/40 mx-auto mb-3 stroke-1" />
              <p className="font-semibold">{t('contacts.emptyContacts')}</p>
              <p className="text-xs">{t('contacts.emptyContactsHint')}</p>
            </div>
          ) : (
            filteredContacts.map((c) => {
              // Calculate live total balance from absolute debts
              const contactDebts = debts.filter(d => d.contactId === c.id && d.status !== 'Paid' && d.status !== 'Settled');
              const totalOwedOption = contactDebts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0);
              const totalYouOweOption = Math.abs(contactDebts.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0));

              const hasOwedToMe = totalOwedOption > 0;
              const hasOwedToThem = totalYouOweOption > 0;

              return (
                <div 
                  key={c.id} 
                  className="bg-bg-card border border-border-subtle rounded-xl p-5 flex flex-col gap-4 relative overflow-hidden group hover:border-[#4B5263] transition-all shadow-md hover:shadow-lg hover:-translate-y-[1px]"
                >
                  {/* Delete Contact Button */}
                  {onDeleteContact && (
                    <button
                      onClick={() => {
                        const confirmationText = language === 'ru' 
                          ? 'Вы уверены, что хотите удалить этот контакт? Все связанные транзакции также будут удалены.' 
                          : language === 'tg'
                          ? 'Шумо мутмаин ҳастед, ки мехоҳед ин тамосро нест кунед? Ҳамаи транзаксияҳои марбута низ нест карда мешаванд.'
                          : 'Are you sure you want to delete this contact? All associated transaction records will also be deleted.';
                        if (window.confirm(confirmationText)) {
                          onDeleteContact(c.id);
                        }
                      }}
                      className="absolute top-4 right-4 text-[#8E8E93] hover:text-[#EF4444] p-1 rounded-lg hover:bg-destructive-red/10 border-none outline-none cursor-pointer transition-colors md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 z-10"
                      title="Delete contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div className="flex items-center gap-4">
                    {c.avatarUrl ? (
                      <img 
                        src={c.avatarUrl} 
                        alt={c.name} 
                        className="w-12 h-12 rounded-full object-cover border border-border-subtle/50 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-bg-raised border border-border-subtle flex items-center justify-center text-sm font-heading font-bold text-text-muted shrink-0 uppercase">
                        {c.avatarInitial}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-heading font-semibold text-[#FAFAFA] truncate">
                        {c.name}
                      </h3>
                      <span className="text-[10px] font-sans text-text-muted block truncate">
                        {c.email} • <span className="capitalize">{c.folderId}</span>
                      </span>
                    </div>
                  </div>

                  {/* Stylized status container based on outstanding credit/debts */}
                  <div className="bg-bg-primary/60 rounded-xl p-3 flex flex-col gap-0.5 border border-border-subtle/30 min-h-[58px]">
                    {hasOwedToMe ? (
                      <>
                        <span className="text-[10px] font-heading font-bold text-text-muted uppercase tracking-wider">
                          {t('contacts.personOwesYou')}
                        </span>
                        <span className="text-base font-mono font-bold font-tab-num text-success-emerald">
                          {formatCurrency(totalOwedOption)}
                        </span>
                      </>
                    ) : hasOwedToThem ? (
                      <>
                        <span className="text-[10px] font-heading font-bold text-text-muted uppercase tracking-wider">
                          {t('contacts.youOwePerson')}
                        </span>
                        <span className="text-base font-mono font-bold font-tab-num text-destructive-red">
                          {formatCurrency(totalYouOweOption)}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px] font-heading font-bold text-text-muted uppercase tracking-wider">
                          {t('contacts.settledUp')}
                        </span>
                        <span className="text-base font-mono font-bold font-tab-num text-text-muted">
                          {formatCurrency(0)}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Utility action buttons */}
                  <div className="flex gap-2 mt-auto pt-2">
                    <button 
                      id={`btn-contact-history-${c.id}`}
                      onClick={() => handleOpenHistory(c)}
                      className="flex-1 px-3 py-2 rounded-lg border border-border-subtle text-text-primary text-xs font-heading font-semibold hover:bg-bg-raised transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <History className="w-3.5 h-3.5" />
                      {t('contacts.history')}
                    </button>
                    <button 
                      id={`btn-contact-transact-${c.id}`}
                      onClick={() => onQuickTransaction(c)}
                      className="flex-1 px-3 py-2 rounded-lg border border-success-emerald text-success-emerald text-xs font-heading font-semibold hover:bg-success-emerald/10 transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      {t('contacts.transaction')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 3. Add Folder Modal Panel */}
      {isAddFolderOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-bg-raised border border-border-subtle rounded-2xl w-full max-w-sm p-6 relative shadow-2xl">
            <button 
              onClick={() => setIsAddFolderOpen(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-card"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-heading font-bold text-text-primary mb-3">
              {t('contacts.addFolderTitle')}
            </h3>

            <form onSubmit={handleFolderSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wide">
                  {t('contacts.addFolderLabel')}
                </label>
                <input 
                  type="text"
                  required
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder={t('contacts.addFolderPlaceholder')}
                  className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2 px-3 text-xs text-text-primary outline-none transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddFolderOpen(false)}
                  className="flex-1 py-1.5 bg-bg-card border border-border-subtle text-text-primary hover:bg-bg-primary rounded-lg text-xs font-heading font-bold transition-colors cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  id="btn-confirm-add-folder"
                  type="submit"
                  className="flex-1 py-1.5 bg-success-emerald text-bg-primary hover:bg-success-emerald-light rounded-lg text-xs font-heading font-bold transition-all shadow-md cursor-pointer"
                >
                  {t('contacts.addFolderSubmit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add Contact Modal Panel */}
      {isAddContactOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-bg-raised border border-border-subtle rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button 
              onClick={() => setIsAddContactOpen(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-card"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-heading font-bold text-text-primary mb-1">
              {t('contacts.addContactTitle')}
            </h3>
            <p className="text-xs text-text-muted mb-4">
              {t('contacts.addContactSubtitle')}
            </p>

            <ContactForm 
              folders={folders}
              onSave={onAddContact}
              onClose={() => setIsAddContactOpen(false)}
            />
          </div>
        </div>
      )}

      {/* 5. Contact Transaction History overlay Sheet */}
      {isHistoryOpen && historyContact && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-end z-50 animate-fade-in">
          <div className="bg-bg-raised border-l border-border-subtle h-full w-full max-w-md p-6 relative flex flex-col shadow-2xl">
            <button 
              onClick={() => setIsHistoryOpen(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-card"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-heading font-bold text-text-primary mb-1 mt-4">
              {t('contacts.historyTitle')}
            </h3>
            <p className="text-xs text-text-muted mb-6">
              {t('contacts.historySubtitle')} <span className="text-success-emerald font-semibold">{historyContact.name}</span>.
            </p>

            <div className="flex-grow overflow-y-auto space-y-4 pr-1">
              {getContactDebtLogs(historyContact.id).length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-text-muted py-16">
                  <FolderOpenIcon className="w-10 h-10 mb-2 text-text-muted/50 stroke-1" />
                  <p className="text-xs font-semibold">{t('contacts.historyEmpty')}</p>
                </div>
              ) : (
                getContactDebtLogs(historyContact.id).map((item) => {
                  const isReceivable = item.amount > 0;
                  const amtStatus = item.status;
                  
                  let badge = 'bg-success-emerald/10 text-success-emerald';
                  if (item.status === 'Pending') badge = 'bg-bg-primary text-text-muted';
                  if (item.status === 'Overdue') badge = 'bg-destructive-red/10 text-destructive-red';

                  return (
                    <div 
                      key={item.id} 
                      className="p-3 bg-bg-card/55 rounded-xl border border-border-subtle/40 flex justify-between items-start gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-primary truncate">
                          {item.description}
                        </p>
                        <p className="text-[10px] text-text-muted font-mono mt-0.5 font-tab-num">
                          {t('contacts.historyAdded')}: {item.dateAdded ? item.dateAdded.substring(0, 10) : ''} • {t('contacts.historyDue')}: {item.dueDate ? item.dueDate.substring(0, 10) : ''}
                        </p>
                        <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[9px] font-heading font-semibold ${badge}`}>
                          {amtStatus}
                        </span>
                      </div>
                      <div className={`text-right font-mono text-xs font-semibold shrink-0 font-tab-num ${
                        isReceivable ? 'text-success-emerald' : 'text-destructive-red'
                      }`}>
                        {isReceivable ? '+' : '-'}{formatCurrency(Math.abs(item.amount))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button 
              onClick={() => setIsHistoryOpen(false)}
              className="mt-6 w-full py-2.5 bg-bg-card border border-border-subtle hover:bg-bg-primary text-text-primary rounded-lg text-xs font-heading font-bold cursor-pointer"
            >
              {t('contacts.closeLedger')}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
