import React, { useState } from 'react';
import { 
  TrendingDown, 
  TrendingUp, 
  Download, 
  CreditCard, 
  Receipt, 
  Handshake, 
  ArrowUpRight, 
  Filter, 
  MoreHorizontal, 
  Search, 
  Bell, 
  Menu 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { DebtTransaction, ActivityLog, Contact } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useCurrency } from '../hooks/useCurrency';

interface DashboardViewProps {
  debts: DebtTransaction[];
  contacts: Contact[];
  activities: ActivityLog[];
  onAddDebt: () => void;
  onSetTab: (tab: string) => void;
  onSearchQuery: (query: string) => void;
  userProfile: any;
  setSidebarOpen: (open: boolean) => void;
}

export default function DashboardView({
  debts,
  contacts,
  activities,
  onAddDebt,
  onSetTab,
  onSearchQuery,
  userProfile,
  setSidebarOpen
}: DashboardViewProps) {
  const { t } = useCustomApp();
  const { formatCurrency, convert, currencySymbol } = useCurrency();
  const [trendRange, setTrendRange] = useState<'6months' | 'year' | 'all'>('6months');
  const [searchVal, setSearchVal] = useState('');

  const activeDebtsList = debts.filter(d => d.status !== 'Paid' && d.status !== 'Settled');
  
  const totalOwed = Math.abs(
    activeDebtsList.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0)
  );

  const totalCredit = activeDebtsList
    .filter(d => d.amount > 0)
    .reduce((sum, d) => sum + d.amount, 0);

  const netBalance = totalCredit - totalOwed;
  const isNetPositive = netBalance >= 0;

  const activeDebtsCount = activeDebtsList.filter(d => d.amount < 0).length;
  const activeCreditsCount = activeDebtsList.filter(d => d.amount > 0).length;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
    onSearchQuery(e.target.value);
  };

  const handleExport = () => {
    const headers = ['ID', 'Contact Name', 'Description', 'Amount', 'Due Date', 'Added Date', 'Status', 'Category'];
    const csvRows = [headers.join(',')];

    debts.forEach(d => {
      const row = [
        d.id,
        `"${d.contactName.replace(/"/g, '""')}"`,
        `"${d.description.replace(/"/g, '""')}"`,
        d.amount,
        d.dueDate,
        d.dateAdded,
        d.status,
        d.folderId
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `SoftCRM_Report_${new Date().toISOString().split('T')[0]}.csv`);
    a.click();
  };

  // ── Real backend trends: aggregate debts from the `debts` prop ──────────────
  const getTrendsData = () => {
    const now = new Date();

    if (trendRange === '6months') {
      // Last 6 calendar months (including current)
      const months: { month: string; debt: number; credit: number }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          month: d.toLocaleString('en', { month: 'short' }),
          debt: 0,
          credit: 0,
        });
      }
      debts.forEach((d) => {
        const ref = d.dateAdded || d.dueDate;
        if (!ref) return;
        const debtDate = new Date(ref);
        const monthsAgo = (now.getFullYear() - debtDate.getFullYear()) * 12 + (now.getMonth() - debtDate.getMonth());
        if (monthsAgo >= 0 && monthsAgo <= 5) {
          const idx = 5 - monthsAgo;
          if (d.amount > 0) months[idx].credit += d.amount;
          else months[idx].debt += Math.abs(d.amount);
        }
      });
      return months;
    }

    if (trendRange === 'year') {
      // Current year split into Q1–Q4
      const quarters = [
        { month: 'Q1', debt: 0, credit: 0 },
        { month: 'Q2', debt: 0, credit: 0 },
        { month: 'Q3', debt: 0, credit: 0 },
        { month: 'Q4', debt: 0, credit: 0 },
      ];
      const thisYear = now.getFullYear();
      debts.forEach((d) => {
        const ref = d.dateAdded || d.dueDate;
        if (!ref) return;
        const debtDate = new Date(ref);
        if (debtDate.getFullYear() !== thisYear) return;
        const q = Math.floor(debtDate.getMonth() / 3); // 0-3
        if (d.amount > 0) quarters[q].credit += d.amount;
        else quarters[q].debt += Math.abs(d.amount);
      });
      return quarters;
    }

    // all time: group by year
    const yearMap: Record<string, { debt: number; credit: number }> = {};
    debts.forEach((d) => {
      const ref = d.dateAdded || d.dueDate;
      if (!ref) return;
      const year = new Date(ref).getFullYear().toString();
      if (!yearMap[year]) yearMap[year] = { debt: 0, credit: 0 };
      if (d.amount > 0) yearMap[year].credit += d.amount;
      else yearMap[year].debt += Math.abs(d.amount);
    });
    return Object.entries(yearMap)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([year, vals]) => ({ month: year, ...vals }));
  };

  const rawTrends = getTrendsData();
  // If no data at all, show a single zero point so the chart doesn't crash
  const safeTrends = rawTrends.length > 0 ? rawTrends : [{ month: '—', debt: 0, credit: 0 }];
  const trends = safeTrends.map(item => ({
    ...item,
    debt: convert(item.debt),
    credit: convert(item.credit),
  }));
  const maxVal = Math.max(...trends.flatMap(t => [t.debt, t.credit]), 100);


  return (
    <div className="flex-1 flex flex-col min-w-0" id="dashboard-view-container">
      {/* Main Stats Scrollable Area - Unified header handles title and menu */}
      <div className="p-4 md:p-8 max-w-[1440px] mx-auto w-full space-y-8 pb-24">
        
        {/* Page Header Area */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary tracking-tight">
              {t('dashboard.title')}
            </h1>
            <p className="text-sm font-sans text-text-muted mt-1">
              {t('dashboard.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              id="btn-export-report"
              onClick={handleExport}
              className="px-4 py-2 bg-bg-card border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-lg hover:border-success-emerald transition-all flex items-center gap-2 cursor-pointer hover:scale-[1.01]"
            >
              <Download className="w-3.5 h-3.5" />
              {t('dashboard.exportReport')}
            </button>
          </div>
        </div>

        {/* Bento Grid Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Total Debt Card */}
          <div className="bg-bg-card border border-border-subtle rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group hover:border-border-subtle/80 transition-all">
            <div className="absolute top-4 right-4 p-2 opacity-25 dark:opacity-40 group-hover:opacity-35 dark:group-hover:opacity-55 transition-opacity">
              <TrendingDown className="w-16 h-16 text-destructive-red" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-semibold text-text-muted uppercase tracking-wider mb-2">
                {t('dashboard.totalOwed')}
              </h3>
              <div className="text-3xl lg:text-4xl font-heading font-bold text-text-primary">
                {formatCurrency(totalOwed)}
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-heading font-semibold">
              <span className="text-destructive-red/80 dark:text-destructive-red/90 flex items-center">
                <TrendingDown className="w-4 h-4 mr-1 opacity-85" />
                12%
              </span>
              <span className="text-text-muted">{t('dashboard.vsLastMonth')}</span>
            </div>
          </div>

          {/* Total Credit Card */}
          <div className="bg-bg-card border border-border-subtle rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group hover:border-border-subtle/80 transition-all">
            <div className="absolute top-4 right-4 p-2 opacity-25 dark:opacity-40 group-hover:opacity-35 dark:group-hover:opacity-55 transition-opacity">
              <TrendingUp className="w-16 h-16 text-success-emerald" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-semibold text-text-muted uppercase tracking-wider mb-2">
                {t('dashboard.totalOwedToYou')}
              </h3>
              <div className="text-3xl lg:text-4xl font-heading font-bold text-text-primary">
                {formatCurrency(totalCredit)}
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-heading font-semibold">
              <span className="text-success-emerald/80 dark:text-success-emerald/90 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1 opacity-85" />
                5.4%
              </span>
              <span className="text-text-muted">{t('dashboard.vsLastMonth')}</span>
            </div>
          </div>

          {/* Net Balance Card */}
          <div className="bg-gradient-to-br from-bg-card to-bg-raised border border-border-subtle rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-success-emerald/10 via-transparent to-transparent pointer-events-none"></div>
            <div>
              <h3 className="text-xs font-heading font-semibold text-text-muted uppercase tracking-wider mb-2">
                {t('dashboard.netBalance')}
              </h3>
              <div className={`text-3xl lg:text-4xl font-heading font-bold ${isNetPositive ? 'text-success-emerald' : 'text-destructive-red'}`}>
                {isNetPositive ? '+' : '-'}{formatCurrency(Math.abs(netBalance))}
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <div className="flex-1 bg-bg-primary/50 rounded-lg px-3 py-2 border border-border-subtle">
                <div className="text-[10px] text-text-muted font-bold uppercase mb-1">{t('dashboard.activeDebtsCount')}</div>
                <div className="font-mono text-sm text-text-primary font-tab-num">{activeDebtsCount}</div>
              </div>
              <div className="flex-1 bg-bg-primary/50 rounded-lg px-3 py-2 border border-border-subtle">
                <div className="text-[10px] text-text-muted font-bold uppercase mb-1">{t('dashboard.activeCreditsCount')}</div>
                <div className="font-mono text-sm text-text-primary font-tab-num">{activeCreditsCount}</div>
              </div>
            </div>
          </div>

        </div>

        {/* Chart + Recent Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Custom SVG Chart Area */}
          <div className="xl:col-span-2 bg-bg-card border border-border-subtle rounded-2xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-border-subtle/50">
              <h2 className="text-lg font-heading font-bold text-text-primary">
                {t('dashboard.debtTrends')}
              </h2>
              <select 
                value={trendRange} 
                onChange={(e) => setTrendRange(e.target.value as any)}
                className="bg-bg-primary border border-border-subtle text-text-primary text-xs font-heading font-semibold rounded-lg py-1.5 pl-3 pr-8 focus:ring-success-emerald focus:border-success-emerald outline-none"
              >
                <option value="6months">{t('dashboard.last6Months')}</option>
                <option value="year">{t('dashboard.thisYear')}</option>
                <option value="all">{t('dashboard.allTime')}</option>
              </select>
            </div>

            {/* Recharts Area/Bar combination canvas */}
            <div className="w-full h-[300px] text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trends}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorCredit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.00}/>
                    </linearGradient>
                    <linearGradient id="colorDebt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0.00}/>
                    </linearGradient>
                  </defs>
                  
                  {/* Subtle guidelines */}
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                  
                  <XAxis 
                    dataKey="month" 
                    tickLine={false} 
                    axisLine={false} 
                    stroke="#8E8E93"
                    className="font-mono text-[10px]"
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false}
                    stroke="#8E8E93"
                    className="font-mono text-[10px]"
                    tickFormatter={(v) => currencySymbol === '$' ? `$${v}` : `${v} ${currencySymbol}`}
                  />
                  
                  {/* Human-friendly Interactive Tooltip overlay */}
                  <Tooltip 
                    content={({ active, payload, label }: any) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-[#1C1C1E] border border-border-subtle/40 p-3.5 rounded-xl shadow-2xl flex flex-col gap-1.5 font-sans min-w-[140px] animate-fade-in animate-duration-200">
                            <p className="text-[10px] font-mono font-bold tracking-wider text-text-muted uppercase mb-1">
                              {label} Period
                            </p>
                            {payload.map((entry: any, i: number) => {
                              const isCredit = entry.name.toLowerCase().includes('credit');
                              return (
                                <div key={i} className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-1.5">
                                    <span 
                                      className="w-2 h-2 rounded-full" 
                                      style={{ backgroundColor: entry.color || entry.fill }}
                                    />
                                    <span className="text-xs text-text-primary capitalize">
                                      {isCredit ? t('dashboard.credit') : t('dashboard.debt')}
                                    </span>
                                  </div>
                                  <span className={`text-xs font-mono font-bold ${isCredit ? 'text-success-emerald' : 'text-destructive-red'}`}>
                                    {currencySymbol === '$' ? `$${entry.value.toLocaleString()}` : `${entry.value.toLocaleString()} ${currencySymbol}`}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />

                  {/* Visual trend Area paths with smooth easing animations */}
                  <Area 
                    type="monotone" 
                    name="credit"
                    dataKey="credit" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorCredit)" 
                  />
                  <Area 
                    type="monotone" 
                    name="debt"
                    dataKey="debt" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorDebt)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-bg-card border border-border-subtle rounded-2xl p-6 flex flex-col h-[400px]">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-border-subtle/50">
              <h2 className="text-lg font-heading font-bold text-text-primary">
                {t('dashboard.recentActivity')}
              </h2>
              <button 
                onClick={() => onSetTab('debts')}
                className="text-success-emerald text-xs font-heading font-semibold hover:underline cursor-pointer"
              >
                {t('dashboard.viewAllDebts')}
              </button>
            </div>
            
            {/* Scrollable list items */}
            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {activities.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-text-muted py-8 px-4">
                  <Handshake className="w-10 h-10 mb-2 stroke-1 text-text-muted/50" />
                  <p className="text-sm font-semibold">{t('dashboard.noActivities')}</p>
                  <p className="text-xs">Ledger log of cleared payments and debts will list here.</p>
                </div>
              ) : (
                activities.map((item) => {
                  let accentBg = 'bg-success-emerald/10 text-success-emerald';
                  let Icon = ArrowUpRight;
                  if (item.type === 'added') {
                    accentBg = 'bg-destructive-red/10 text-destructive-red';
                    Icon = CreditCard;
                  } else if (item.type === 'settled') {
                    accentBg = 'bg-info-blue/10 text-info-blue';
                    Icon = Handshake;
                  }

                  return (
                    <div key={item.id} className="flex gap-3 items-start p-2 hover:bg-bg-primary/30 rounded-xl transition-all">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${accentBg}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-sans text-text-primary leading-tight">
                          {item.description}
                        </p>
                        <p className="text-[10px] text-text-muted font-heading mt-0.5">
                          {item.date ? item.date.substring(0, 10) : ''}, {item.timeAdded}
                        </p>
                      </div>
                      <div className={`text-right font-mono text-xs font-semibold shrink-0 font-tab-num ${
                        item.amount > 0 ? 'text-success-emerald' : item.amount < 0 ? 'text-destructive-red' : 'text-text-muted'
                      }`}>
                        {item.amount > 0 ? '+' : ''}{formatCurrency(item.amount)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Recent Payments Table */}
        <div className="bg-bg-card border border-border-subtle rounded-2xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border-subtle/50 flex justify-between items-center">
            <h2 className="text-lg font-heading font-bold text-text-primary">
              Recent Table Snapshot
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => onSetTab('debts')}
                className="p-2 border border-border-subtle rounded-lg hover:bg-bg-raised transition-colors text-text-muted hover:text-text-primary"
              >
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-raised border-b border-border-subtle text-[11px] font-heading font-semibold text-text-muted uppercase tracking-wider">
                  <th className="p-4 pl-6">{t('debts.contact')}</th>
                  <th className="p-4">{t('debts.description')}</th>
                  <th className="p-4">{t('debts.dueDate')}</th>
                  <th className="p-4">{t('common.status')}</th>
                  <th className="p-4 text-right pr-6">{t('common.amount')}</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-border-subtle/30 font-sans">
                {debts.slice(0, 4).map((d) => {
                  const initial = d.contactName.split(' ').map(n=>n[0]).join('').slice(0, 2).toUpperCase();
                  const isPositive = d.amount >= 0;
                  
                  let badge = (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold bg-success-emerald/15 text-success-emerald">
                      {t('debts.paid')}
                    </span>
                  );
                  if (d.status === 'Pending') {
                    badge = (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold bg-bg-raised text-text-muted border border-border-subtle/60">
                        {t('debts.pending')}
                      </span>
                    );
                  } else if (d.status === 'Overdue') {
                    badge = (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold bg-destructive-red/15 text-destructive-red">
                        {t('debts.overdue')}
                      </span>
                    );
                  } else if (d.status === 'Settled') {
                    badge = (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold bg-info-blue/15 text-info-blue">
                        {t('debts.settled')}
                      </span>
                    );
                  }

                  return (
                    <tr key={d.id} className="hover:bg-bg-raised/30 transition-colors">
                      <td className="p-4 pl-6 flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-bg-raised border border-border-subtle/50 flex items-center justify-center text-text-muted text-xs font-heading font-semibold uppercase">
                          {initial}
                        </div>
                        <span className="text-text-primary font-heading font-semibold">{d.contactName}</span>
                      </td>
                      <td className="p-4 text-text-muted">{d.description}</td>
                      <td className="p-4 text-text-muted font-mono font-tab-num">{d.dateAdded ? d.dateAdded.substring(0, 10) : ''}</td>
                      <td className="p-4">{badge}</td>
                      <td className={`p-4 text-right pr-6 font-mono font-semibold font-tab-num ${
                        isPositive ? 'text-success-emerald' : 'text-destructive-red'
                      }`}>
                        {isPositive ? '+' : '-'}{formatCurrency(Math.abs(d.amount))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
