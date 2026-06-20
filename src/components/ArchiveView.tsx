import React, { useState } from 'react';
import { 
  Search, 
  RotateCcw, 
  Trash2, 
  Archive, 
  Filter, 
  ArrowUpDown, 
  ArrowUpRight, 
  TrendingDown, 
  CheckCircle,
  FolderOpen
} from 'lucide-react';
import { DebtTransaction, Folder, Contact } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useCurrency } from '../hooks/useCurrency';

interface ArchiveViewProps {
  debts: DebtTransaction[];
  contacts: Contact[];
  folders: Folder[];
  onUpdateStatus?: (debtId: string, newStatus: DebtTransaction['status']) => void;
}

export default function ArchiveView({
  debts,
  contacts,
  folders,
  onUpdateStatus
}: ArchiveViewProps) {
  const { t } = useCustomApp();
  const { formatCurrency } = useCurrency();
  const [searchVal, setSearchVal] = useState('');
  const [selectedContactId, setSelectedContactId] = useState<string>('all');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Archive shows PAID or SETTLED debts
  const archivedDebts = debts.filter(d => d.status === 'Paid' || d.status === 'Settled');

  // Filter archived debts
  const filteredDebts = archivedDebts.filter(d => {
    const matchesSearch = d.contactName.toLowerCase().includes(searchVal.toLowerCase()) || 
                          d.description.toLowerCase().includes(searchVal.toLowerCase());
    const matchesContact = selectedContactId === 'all' || d.contactId === selectedContactId;
    const matchesFolder = selectedFolderId === 'all' || d.folderId === selectedFolderId;
    return matchesSearch && matchesContact && matchesFolder;
  });

  // Sort archived debts by date or amount
  const sortedDebts = [...filteredDebts].sort((a, b) => {
    const dateA = new Date(a.dueDate || a.dateAdded).getTime();
    const dateB = new Date(b.dueDate || b.dateAdded).getTime();
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  const toggleSort = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const handleRestoreStatus = (debtId: string) => {
    if (onUpdateStatus) {
      onUpdateStatus(debtId, 'Pending');
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 animate-fade-in" id="crm-archive-container">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold text-text-primary tracking-tight">
          Archive
        </h1>
        <p className="text-xs text-text-muted mt-1">
          View and restore fully settled transactions and historical balances.
        </p>
      </div>

      {/* Filter and Command Strip - Matching photo layout exactly */}
      <div className="bg-bg-card border border-border-subtle/60 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
          {/* Search Box */}
          <div className="relative col-span-1 md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
            <input 
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search by name..."
              className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl py-2 pl-9 pr-4 text-xs font-sans text-text-primary placeholder:text-text-muted focus:outline-none focus:border-success-emerald transition-all"
            />
          </div>

          {/* Contact Select */}
          <div className="relative">
            <select
              value={selectedContactId}
              onChange={(e) => setSelectedContactId(e.target.value)}
              className="w-full bg-bg-primary/50 border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:border-success-emerald transition-all cursor-pointer"
            >
              <option value="all">All Contacts</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Folder Select */}
          <div className="relative flex items-center gap-2">
            <select
              value={selectedFolderId}
              onChange={(e) => setSelectedFolderId(e.target.value)}
              className="w-full bg-bg-primary/50 border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:border-success-emerald transition-all cursor-pointer"
            >
              <option value="all">All Folders</option>
              {folders.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
            
            {/* Sort Toggle Button */}
            <button 
              onClick={toggleSort}
              title="Toggle Sort Order"
              className="p-2.5 rounded-xl border border-border-subtle hover:border-success-emerald text-text-muted hover:text-success-emerald bg-bg-primary/50 cursor-pointer shrink-0 transition-all flex items-center justify-center"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="bg-bg-card border border-border-subtle rounded-2xl overflow-hidden shadow-sm flex-1">
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle/50 text-[10px] uppercase tracking-wider font-heading font-bold text-text-muted bg-bg-primary/30">
                <th className="py-4 px-6">Full Name</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6 text-center">Progress</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-2 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/30 text-xs">
              {sortedDebts.length > 0 ? (
                sortedDebts.map((item) => {
                  const isLent = item.amount > 0;
                  return (
                    <tr key={item.id} className="hover:bg-bg-primary/40 transition-colors">
                      {/* Full Name */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-bg-raised flex items-center justify-center font-heading font-extrabold text-[10px] text-text-muted border border-border-subtle/40">
                            {item.contactName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <span className="font-heading font-semibold text-text-primary">
                            {item.contactName}
                          </span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-6 font-mono font-tab-num font-semibold">
                        <span className={isLent ? 'text-success-emerald' : 'text-destructive-red'}>
                          {isLent ? '+' : '-'}{formatCurrency(Math.abs(item.amount))}
                        </span>
                      </td>

                      {/* Progress (badge matching image logic) */}
                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono leading-none font-bold bg-success-emerald/10 text-success-emerald border border-success-emerald/20">
                          <CheckCircle className="w-3 h-3" />
                          100% Paid
                        </span>
                      </td>

                      {/* Description / Due Date */}
                      <td className="py-4 px-6 text-text-muted max-w-xs truncate">
                        <div>{item.description}</div>
                        <div className="text-[10px] text-text-muted/70 mt-0.5 font-mono">Paid: {(item.dueDate || item.dateAdded || '').substring(0, 10)}</div>
                      </td>

                      {/* Reset/Restore Action */}
                      <td className="py-2 px-6 text-right">
                        <button
                          onClick={() => handleRestoreStatus(item.id)}
                          title="Restore back to active ledger"
                          className="p-1 px-3.5 bg-bg-primary hover:bg-success-emerald/10 text-text-muted hover:text-success-emerald border border-border-subtle rounded-xl text-[10px] font-heading font-extrabold cursor-pointer hover:border-success-emerald/30 transition-all flex items-center gap-1 inline-flex"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Unarchive
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-text-muted">
                    <div className="flex flex-col items-center justify-center">
                      <Archive className="w-10 h-10 text-text-muted/20 mb-3" />
                      <p className="font-heading font-semibold text-sm">No archived debts found.</p>
                      <p className="text-[10px] max-w-xs mt-1">Fully resolved credits or borrow balances will show up here as history cards.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
