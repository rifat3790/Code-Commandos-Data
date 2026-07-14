"use client";

import { useState } from 'react';
import Dashboard from './Dashboard';
import IssuesDashboard from './IssuesDashboard';
import NraDashboard from './NraDashboard';
import DeliveredDashboard from './DeliveredDashboard';
import { LayoutDashboard, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

export default function MainDashboard({ 
  csvDataOrders, 
  csvDataIssues 
}: { 
  csvDataOrders: string, 
  csvDataIssues: string 
}) {
  const [activeTab, setActiveTab] = useState<'orders' | 'issues' | 'nra' | 'delivered'>('orders');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap bg-slate-800/50 p-1 rounded-2xl w-full border border-slate-700/50 shadow-lg">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium text-sm flex-1 justify-center ${
            activeTab === 'orders' 
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 hidden sm:block" />
          Orders Tracker
        </button>
        <button
          onClick={() => setActiveTab('nra')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium text-sm flex-1 justify-center ${
            activeTab === 'nra' 
              ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
        >
          <Clock className="w-4 h-4 hidden sm:block" />
          NRA Projects
        </button>
        <button
          onClick={() => setActiveTab('delivered')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium text-sm flex-1 justify-center ${
            activeTab === 'delivered' 
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 hidden sm:block" />
          Delivered
        </button>
        <button
          onClick={() => setActiveTab('issues')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium text-sm flex-1 justify-center ${
            activeTab === 'issues' 
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
          }`}
        >
          <AlertCircle className="w-4 h-4 hidden sm:block" />
          Project Issues
        </button>
      </div>

      {activeTab === 'orders' && <Dashboard csvData={csvDataOrders} />}
      {activeTab === 'nra' && <NraDashboard csvData={csvDataOrders} />}
      {activeTab === 'delivered' && <DeliveredDashboard csvData={csvDataOrders} />}
      {activeTab === 'issues' && <IssuesDashboard csvData={csvDataIssues} />}
    </div>
  );
}
