import { AlertCircle, Loader2, Plus, RefreshCw, X } from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AddDebtModal from '../components/AddDebtModal';
import MobileBottomNav from '../components/MobileBottomNav';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

interface ProtectedLayoutProps {
  currentUser: any;
  onLogout: () => void;
  folders: any[];
  contacts: any[];
  debts: any[];
  activities: any[];
  isLoading: boolean;
  apiError: string | null;
  onClearApiError: () => void;
  onLoadBackendData: () => Promise<void>;
  onAddTransaction: (t: any) => Promise<void>;
  onAddContact: (contact: { name: string; email: string; folderId: string }) => Promise<void>;
  
  // Pass modal controls down from App to prevent nested stale bindings
  isAddDebtOpen: boolean;
  setIsAddDebtOpen: (open: boolean) => void;
  preSelectedContact: any;
  setPreSelectedContact: (contact: any) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

/**
 * --- Standard Dashboard Layout Wrapper ---
 * 
 * Provides structural borders, top headers, drawer overlay popups, and loading indicators.
 */
export default function ProtectedLayout(props: ProtectedLayoutProps) {
  const {
    currentUser,
    onLogout,
    folders,
    contacts,
    debts,
    isLoading,
    apiError,
    onClearApiError,
    onLoadBackendData,
    onAddTransaction,
    onAddContact,
    isAddDebtOpen,
    setIsAddDebtOpen,
    preSelectedContact,
    setPreSelectedContact,
    sidebarOpen,
    setSidebarOpen,
    searchQuery,
    setSearchQuery,
  } = props;

  const navigate = useNavigate();
  const location = useLocation();

  const handleOpenGeneralAddDebt = () => {
    setPreSelectedContact(null);
    setIsAddDebtOpen(true);
  };

  const handleQuickTransaction = (contact: any) => {
    setPreSelectedContact(contact);
    setIsAddDebtOpen(true);
  };

  // Derive the active tab tab routing path
  const currentPath = location.pathname.substring(1) || 'dashboard';

  return (
    <div className="bg-bg-primary text-text-primary font-sans h-screen flex overflow-hidden antialiased">
      
      {/* Drawer Overlay backdrop for Mobile Sidebar */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40 animate-fade-in"
        />
      )}

      {/* Sidebar (Tablet / Desktop fixed and Mobile drawer layout) */}
      <div className={`fixed inset-y-0 left-0 w-60 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-50 shrink-0 md:relative`}>
        {sidebarOpen && (
          <button 
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4 md:hidden text-text-muted hover:text-success-emerald p-2 hover:bg-bg-card rounded-lg border-none outline-none cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <Sidebar 
          currentTab={currentPath}
          setTab={(tab) => {
            navigate('/' + tab);
            setSidebarOpen(false);
          }}
          userProfile={currentUser}
          onOpenAddDebtModal={handleOpenGeneralAddDebt}
          onLogout={onLogout}
        />
      </div>

      {/* Primary Workspace Scrollable panel */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg-primary relative overflow-y-auto" id="main-scroller">
        
        {/* Top Navbar — hamburger hidden on mobile (bottom nav handles mobile nav) */}
        <Navbar 
          currentTab={currentPath}
          setSidebarOpen={setSidebarOpen}
          searchVal={searchQuery}
          onSearchChange={(e) => setSearchQuery(e.target.value)}
          onSetTab={(tab) => navigate('/' + tab)}
          userProfile={currentUser}
          onLogout={onLogout}
        />

        {/* API Error Warning Panel Banner */}
        {apiError && (
          <div className="bg-destructive-red/10 border-b border-destructive-red/30 p-4 text-xs font-semibold text-destructive-red flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 animate-bounce" />
              <span>{apiError}</span>
            </div>
            <button 
              onClick={() => {
                onClearApiError();
                onLoadBackendData();
              }}
              className="px-3 py-1 bg-destructive-red/20 hover:bg-destructive-red/35 hover:scale-[1.01] transition-all rounded-lg text-text-primary text-[10px] uppercase font-heading font-bold cursor-pointer flex items-center gap-1 shrink-0 border-none outline-none"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Connection
            </button>
          </div>
        )}

        {/* Global Loading screen indicator */}
        {isLoading && (
          <div className="absolute inset-0 bg-bg-primary/75 backdrop-blur-xs flex flex-col items-center justify-center z-50 animate-fade-in">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 text-success-emerald animate-spin" />
              <span className="text-xs text-text-muted font-heading font-bold uppercase tracking-widest animate-pulse">
                Synchronizing Ledger...
              </span>
            </div>
          </div>
        )}

        {/* Dynamic Outlet for nesting children routes */}
        <div className="flex-1 w-full flex flex-col pb-24 md:pb-0">
          <Outlet context={{
            sidebarOpen,
            setSidebarOpen,
            isAddDebtOpen,
            setIsAddDebtOpen,
            preSelectedContact,
            setPreSelectedContact,
            searchQuery,
            setSearchQuery,
            handleQuickTransaction,
            handleOpenGeneralAddDebt
          }} />
        </div>

      </main>

      {/* Floating Action Button (FAB) — Desktop only; mobile uses MobileBottomNav */}
      <button
        id="btn-global-fab"
        onClick={handleOpenGeneralAddDebt}
        className="hidden md:flex fixed bottom-6 right-6 md:right-8 bg-success-emerald text-bg-primary hover:bg-success-emerald-light shadow-xl hover:scale-105 transition-all select-none cursor-pointer z-40 border-none outline-none w-12 h-12 rounded-full items-center justify-center group"
        title="Log Transaction Ledger"
      >
        <Plus className="w-6 h-6 stroke-[3px]" />
      </button>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        currentTab={currentPath}
        setTab={(tab) => {
          navigate('/' + tab);
          setSidebarOpen(false);
        }}
        onOpenAddDebt={handleOpenGeneralAddDebt}
        userProfile={currentUser}
      />

      {/* Modal Add Debt overlay popovers */}
      <AddDebtModal 
        isOpen={isAddDebtOpen}
        onClose={() => {
          setIsAddDebtOpen(false);
          setPreSelectedContact(null);
        }}
        contacts={contacts}
        folders={folders}
        preSelectedContact={preSelectedContact}
        onSubmit={(t: any) => onAddTransaction(t)}
        onCreatedContact={onAddContact}
      />

    </div>
  );
}
