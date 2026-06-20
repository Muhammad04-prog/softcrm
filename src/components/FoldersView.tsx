import React, { useState } from 'react';
import { 
  FolderIcon, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2,
  Tags,
  DollarSign
} from 'lucide-react';
import { Folder, DebtTransaction, Contact } from '../types';
import { useCurrency } from '../hooks/useCurrency';

interface FoldersViewProps {
  folders: Folder[];
  debts: DebtTransaction[];
  contacts: Contact[];
  onAddFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onSetTab: (tab: string) => void;
}

export default function FoldersView({
  folders,
  debts,
  contacts,
  onAddFolder,
  onDeleteFolder,
  onSetTab
}: FoldersViewProps) {
  const { formatCurrency } = useCurrency();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [folderName, setFolderName] = useState('');

  // Submit folder
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    onAddFolder(folderName.trim());
    setFolderName('');
    setIsAddOpen(false);
  };

  // Helper to aggregate stats per folder
  const getFolderStatistics = (folderId: string) => {
    const folderDebts = debts.filter(d => d.folderId === folderId && d.status !== 'Paid' && d.status !== 'Settled');
    const folderContacts = contacts.filter(c => c.folderId === folderId);

    const creditSum = folderDebts.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0);
    const debtSum = Math.abs(folderDebts.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0));

    return {
      contactsCount: folderContacts.length,
      transactionsCount: folderDebts.length,
      totalCredits: creditSum,
      totalDebts: debtSum
    };
  };

  return (
    <div className="flex-grow p-4 md:p-8 space-y-6" id="folders-view-container">
      
      {/* 1. Header Area with action trigger */}
      <div className="flex justify-between items-center pb-4 border-b border-border-subtle/50">
        <div>
          <h1 className="text-xl font-heading font-bold text-text-primary">
            Folder Directory Ledger
          </h1>
          <p className="text-xs font-sans text-text-muted mt-1">
            Analyze credit and debt distributions categorized under tags.
          </p>
        </div>
        
        <button
          id="btn-add-folder-dashboard"
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-emerald text-bg-primary text-xs font-heading font-semibold hover:bg-success-emerald-light transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Folder</span>
        </button>
      </div>

      {/* 2. Create folder inline dialog card */}
      {isAddOpen && (
        <form 
          onSubmit={handleSubmit}
          className="p-4 bg-bg-card rounded-xl border border-success-emerald/30 max-w-md animate-fade-in space-y-3"
        >
          <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-success-emerald">
            Add New Tag Folder
          </h3>
          <div className="flex gap-2">
            <input 
              type="text" 
              required
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Travel, Personal Loans, Business Client"
              className="flex-1 bg-bg-primary border border-border-subtle focus:border-success-emerald py-2 px-3 text-xs text-text-primary rounded-lg outline-none transition-all"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-success-emerald text-bg-primary text-xs font-heading font-bold rounded-lg hover:bg-success-emerald-light cursor-pointer transition-all"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-3 py-2 bg-bg-primary border border-border-subtle text-text-muted text-xs rounded-lg hover:text-text-primary cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* 3. Grid of categorizations metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {folders.map((f) => {
          const stats = getFolderStatistics(f.id);
          const isStandardFolder = ['family', 'friends', 'colleagues'].includes(f.id);

          return (
            <div 
              key={f.id}
              className="bg-bg-card border border-border-subtle hover:border-[#4B5263] rounded-xl p-5 shadow-md flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-bg-primary border border-border-subtle text-text-muted group-hover:text-success-emerald group-hover:border-success-emerald/35 transition-colors rounded-lg flex items-center justify-center shrink-0">
                    <FolderIcon className="w-5 h-5" />
                  </div>
                  
                  {/* Delete button only if not a system preloaded tag folder */}
                  {!isStandardFolder && (
                    <button
                      onClick={() => onDeleteFolder(f.id)}
                      className="text-text-muted hover:text-destructive-red transition-colors p-1.5 rounded hover:bg-destructive-red/10 cursor-pointer"
                      title="Delete Folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h3 className="text-sm font-heading font-semibold text-text-primary truncate uppercase tracking-wider">
                  {f.name}
                </h3>
                
                <div className="flex gap-4 mt-1 text-[10px] text-text-muted font-heading font-medium">
                  <span>Contacts: <span className="text-text-primary font-bold">{stats.contactsCount}</span></span>
                  <span>Active bills: <span className="text-text-primary font-bold">{stats.transactionsCount}</span></span>
                </div>
              </div>

              {/* Specific balances */}
              <div className="mt-6 pt-4 border-t border-border-subtle/30 grid grid-cols-2 gap-3 text-xs">
                
                {/* Credits */}
                <div className="p-2.5 bg-bg-primary/50 border border-border-subtle/30 rounded-lg flex flex-col gap-0.5">
                  <span className="text-[9px] font-heading font-bold text-text-muted uppercase flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-success-emerald shrink-0" />
                    Receivable
                  </span>
                  <span className="font-mono font-bold text-success-emerald font-tab-num truncate">
                    {formatCurrency(stats.totalCredits)}
                  </span>
                </div>

                {/* Payable */}
                <div className="p-2.5 bg-bg-primary/50 border border-border-subtle/30 rounded-lg flex flex-col gap-0.5">
                  <span className="text-[9px] font-heading font-bold text-text-muted uppercase flex items-center gap-1">
                    <TrendingDown className="w-3 h-3 text-destructive-red shrink-0" />
                    Payables
                  </span>
                  <span className="font-mono font-bold text-white font-tab-num truncate">
                    {formatCurrency(stats.totalDebts)}
                  </span>
                </div>

              </div>

              <div className="mt-4 pt-1">
                <button
                  onClick={() => onSetTab('debts')}
                  className="text-[10px] font-heading font-bold uppercase tracking-wider text-success-emerald hover:text-success-emerald-light flex items-center gap-1 cursor-pointer hover:underline"
                >
                  View Folder Ledger &rarr;
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Tags details */}
      <div className="p-6 rounded-2xl bg-bg-card border border-border-subtle/60 flex flex-col sm:flex-row items-center gap-4">
        <Tags className="w-10 h-10 text-info-blue shrink-0 stroke-1" />
        <div className="space-y-1 text-xs">
          <h4 className="font-heading font-bold text-text-primary">Dynamic Segmentation</h4>
          <p className="text-text-muted leading-relaxed">
            Create custom sub-folders for distinct business departments, travel splits, or personal family segments. Balances are aggregated dynamically per tagged transaction.
          </p>
        </div>
      </div>

    </div>
  );
}
