import React, { useEffect, useState } from 'react';
import { X, DollarSign, Calendar, Tag, UserPlus, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Contact, Folder, DebtTransaction } from '../types';
import { useTranslation } from 'react-i18next';

interface AddDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  folders: Folder[];
  preSelectedContact: Contact | null;
  onSubmit: (transaction: Omit<DebtTransaction, 'id' | 'dateAdded' | 'status'>) => void;
  onCreatedContact: (contact: Omit<Contact, 'id' | 'totalOwedToYou' | 'totalYouOweThem'>) => void;
}

interface DebtFormInput {
  selectedContactId: string;
  description: string;
  amount: string;
  dueDate: string;
  selectedFolderId: string;
}

interface QuickContactFormInput {
  quickName: string;
  quickEmail: string;
}

export default function AddDebtModal({
  isOpen,
  onClose,
  contacts,
  folders,
  preSelectedContact,
  onSubmit,
  onCreatedContact
}: AddDebtModalProps) {
  const { t } = useTranslation();

  const [transactionType, setTransactionType] = useState<'credit' | 'debt'>('credit'); // credit = they owe you, debt = you owe them
  const [isQuickContactOpen, setIsQuickContactOpen] = useState(false);

  // Initialize main react-hook-form
  const { register, handleSubmit, setValue, watch, reset } = useForm<DebtFormInput>({
    defaultValues: {
      selectedContactId: '',
      description: '',
      amount: '',
      dueDate: '',
      selectedFolderId: folders[0]?.id || 'family',
    }
  });

  // Initialize quick contact react-hook-form
  const { register: registerQuick, handleSubmit: handleSubmitQuick, reset: resetQuick } = useForm<QuickContactFormInput>({
    defaultValues: {
      quickName: '',
      quickEmail: '',
    }
  });

  // Lock to contact if preselected or load default first contact
  useEffect(() => {
    if (preSelectedContact) {
      setValue('selectedContactId', preSelectedContact.id);
      setValue('selectedFolderId', preSelectedContact.folderId);
    } else if (contacts.length > 0) {
      setValue('selectedContactId', contacts[0].id);
    }
  }, [preSelectedContact, contacts, setValue]);

  if (!isOpen) return null;

  // React Hook Form submission logic for Quick Contact
  const onQuickContactSubmit = (data: QuickContactFormInput) => {
    if (!data.quickName.trim() || !data.quickEmail.trim()) return;

    onCreatedContact({
      name: data.quickName.trim(),
      email: data.quickEmail.trim(),
      folderId: watch('selectedFolderId'),
      avatarInitial: data.quickName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    });

    resetQuick();
    setIsQuickContactOpen(false);
  };

  // React Hook Form submission logic for main Debt Entry
  const onDebtSubmit = (data: DebtFormInput) => {
    const parsedAmount = parseFloat(data.amount);
    if (!data.selectedContactId || isNaN(parsedAmount) || parsedAmount <= 0) return;

    // Credit = positive balance, Debt = negative balance
    const finalAmount = transactionType === 'credit' ? parsedAmount : -parsedAmount;
    
    // Auto preset default due dates if empty
    const finalDueDate = data.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    onSubmit({
      contactId: data.selectedContactId,
      contactName: contacts.find(c => c.id === data.selectedContactId)?.name || 'Unknown Contact',
      description: data.description || 'Miscellaneous transaction',
      amount: finalAmount,
      dueDate: finalDueDate,
      folderId: data.selectedFolderId
    });

    // Reset fields to appropriate defaults
    reset({
      selectedContactId: preSelectedContact?.id || contacts[0]?.id || '',
      description: '',
      amount: '',
      dueDate: '',
      selectedFolderId: preSelectedContact?.folderId || folders[0]?.id || 'family',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="add-debt-modal-container">
      <div className="bg-bg-raised border border-border-subtle rounded-2xl w-full max-w-lg p-6 relative shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto animate-zoom-in">
        
        {/* Close Button */}
        <button 
          id="btn-close-debt-modal"
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-card cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-heading font-bold text-text-primary mb-1">
          {t('modal.title')}
        </h3>
        <p className="text-xs text-text-muted mb-6">
          {t('modal.subtitle')}
        </p>

        {/* Dynamic transaction Type toggle slider */}
        <div className="grid grid-cols-2 gap-3 mb-6 bg-bg-primary/55 p-1 rounded-xl border border-border-subtle/35">
          <button
            type="button"
            onClick={() => setTransactionType('credit')}
            className={`py-2 px-3 rounded-lg text-xs font-heading font-bold transition-all cursor-pointer ${
              transactionType === 'credit'
                ? 'bg-success-emerald text-white dark:text-bg-primary shadow-sm font-extrabold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {t('modal.theyOweCredit')}
          </button>
          <button
            type="button"
            onClick={() => setTransactionType('debt')}
            className={`py-2 px-3 rounded-lg text-xs font-heading font-bold transition-all cursor-pointer ${
              transactionType === 'debt'
                ? 'bg-destructive-red text-white shadow-sm font-extrabold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {t('modal.youOweDebt')}
          </button>
        </div>

        {/* Regular debt entry form */}
        {!isQuickContactOpen ? (
          <form onSubmit={handleSubmit(onDebtSubmit)} className="space-y-4">
            
            {/* Contact selector Dropdown */}
            <div id="contact-select-group">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted tracking-wider">
                  {t('modal.selectContact')}
                </label>
                <button
                  type="button"
                  onClick={() => setIsQuickContactOpen(true)}
                  className="text-[10px] text-success-emerald font-heading font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" />
                  {t('modal.createContact')}
                </button>
              </div>

              {contacts.length === 0 ? (
                <div className="p-3 text-center text-xs text-text-muted bg-bg-primary rounded-lg border border-border-subtle/30">
                  {t('modal.noContacts')}
                </div>
              ) : (
                <select
                  disabled={!!preSelectedContact}
                  {...register('selectedContactId', { required: true })}
                  className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all cursor-pointer disabled:opacity-65"
                >
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              )}
            </div>

            {/* Description note */}
            <div>
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wider">
                {t('modal.descriptionLabel')}
              </label>
              <input 
                type="text"
                required
                {...register('description', { required: true })}
                placeholder={t('modal.descriptionPlaceholder')}
                className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all placeholder:text-text-muted/50"
              />
            </div>

            {/* Price values and calendar dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Currency Amount */}
              <div>
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wider">
                  {t('modal.amountLabel')}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input 
                    type="number"
                    step="0.01"
                    required
                    {...register('amount', { required: true, min: 0.01 })}
                    placeholder="250.00"
                    className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 pl-9 pr-4 text-xs font-mono text-text-primary outline-none transition-all"
                  />
                </div>
              </div>

              {/* Due Calendar */}
              <div>
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wider">
                  {t('modal.dueDateLabel')}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input 
                    type="date"
                    {...register('dueDate')}
                    className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 pl-9 pr-4 text-xs text-text-primary outline-none transition-all"
                  />
                </div>
              </div>

            </div>

            {/* Category Folder mapping */}
            <div>
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wider">
                {t('modal.folderLabel')}
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4 pointer-events-none" />
                <select
                  {...register('selectedFolderId', { required: true })}
                  className="w-full bg-bg-primary border border-border-subtle rounded-lg py-2.5 pl-9 pr-4 text-xs text-text-primary focus:border-success-emerald outline-none transition-all cursor-pointer"
                >
                  {folders.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submission triggers */}
            <div className="flex gap-3 pt-4 border-t border-border-subtle/40">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-bg-card border border-border-subtle text-text-primary hover:bg-bg-primary rounded-lg text-xs font-heading font-bold transition-all cursor-pointer"
              >
                {t('modal.cancel')}
              </button>
              <button
                id="btn-confirm-add-debt"
                type="submit"
                className={`flex-1 py-3 rounded-lg text-xs font-heading font-bold transition-all shadow-md cursor-pointer ${
                  transactionType === 'credit'
                    ? 'bg-success-emerald text-white dark:text-bg-primary hover:bg-success-emerald-light'
                    : 'bg-destructive-red text-white hover:opacity-90 shadow-destructive-red/15'
                }`}
              >
                {t('modal.submit')}
              </button>
            </div>

          </form>
        ) : (
          /* Inline contact fast creation mode */
          <form onSubmit={handleSubmitQuick(onQuickContactSubmit)} className="space-y-4 py-2 animate-fade-in">
            <div className="p-3 bg-bg-primary/50 border border-border-subtle/50 rounded-xl mb-2 text-xs flex gap-3 text-text-muted leading-relaxed">
              <Info className="w-4 h-4 text-info-blue shrink-0 mt-0.5" />
              <span>{t('modal.quickContactInfo')}</span>
            </div>

            <div>
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wide">
                {t('modal.quickContactName')}
              </label>
              <input 
                type="text"
                required
                {...registerQuick('quickName', { required: true })}
                placeholder={t('modal.quickContactNamePlaceholder')}
                className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wide">
                {t('modal.quickContactEmail')}
              </label>
              <input 
                type="email"
                required
                {...registerQuick('quickEmail', { required: true })}
                placeholder={t('modal.quickContactEmailPlaceholder')}
                className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 px-3 text-xs text-text-primary outline-none transition-all"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsQuickContactOpen(false)}
                className="flex-1 py-2 bg-bg-card border border-border-subtle text-text-primary hover:bg-bg-primary rounded-lg text-xs font-heading font-bold transition-colors cursor-pointer"
              >
                {t('modal.backToTransaction')}
              </button>
              <button
                id="btn-confirm-quick-contact"
                type="submit"
                className="flex-1 py-2 bg-success-emerald text-white dark:text-bg-primary hover:bg-success-emerald-light rounded-lg text-xs font-heading font-bold transition-all cursor-pointer"
              >
                {t('modal.registerContact')}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
