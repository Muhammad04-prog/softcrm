import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Trash2, 
  Plus, 
  Download, 
  ArrowUpDown, 
  UserPlus, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight,
  ShieldAlert,
  X
} from 'lucide-react';
import { useCustomApp } from '../context/CustomAppContext';

interface UserRecord {
  id: string;
  username: string;
  role: string;
  status: 'Active' | 'Inactive';
}

const INITIAL_USERS: UserRecord[] = [
  { id: 'u1', username: 'softclub', role: 'Admin', status: 'Active' },
];

export default function UsersView() {
  const { t } = useCustomApp();
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'username-asc' | 'username-desc'>('username-asc');
  
  // Modal for adding user
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState('Member');
  const [newStatus, setNewStatus] = useState<'Active' | 'Inactive'>('Active');

  // Pagination states
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [goToPageInput, setGoToPageInput] = useState('1');

  // Filter & Search users
  const filteredUsers = users.filter(u => {
    return u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
           u.role.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Sort users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortOption === 'username-asc') {
      return a.username.localeCompare(b.username);
    } else {
      return b.username.localeCompare(a.username);
    }
  });

  // Paginated slices
  const totalItems = sortedUsers.length;
  const totalPages = Math.ceil(totalItems / rowsPerPage) || 1;
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    const newUser: UserRecord = {
      id: `u_${Date.now()}`,
      username: newUsername.trim().toLowerCase(),
      role: newRole,
      status: newStatus
    };

    setUsers(u => [...u, newUser]);
    setNewUsername('');
    setNewRole('Member');
    setNewStatus('Active');
    setIsAddUserOpen(false);
  };

  const handleDeleteUser = (userId: string) => {
    // Prevent deleting softclub
    if (users.find(u => u.id === userId)?.username === 'softclub') {
      alert('Cannot delete the root organization owner user ("softclub").');
      return;
    }
    setUsers(u => u.filter(user => user.id !== userId));
  };

  const handleGoToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(goToPageInput);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Username', 'Role', 'Status'];
    const csvContent = [
      headers.join(','),
      ...users.map(u => [u.id, u.username, u.role, u.status].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `softcrm_users_${Date.now()}.csv`;
    link.click();
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 animate-fade-in" id="crm-users-container">
      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-heading font-extrabold text-text-primary tracking-tight">
          Users
        </h1>
        <p className="text-xs text-text-muted mt-1">
          Manage system collaborators, permission roles, and sub-partner access profiles.
        </p>
      </div>

      {/* Commands ribbon matching image */}
      <div className="bg-bg-card border border-border-subtle/50 rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        
        {/* Left Search and Sorting tools */}
        <div className="flex flex-col sm:flex-row gap-3 flex-grow md:max-w-xl">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user..."
              className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl py-2 pl-9 pr-4 text-xs font-sans text-text-primary placeholder:text-text-muted focus:outline-none focus:border-success-emerald transition-all"
            />
          </div>
          
          <div className="relative min-w-[180px]">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="w-full bg-bg-primary/50 border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-xl px-3 py-2.5 appearance-none focus:outline-none focus:border-success-emerald transition-all cursor-pointer"
            >
              <option value="username-asc">Sort by (Username A-Z)</option>
              <option value="username-desc">Sort by (Username Z-A)</option>
            </select>
          </div>
        </div>

        {/* Right CTA Button Add User & Info buttons */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setIsAddUserOpen(true)}
            className="bg-success-emerald text-bg-primary hover:bg-success-emerald-light transition-all cursor-pointer px-4 py-2 rounded-xl flex items-center justify-center gap-1.5 font-heading text-xs font-bold shadow-md shadow-success-emerald/15 hover:scale-[1.01]"
          >
            <Plus className="w-4 h-4" />
            Add User
          </button>
          
          <button
            onClick={handleExportCSV}
            title="Download Users List (.csv)"
            className="p-2 px-3 border border-border-subtle hover:border-success-emerald bg-bg-primary/30 text-text-muted hover:text-success-emerald rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 text-xs font-heading font-semibold"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Grid Content table */}
      <div className="bg-bg-card border border-border-subtle rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle/50 text-[10px] uppercase tracking-wider font-heading font-bold text-text-muted bg-bg-primary/30">
                <th className="py-4 px-6">Username</th>
                <th className="py-4 px-6">Role</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/30 text-xs">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((item) => {
                  const isActive = item.status === 'Active';
                  return (
                    <tr key={item.id} className="hover:bg-bg-primary/40 transition-colors">
                      {/* Avatar initial and name */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-heading font-extrabold text-[11px] border border-border-subtle/40 ${
                            item.username === 'softclub' 
                              ? 'bg-success-emerald/10 text-success-emerald border-success-emerald/30' 
                              : 'bg-bg-primary text-text-muted'
                          }`}>
                            {item.username.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-heading font-bold text-text-primary text-[13px]">
                              {item.username}
                            </span>
                            {item.username === 'softclub' && (
                              <span className="ml-1.5 inline-flex text-[9px] px-1.5 py-0.2 bg-info-blue/10 text-info-blue font-bold rounded">owner</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Permissions Role */}
                      <td className="py-4 px-6 text-text-primary">
                        <span className="font-medium">{item.role}</span>
                      </td>

                      {/* Status Tag badge */}
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono leading-none font-bold select-none ${
                          isActive 
                            ? 'bg-success-emerald/10 text-success-emerald border border-success-emerald/20' 
                            : 'bg-text-muted/10 text-text-muted border border-text-muted/20'
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      {/* Delete actions */}
                      <td className="py-2 px-6 text-right">
                        <button
                          onClick={() => handleDeleteUser(item.id)}
                          disabled={item.username === 'softclub'}
                          title={item.username === 'softclub' ? 'Cannot delete root user' : 'Delete user'}
                          className={`p-2 rounded-xl border border-transparent transition-all cursor-pointer ${
                            item.username === 'softclub' 
                              ? 'text-text-muted/30 cursor-not-allowed' 
                              : 'text-text-muted hover:text-destructive-red hover:bg-destructive-red/10 hover:border-destructive-red/20'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-text-muted">
                    <div className="flex flex-col items-center justify-center">
                      <Users className="w-10 h-10 text-text-muted/20 mb-3" />
                      <p className="font-heading font-semibold text-sm">No users match search.</p>
                      <p className="text-[10px] max-w-xs mt-1">Try relaxing terms or reset queries to display default organizational collaborators.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Bar matching picture exactly */}
        <div className="bg-bg-primary/50 text-[11px] text-text-muted border-t border-border-subtle/50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans select-none">
          {/* Row count limiter */}
          <div className="flex items-center gap-2">
            <span>Row per page</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(parseInt(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-bg-card border border-border-subtle rounded px-2 py-1 text-text-primary cursor-pointer font-semibold outline-none focus:border-success-emerald text-[11px]"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Go to page form */}
          <form onSubmit={handleGoToPage} className="flex items-center gap-2">
            <span>Go to</span>
            <input 
              type="number"
              min="1"
              max={totalPages}
              value={goToPageInput}
              onChange={(e) => setGoToPageInput(e.target.value)}
              className="w-10 bg-bg-card border border-border-subtle rounded text-center py-1 text-text-primary outline-none focus:border-success-emerald text-[11px]"
            />
            <button 
              type="submit" 
              className="invisible w-0 h-0"
              aria-hidden="true"
            />
          </form>

          {/* Pagination Navigation controls */}
          <div className="flex items-center gap-1 bg-bg-card/45 border border-border-subtle p-1 rounded-xl shadow-xs">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1 px-1.5 rounded-lg text-text-muted hover:text-success-emerald disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 px-1.5 rounded-lg text-text-muted hover:text-success-emerald disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <div className="px-2.5 font-heading font-extrabold text-xs text-text-primary bg-bg-card border border-border-subtle py-1 rounded-md min-w-[32px] text-center shadow-xs">
              {currentPage}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 px-1.5 rounded-lg text-text-muted hover:text-success-emerald disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1 px-1.5 rounded-lg text-text-muted hover:text-success-emerald disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add User modal dialog */}
      {isAddUserOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-55 animate-fade-in p-4">
          <div className="bg-bg-card border border-border-subtle rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsAddUserOpen(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-[#FAFAFA] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="text-success-emerald w-5 h-5" />
              <h3 className="text-lg font-heading font-extrabold text-text-primary">
                Add System Collab-User
              </h3>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-[10px] font-heading font-extrabold text-text-muted uppercase tracking-wider mb-1">
                  Username
                </label>
                <input 
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. alex_johnson"
                  className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl py-2 px-3 text-xs font-sans text-text-primary focus:outline-none focus:border-success-emerald transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-heading font-extrabold text-text-muted uppercase tracking-wider mb-1">
                  Collaborator Permission Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-bg-primary/50 border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-xl px-3 py-2.5 outline-none focus:border-success-emerald transition-all cursor-pointer"
                >
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Member">Member/Partner</option>
                  <option value="Billing">Billing Auditor</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-heading font-extrabold text-text-muted uppercase tracking-wider mb-1">
                  User Account Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-bg-primary/50 border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-xl px-3 py-2.5 outline-none focus:border-success-emerald transition-all cursor-pointer"
                >
                  <option value="Active">Active Setup (Enabled)</option>
                  <option value="Inactive">Inactive Setup (Disabled)</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 hover:bg-bg-primary border border-border-subtle text-text-muted rounded-xl text-xs font-heading font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-success-emerald hover:bg-success-emerald-light text-bg-primary rounded-xl text-xs font-heading font-bold cursor-pointer shadow-lg shadow-success-emerald/20 transition-all"
                >
                  Submit User Setup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
