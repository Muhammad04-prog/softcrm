import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  Activity,
  ArrowUpRight,
  TrendingDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

/**
 * 💡 LEARNING KEY: Data Format for Recharts
 * 
 * Recharts expectation is a flat array of objects. 
 * Each object represents a "point" on the horizontal (X) axis.
 * The keys within these objects are the values mapped to columns or areas on the vertical (Y) axis.
 */
export interface CRMPerformanceReport {
  month: string;
  leads: number;
  conversions: number;
  revenue: number;
}

// Pre-seeded sample records resembling what your backend REST endpoint delivers
const INITIAL_CRM_DATA: CRMPerformanceReport[] = [
  { month: 'Jan', leads: 85, conversions: 20, revenue: 4500 },
  { month: 'Feb', leads: 110, conversions: 35, revenue: 7800 },
  { month: 'Mar', leads: 165, conversions: 58, revenue: 12500 },
  { month: 'Apr', leads: 145, conversions: 45, revenue: 9800 },
  { month: 'May', leads: 220, conversions: 82, revenue: 18400 },
  { month: 'Jun', leads: 310, conversions: 115, revenue: 26500 },
];

export default function SoftCRMDashboard() {
  // 1. Define states. Fetching live API data is simple: call endpoint and run `setPerformanceReport(result)`!
  const [performanceReport, setPerformanceReport] = useState<CRMPerformanceReport[]>(INITIAL_CRM_DATA);
  const [activeMetric, setActiveMetric] = useState<'leads' | 'conversions' | 'revenue'>('revenue');
  const [isLoading, setIsLoading] = useState(false);

  // Calculate live cumulative states
  const totalLeads = performanceReport.reduce((sum, d) => sum + d.leads, 0);
  const totalConversions = performanceReport.reduce((sum, d) => sum + d.conversions, 0);
  const totalRevenue = performanceReport.reduce((sum, d) => sum + d.revenue, 0);
  
  // Calculate standard CRM conversion rate (Lead -> Deal ratio)
  const averageConversionRate = ((totalConversions / totalLeads) * 100).toFixed(1);

  /**
   * 💡 LEARNING KEY: How to pass data from your Axios API to this chart?
   * 
   * Complete standard hook template you can drop into place:
   * 
   * useEffect(() => {
   *   async function loadData() {
   *     setIsLoading(true);
   *     try {
   *       const res = await axiosClient.get('/api/crm/performance');
   *       setPerformanceReport(res.data); // Replace sample state immediately
   *     } catch (err) {
   *       console.error("Dashboard failed loading", err);
   *     } finally {
   *       setIsLoading(false);
   *     }
   *   }
   *   loadData();
   * }, []);
   */

  return (
    <div className="bg-bg-primary p-4 md:p-8 space-y-6 flex-grow rounded-xl" id="softcrm-interactive-dashboard">
      
      {/* Dashboard Headline Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border-subtle/50 pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-heading font-extrabold text-text-primary uppercase tracking-tight">
            SoftCRM Performance Suite
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Realtime customer relations conversion index and pipeline flow dashboard.
          </p>
        </div>
        <div className="flex gap-2 items-center text-xs font-mono select-none px-3 py-1 bg-success-emerald/15 border border-success-emerald/25 text-success-emerald rounded-full">
          <Activity className="w-3.5 h-3.5 animate-spin-reverse" />
          <span>Live Sync Enabled</span>
        </div>
      </div>

      {/* Modern Bento-styled Metric Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Total Incoming Leads Tracker */}
        <button
          onClick={() => setActiveMetric('leads')}
          className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
            activeMetric === 'leads' 
              ? 'border-success-emerald bg-success-emerald/5 ring-1 ring-success-emerald/35' 
              : 'border-border-subtle bg-bg-card hover:border-text-muted/30'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-heading font-extrabold uppercase text-text-muted tracking-wider">
              Total Qualified Leads
            </span>
            <Users className="w-4 h-4 text-info-blue" />
          </div>
          <div className="text-2xl font-heading font-bold text-text-primary text-tab-num font-mono">
            {totalLeads}
          </div>
          <div className="mt-2 text-[10px] text-text-muted flex items-center gap-1.5 font-sans">
            <span className="text-success-emerald flex items-center gap-0.5 font-bold">
              <ArrowUpRight className="w-3 h-3" /> +12%
            </span>
            vs yesterday
          </div>
        </button>

        {/* Sales Conversions Pipeline Tracker */}
        <button
          onClick={() => setActiveMetric('conversions')}
          className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
            activeMetric === 'conversions' 
              ? 'border-success-emerald bg-success-emerald/5 ring-1 ring-success-emerald/35' 
              : 'border-border-subtle bg-bg-card hover:border-text-muted/30'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-heading font-extrabold uppercase text-text-muted tracking-wider">
              Active Conversions
            </span>
            <CheckCircle2 className="w-4 h-4 text-success-emerald" />
          </div>
          <div className="text-2xl font-heading font-bold text-text-primary text-tab-num font-mono">
            {totalConversions} <span className="text-xs font-normal text-text-muted">({averageConversionRate}%)</span>
          </div>
          <div className="mt-2 text-[10px] text-text-muted flex items-center gap-1.5 font-sans">
            <span className="text-success-emerald flex items-center gap-0.5 font-bold">
              <ArrowUpRight className="w-3 h-3" /> +8.4%
            </span>
            qualified deal closure rate
          </div>
        </button>

        {/* Global CRM Sales Revenue Metric */}
        <button
          onClick={() => setActiveMetric('revenue')}
          className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
            activeMetric === 'revenue' 
              ? 'border-success-emerald bg-success-emerald/5 ring-1 ring-success-emerald/35' 
              : 'border-border-subtle bg-bg-card hover:border-text-muted/30'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-heading font-extrabold uppercase text-text-muted tracking-wider">
              Projected Sales Revenue
            </span>
            <DollarSign className="w-4 h-4 text-yellow-500" />
          </div>
          <div className="text-2xl font-heading font-bold text-text-primary text-tab-num font-mono">
            ${totalRevenue.toLocaleString()}
          </div>
          <div className="mt-2 text-[10px] text-text-muted flex items-center gap-1.5 font-sans">
            <span className="text-destructive-red flex items-center gap-0.5 font-bold">
              <TrendingDown className="w-3 h-3" /> -2.1%
            </span>
            seasonal target margin drift
          </div>
        </button>

      </div>

      {/* Recharts Area Chart Block */}
      <div className="bg-bg-card border border-border-subtle rounded-xl p-5 md:p-6 shadow-sm">
        
        {/* Trend Info Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-heading font-extrabold text-text-primary uppercase tracking-wide">
              Pipeline Trend Line ({activeMetric.toUpperCase()})
            </h3>
            <p className="text-[10px] text-text-muted">Interpreting monthly dynamic growth ratios.</p>
          </div>
          
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-success-emerald/60"></div>
            <span className="text-[10px] font-semibold text-text-muted capitalize">{activeMetric} scale</span>
          </div>
        </div>

        {/* 
          💡 LEARNING KEY: ResponsiveContainer
          We shield our chart with <ResponsiveContainer> set to width="100%". 
          This forces the chart SVG canvas to reshape instantly whenever the container or page shifts layout width!
        */}
        <div className="h-[280px] w-full text-xs">
          {isLoading ? (
            <div className="h-full flex items-center justify-center font-semibold text-text-muted">
              Syncing live indices...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={performanceReport}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                {/* Visual guideline grids */}
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="opacity-10 dark:opacity-5" />
                
                {/* Horizontal X and Vertical Y Axes */}
                <XAxis 
                  dataKey="month" 
                  tickLine={false} 
                  axisLine={false}
                  stroke="#8E8E93"
                  className="font-mono text-[9px]"
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  stroke="#8E8E93"
                  className="font-mono text-[9px]"
                />
                
                {/* Hover state overlay cards */}
                <Tooltip 
                  contentStyle={{
                    background: '#1C1C1E',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#FFF'
                  }}
                  itemStyle={{
                    color: '#10B981',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}
                  labelStyle={{
                    color: '#8E8E93',
                    marginBottom: '4px'
                  }}
                />
                
                {/* Rendered visual wave mapping */}
                <Area 
                  type="monotone" 
                  dataKey={activeMetric} 
                  stroke="#10B981" 
                  strokeWidth={2}
                  fillOpacity={0.1} 
                  fill="url(#colorMetric)" 
                />

                {/* Styled color gradient vector mapping definitions */}
                <defs>
                  <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

    </div>
  );
}
