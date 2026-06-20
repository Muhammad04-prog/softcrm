import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  X, 
  CheckCircle, 
  AlertTriangle,
  PlayCircle,
  FolderOpen,
  Trash2
} from 'lucide-react';
import { DebtTransaction, Folder, Contact } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useCurrency } from '../hooks/useCurrency';

interface DebtsViewProps {
  debts: DebtTransaction[];
  contacts: Contact[];
  folders: Folder[];
  onAddTransaction: (transaction: Omit<DebtTransaction, 'id' | 'dateAdded'>) => void;
  onUpdateStatus: (debtId: string, newStatus: DebtTransaction['status']) => void;
  onDeleteDebt: (debtId: string) => void;
  onRefreshData: () => void;
}

export default function DebtsView({
  debts,
  contacts,
  folders,
  onAddTransaction,
  onUpdateStatus,
  onDeleteDebt,
  onRefreshData
}: DebtsViewProps) {
  const { t } = useCustomApp();
  const { formatCurrency, convert, currencySymbol, exchangeRate } = useCurrency();
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<DebtTransaction | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Calculate stats dynamically
  const activeDebtsList = debts.filter(d => d.status !== 'Paid' && d.status !== 'Settled');

  // Receivable is positive amount transactions
  const totalReceivable = activeDebtsList
    .filter(d => d.amount > 0)
    .reduce((sum, d) => sum + d.amount, 0);

  // Payable is negative amount transactions
  const totalPayable = Math.abs(
    activeDebtsList.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0)
  );

  const activeReceivableCount = activeDebtsList.filter(d => d.amount > 0).length;
  const activePayableCount = activeDebtsList.filter(d => d.amount < 0).length;

  // Filter list by folder & search
  const filteredDebts = debts.filter(d => {
    const matchesFolder = selectedFolderId === 'all' || d.folderId === selectedFolderId;
    const matchesSearch = d.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  // Open Add Payment Modal
  const handleOpenPayment = (debt: DebtTransaction) => {
    setSelectedDebt(debt);
    setPaymentAmount(convert(Math.abs(debt.amount)).toFixed(2)); // suggest full amount in selected currency
    setIsPaymentModalOpen(true);
  };

  // Submit payment adjustment
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) return;

    const inputAmtSelectedCurrency = parseFloat(paymentAmount);
    if (isNaN(inputAmtSelectedCurrency) || inputAmtSelectedCurrency <= 0) return;
    const amt = inputAmtSelectedCurrency / exchangeRate;

    // If they pay the exact outstanding or more, we can mark it 'Paid' / 'Settled'
    const fullAbsAmount = Math.abs(selectedDebt.amount);
    
    if (amt >= fullAbsAmount - 0.02) {
      const finalStatus = selectedDebt.amount > 0 ? 'Paid' : 'Settled';
      onUpdateStatus(selectedDebt.id, finalStatus);
    } else {
      // Partially paid. Adjust original debt amount
      // Since amount is negative for what we owe, paying it reduces the magnitude
      const isLent = selectedDebt.amount > 0;
      const originalAbs = Math.abs(selectedDebt.amount);
      const remainingAbs = originalAbs - amt;
      const nextAmount = isLent ? remainingAbs : -remainingAbs;

      // Update original value directly
      selectedDebt.amount = nextAmount;
      onUpdateStatus(selectedDebt.id, 'Pending'); // remains pending
    }

    setIsPaymentModalOpen(false);
    setSelectedDebt(null);
    setPaymentAmount('');
    setPaymentNotes('');
    onRefreshData();
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8" id="debts-view-container">
      
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-border-subtle/50 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary tracking-tight">
            {t('debts.title')}
          </h1>
          <p className="text-sm font-sans text-text-muted mt-1">
            {t('debts.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Folders Dropdown */}
          <div className="relative w-full md:w-48">
            <select
              value={selectedFolderId}
              onChange={(e) => setSelectedFolderId(e.target.value)}
              className="w-full bg-bg-card border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-lg pl-3 pr-10 py-2.5 appearance-none focus:outline-none focus:border-success-emerald focus:ring-1 focus:ring-success-emerald outline-none transition-all cursor-pointer"
            >
              <option value="all">{t('debts.allFolders')}</option>
              {folders.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid Layout Layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Stats Widget */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Receivable panel */}
          <div className="bg-bg-card rounded-2xl border border-border-subtle p-6 shadow-md shadow-black/10">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-heading font-semibold text-text-muted uppercase tracking-wider">
                {t('debts.theyOweYou')}
              </h3>
              <TrendingUp className="text-success-emerald w-4 h-4 shrink-0" />
            </div>
            <p className="text-2xl font-heading font-bold text-text-primary mb-1">
              {formatCurrency(totalReceivable)}
            </p>
            <p className="text-xs font-sans text-text-muted">
              From {activeReceivableCount} active credits
            </p>
          </div>

          {/* Payable panel */}
          <div className="bg-bg-card rounded-2xl border border-border-subtle p-6 shadow-md shadow-black/10">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xs font-heading font-semibold text-text-muted uppercase tracking-wider font-medium">
                {t('debts.youOweThem')}
              </h3>
              <TrendingDown className="text-destructive-red w-4 h-4 shrink-0" />
            </div>
            <p className="text-2xl font-heading font-bold text-text-primary mb-1">
              {formatCurrency(totalPayable)}
            </p>
            <p className="text-xs font-sans text-text-muted">
              Across {activePayableCount} active debts
            </p>
          </div>

        </div>

        {/* Right Tabular Grid of Debts */}
        <div className="lg:col-span-3 bg-bg-card rounded-2xl border border-border-subtle shadow-md overflow-hidden flex flex-col h-[550px]" id="debts-table-widget">
          
          {/* Search Header panel */}
          <div className="p-4 border-b border-border-subtle/50 bg-bg-card/40 flex flex-col sm:flex-row justify-between items-center gap-4 rounded-t-2xl">
            <h2 className="text-sm font-heading font-bold text-text-primary">
              {t('debts.title')}
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('debts.searchPlaceholder')}
                className="bg-bg-primary border border-border-subtle text-text-primary text-xs font-sans rounded-lg pl-9 pr-4 py-2 w-full focus:outline-none focus:border-success-emerald/50 focus:ring-1 focus:ring-success-emerald transition-all"
              />
            </div>
          </div>

          {/* Table container body */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-bg-card border-b border-border-subtle z-10">
                <tr className="text-[11px] font-heading font-semibold text-text-muted uppercase tracking-wider bg-bg-card">
                  <th className="py-3 px-5">{t('debts.contact')}</th>
                  <th className="py-3 px-5 text-right">{t('common.amount')}</th>
                  <th className="py-3 px-5">{t('debts.dueDate')}</th>
                  <th className="py-3 px-5">{t('common.status')}</th>
                  <th className="py-3 px-5 text-right">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/30 text-xs font-sans">
                {filteredDebts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-text-muted font-heading">
                      <FolderOpen className="w-12 h-12 text-text-muted/40 mx-auto mb-3 stroke-1" />
                      <p className="font-semibold">No transactions found</p>
                      <p className="text-xs">Adjust folder categorizations or create a new debt transaction.</p>
                    </td>
                  </tr>
                ) : (
                  filteredDebts.map((d) => {
                    const initials = d.contactName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                    const isReceivable = d.amount > 0;
                    
                    let badgeColor = 'bg-success-emerald/10 text-success-emerald border border-success-emerald/20';
                    let statusLabel = d.status;

                    if (d.status === 'Pending') {
                      badgeColor = 'bg-bg-raised text-text-muted border border-border-subtle/50';
                    } else if (d.status === 'Overdue') {
                      badgeColor = 'bg-destructive-red/10 text-destructive-red border border-destructive-red/20';
                    } else if (d.status === 'Settled' || d.status === 'Paid') {
                      badgeColor = 'bg-info-blue/10 text-info-blue border border-info-blue/20';
                      statusLabel = 'Settled';
                    }

                    const isSettled = d.status === 'Settled' || d.status === 'Paid';

                    return (
                      <tr 
                        key={d.id} 
                        className={`hover:bg-bg-raised/20 transition-all group ${isSettled ? 'opacity-65' : ''}`}
                      >
                        {/* Contact Name & category notes */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary text-bg-primary flex items-center justify-center font-heading font-bold text-[11px] shrink-0 uppercase border border-border-subtle/20 bg-[#353535] text-[#FAFAFA]">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="text-text-primary font-heading font-semibold text-xs truncate">
                                {d.contactName}
                              </div>
                              <div className="text-[10px] text-text-muted font-medium truncate capitalize">
                                {d.description} • {d.folderId}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Amount aligned right */}
                        <td className={`py-4 px-5 text-right font-mono font-semibold font-tab-num ${
                          isReceivable ? 'text-success-emerald' : 'text-destructive-red'
                        }`}>
                          {isReceivable ? '+' : '-'}{formatCurrency(Math.abs(d.amount))}
                        </td>

                        {/* Due Date with warnings if overdue */}
                        <td className="py-4 px-5 text-text-muted text-xs font-mono font-tab-num">
                          <div className="flex items-center gap-1.5">
                            {d.status === 'Overdue' && <AlertTriangle className="w-3.5 h-3.5 text-destructive-red shrink-0" />}
                            {d.dueDate ? d.dueDate.substring(0, 10) : ''}
                          </div>
                        </td>

                        {/* Status Batch */}
                        <td className="py-4 px-5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold ${badgeColor}`}>
                            {statusLabel}
                          </span>
                        </td>

                        {/* Table actions triggered on Row Hover */}
                        <td className="py-4 px-5 text-right flex items-center justify-end gap-2 min-h-[64px]">
                          {isSettled ? (
                            <span className="text-text-muted text-xs font-heading flex items-center gap-1">
                              <CheckCircle className="w-4 h-4 text-info-blue shrink-0" />
                              Cleared
                            </span>
                          ) : (
                            <button
                              id={`btn-pay-debt-${d.id}`}
                              onClick={() => handleOpenPayment(d)}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity bg-bg-card border border-border-subtle text-text-primary hover:border-success-emerald hover:text-success-emerald px-3 py-1.5 rounded-lg text-xs font-heading font-semibold cursor-pointer shrink-0"
                            >
                              Add Payment
                            </button>
                          )}
                          <button
                            id={`btn-delete-debt-${d.id}`}
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this transaction?')) {
                                onDeleteDebt(d.id);
                              }
                            }}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 rounded-lg border border-border-subtle text-text-muted hover:text-destructive-red hover:bg-destructive-red/10 cursor-pointer shrink-0"
                            title="Delete Transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-border-subtle/50 text-center bg-bg-card/10">
            <button className="text-text-muted hover:text-success-emerald text-xs font-heading font-bold transition-colors uppercase tracking-wider cursor-pointer">
              Load More
            </button>
          </div>

        </div>

      </div>

      {/* Payment / Settle Account Modal Panel Dialog */}
      {isPaymentModalOpen && selectedDebt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-bg-raised border border-border-subtle rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button 
              id="btn-close-payment-modal"
              onClick={() => setIsPaymentModalOpen(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-card"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-heading font-bold text-text-primary mb-1">
              Add Payment Transaction
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Record a payment towards the balance of <span className="text-success-emerald font-semibold">{selectedDebt.contactName}</span>.
            </p>

            <div className="p-4 bg-bg-primary border border-border-subtle/50 rounded-xl mb-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-text-muted uppercase font-heading font-bold text-[10px]">Description:</span>
                <span className="text-text-primary font-semibold truncate">{selectedDebt.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted uppercase font-heading font-bold text-[10px]">Total Balance:</span>
                <span className={`font-mono font-semibold ${selectedDebt.amount > 0 ? 'text-success-emerald' : 'text-text-primary'}`}>
                  {formatCurrency(Math.abs(selectedDebt.amount))}
                </span>
              </div>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wide">
                  Payment Amount
                </label>
                <div className="relative">
                  {currencySymbol === '$' && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-mono">{currencySymbol}</span>
                  )}
                  <input 
                    type="number"
                    step="0.01"
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Enter payment magnitude"
                    className={`w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2.5 pr-4 text-xs font-mono text-text-primary outline-none transition-all ${
                      currencySymbol === '$' ? 'pl-8' : 'pl-4 pr-12'
                    }`}
                  />
                  {currencySymbol !== '$' && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted font-mono">{currencySymbol}</span>
                  )}
                </div>
                <p className="text-[10px] text-text-muted mt-1.5">
                  Paying the full amount will mark this transaction as Paid / Settled.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-2 tracking-wide">
                  Action Note (Optional)
                </label>
                <textarea 
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Dinner payment split return, etc."
                  rows={2}
                  className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-lg py-2 px-3 text-xs text-text-primary outline-none transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="flex-1 py-2.5 bg-bg-card border border-border-subtle text-text-primary hover:bg-bg-primary rounded-lg text-xs font-heading font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-payment"
                  type="submit"
                  className="flex-1 py-2.5 bg-success-emerald text-bg-primary hover:bg-success-emerald-light rounded-lg text-xs font-heading font-bold transition-all shadow-md cursor-pointer"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
