import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';
import ProtectedLayout from './ProtectedLayout';

import { DebtStatus } from '../types';

const LandingView = lazy(() => import('../components/LandingView'));
const DashboardView = lazy(() => import('../components/DashboardView'));
const DebtsView = lazy(() => import('../components/DebtsView'));
const ContactsView = lazy(() => import('../components/ContactsView'));
const FoldersView = lazy(() => import('../components/FoldersView'));
const SettingsView = lazy(() => import('../components/SettingsView'));
const ArchiveView = lazy(() => import('../components/ArchiveView'));
const UsersView = lazy(() => import('../components/UsersView'));

const PageLoaderFallback = () => (
  <div className="flex-1 flex flex-col items-center justify-center p-8 bg-bg-primary h-full min-h-[400px]">
    <div className="flex flex-col items-center gap-2">
      <div className="w-5 h-5 rounded-full border-2 border-success-emerald border-t-transparent animate-spin" />
      <span className="text-[10px] font-mono tracking-widest text-text-muted font-bold uppercase animate-pulse">
        Loading View...
      </span>
    </div>
  </div>
);

interface AppRoutesProps {
  currentUser: any;
  onLoginSuccess: (user: any) => void;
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
  onUpdateStatus: (id: string, s: DebtStatus) => Promise<void>;
  onAddContact: (contact: { name: string; email: string; folderId: string }) => Promise<void>;
  onAddFolder: (name: string) => Promise<void>;
  onDeleteFolder: (id: string) => Promise<void>;
  onDeleteDebt: (id: string) => Promise<void>;
  onDeleteContact?: (id: string) => Promise<void>;
  onUpdateProfile: (profile: any) => Promise<void>;
  onResetData: () => void;

  // Modal Control Pass-throughs to eliminate split-brain states
  isAddDebtOpen: boolean;
  setIsAddDebtOpen: (open: boolean) => void;
  preSelectedContact: any;
  setPreSelectedContact: (contact: any) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function AppRoutes(props: AppRoutesProps) {
  const navigate = useNavigate();
  const {
    currentUser,
    onLoginSuccess,
    folders,
    contacts,
    debts,
    activities,
    onAddTransaction,
    onUpdateStatus,
    onAddContact,
    onAddFolder,
    onDeleteFolder,
    onDeleteDebt,
    onUpdateProfile,
    onResetData,
    onLogout,
    onDeleteContact,
    setIsAddDebtOpen,
    setPreSelectedContact,
    setSidebarOpen,
    setSearchQuery,
  } = props;

  const handleOpenGeneralAddDebt = () => {
    setPreSelectedContact(null);
    setIsAddDebtOpen(true);
  };

  const handleQuickTransaction = (contact: any) => {
    setPreSelectedContact(contact);
    setIsAddDebtOpen(true);
  };

  return (
    <ErrorBoundary>
      <Suspense fallback={
        <div className="min-h-screen bg-bg-primary flex items-center justify-center">
          <PageLoaderFallback />
        </div>
      }>
        <Routes>
          {/* Public Root */}
          <Route 
            path="/" 
            element={
              currentUser ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LandingView onLoginSuccess={onLoginSuccess} />
              )
            } 
          />

          {/* Protected Area Layout */}
          <Route 
            element={
              currentUser ? (
                <ProtectedLayout {...props} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          >
            {/* Sub Routes with direct Props binding to ensure backward compatibility */}
            <Route 
              path="dashboard" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <DashboardView 
                    debts={debts}
                    contacts={contacts}
                    activities={activities}
                    onAddDebt={handleOpenGeneralAddDebt}
                    onSetTab={(tab) => navigate(`/${tab}`)}
                    onSearchQuery={setSearchQuery}
                    userProfile={currentUser}
                    setSidebarOpen={setSidebarOpen}
                  />
                </Suspense>
              } 
            />

            <Route 
              path="debts" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <DebtsView 
                    debts={debts}
                    contacts={contacts}
                    folders={folders}
                    onAddTransaction={onAddTransaction}
                    onUpdateStatus={onUpdateStatus}
                    onDeleteDebt={onDeleteDebt}
                    onRefreshData={props.onLoadBackendData}
                  />
                </Suspense>
              } 
            />

            <Route 
              path="contacts" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <ContactsView 
                    contacts={contacts}
                    folders={folders}
                    debts={debts}
                    onAddContact={onAddContact}
                    onAddFolder={onAddFolder}
                    onDeleteContact={onDeleteContact}
                    onQuickTransaction={handleQuickTransaction}
                  />
                </Suspense>
              } 
            />

            <Route 
              path="folders" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <FoldersView 
                    folders={folders}
                    debts={debts}
                    contacts={contacts}
                    onAddFolder={onAddFolder}
                    onDeleteFolder={onDeleteFolder}
                    onSetTab={() => {}}
                  />
                </Suspense>
              } 
            />

            <Route 
              path="archive" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <ArchiveView 
                    debts={debts}
                    contacts={contacts}
                    folders={folders}
                    onUpdateStatus={onUpdateStatus}
                  />
                </Suspense>
              } 
            />

            <Route 
              path="users" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <UsersView />
                </Suspense>
              } 
            />

            <Route 
              path="settings" 
              element={
                <Suspense fallback={<PageLoaderFallback />}>
                  <SettingsView 
                    userProfile={currentUser}
                    onUpdateProfile={onUpdateProfile}
                    onResetData={onResetData}
                    onLogout={onLogout}
                  />
                </Suspense>
              } 
            />
          </Route>

          {/* Fallback Catch */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
