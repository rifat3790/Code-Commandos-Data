"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import Papa from 'papaparse';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CheckCircle2, Filter, ChevronDown, DollarSign, Award, User, Target, Gem, Crown, Trophy, Sparkles } from 'lucide-react';

// Reusable MultiSelect Dropdown Component
function MultiSelectDropdown({ 
  label, 
  options, 
  selected, 
  onChange, 
  icon: Icon,
  searchable = false
}: { 
  label: string; 
  options: string[]; 
  selected: string[]; 
  onChange: (newSelected: string[]) => void;
  icon?: any;
  searchable?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter(s => s !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  const isAll = selected.length === 0;
  
  const filteredOptions = searchable && searchTerm.trim() !== "" 
    ? options.filter(opt => opt.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  return (
    <div className="relative" ref={ref}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition-all text-sm font-semibold tracking-wide ${
          !isAll ? 'bg-gradient-to-r from-amber-500/20 to-yellow-600/20 border-amber-500/50 text-amber-200' : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:bg-slate-800'
        } shadow-lg`}
      >
        {Icon && <Icon className="w-4 h-4 text-amber-400" />}
        {label} 
        {!isAll && <span className="bg-gradient-to-r from-amber-400 to-yellow-600 text-slate-900 font-bold text-xs px-2 py-0.5 rounded-md ml-1 shadow-inner">{selected.length}</span>}
        <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 mt-3 w-72 bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)] z-50 overflow-hidden ring-1 ring-amber-500/10"
          >
            {searchable && (
              <div className="p-3 border-b border-slate-700/50 bg-slate-950/50">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    placeholder={`Search ${label}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 placeholder:text-slate-500 transition-all"
                  />
                </div>
              </div>
            )}
            <div className="max-h-72 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              <div 
                className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-800/80 rounded-xl cursor-pointer transition-colors"
                onClick={() => { onChange([]); setIsOpen(false); }}
              >
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isAll ? 'bg-gradient-to-br from-amber-400 to-yellow-600 border-amber-500 text-slate-900 shadow-md' : 'border-slate-600 bg-slate-800'}`}>
                  {isAll && <CheckCircle2 className="w-3.5 h-3.5" />}
                </div>
                <span className="text-sm font-medium text-slate-200">All (No Filter)</span>
              </div>
              
              {filteredOptions.length === 0 && (
                 <div className="px-3 py-4 text-sm text-slate-500 text-center font-medium">
                   No matches found.
                 </div>
              )}

              {filteredOptions.map(opt => {
                const isSelected = selected.includes(opt);
                return (
                  <div 
                    key={opt}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-800/80 rounded-xl cursor-pointer transition-colors"
                    onClick={() => toggleOption(opt)}
                  >
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${isSelected ? 'bg-gradient-to-br from-amber-400 to-yellow-600 border-amber-500 text-slate-900 shadow-md' : 'border-slate-600 bg-slate-800'}`}>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-sm font-medium text-slate-200">{opt}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DeliveredDashboard({ csvData }: { csvData: string }) {
  const [data, setData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Filters State
  const [serviceLineFilter, setServiceLineFilter] = useState<string[]>([]);
  const [teamFilter, setTeamFilter] = useState<string[]>(['CC']); // CC team active by default
  const [nameFilter, setNameFilter] = useState<string[]>([]); // Individual Name Filter

  useEffect(() => {
    Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validData = results.data
          .filter((row: any) => row['Order ID'] && row['Order ID'].trim() !== '')
          .filter((row: any) => {
             const status = (row['Status'] || '').trim().toLowerCase();
             return status.includes('delivered') || status.includes('done') || status.includes('complete');
          });
          
        setData(validData);
      }
    });
  }, [csvData]);

  // Extract unique filter options dynamically from data
  const filterOptions = useMemo(() => {
    const serviceLines = new Set<string>();
    const assignTeams = new Set<string>();
    const names = new Set<string>();

    data.forEach(d => {
      if (d['Service Line']) serviceLines.add(d['Service Line'].trim());

      const at = d['Assign Team'];
      if (at && typeof at === 'string') {
        const parts = at.split('/').map(s => s.trim()).filter(Boolean);
        parts.forEach(p => {
          // Identify teams (short acronyms or all caps)
          if (p.length <= 3 && p.toUpperCase() === p) {
            assignTeams.add(p);
          } else if (p.length <= 2) {
             assignTeams.add(p.toUpperCase());
          } else {
             names.add(p);
          }
        });
      }
    });

    return {
      serviceLines: Array.from(serviceLines).sort(),
      assignTeams: Array.from(assignTeams).sort(),
      names: Array.from(names).sort()
    };
  }, [data]);

  // Apply filters
  const filteredData = useMemo(() => {
    let result = data;

    if (serviceLineFilter.length > 0) {
      result = result.filter(d => {
        const sl = (d['Service Line'] || '').trim().toLowerCase();
        return serviceLineFilter.some(f => sl === f.toLowerCase());
      });
    }

    if (teamFilter.length > 0) {
      result = result.filter(d => {
        const at = d['Assign Team'];
        if (!at || typeof at !== 'string') return false;
        const parts = at.split('/').map(s => s.trim().toLowerCase()).filter(Boolean);
        const rowTeams = parts.filter(p => p.length <= 3 && p.toUpperCase() === p || p.length <= 2);
        return teamFilter.some(f => rowTeams.includes(f.toLowerCase()));
      });
    }
    
    if (nameFilter.length > 0) {
      result = result.filter(d => {
        const at = d['Assign Team'];
        if (!at || typeof at !== 'string') return false;
        const parts = at.split('/').map(s => s.trim()).filter(Boolean);
        const rowNames = parts.filter(p => !(p.length <= 3 && p.toUpperCase() === p || p.length <= 2));
        return nameFilter.some(f => rowNames.includes(f));
      });
    }

    // Apply global search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(row => 
        Object.keys(row).some(key => {
          if (key.startsWith('_')) return false;
          return String(row[key]).toLowerCase().includes(lowerQuery);
        })
      );
    }

    return result;
  }, [data, searchQuery, serviceLineFilter, teamFilter, nameFilter]);

  // Aggregate Member Statistics and Projects based on currently filtered data
  const memberStats = useMemo(() => {
    const stats: Record<string, { projects: any[], value: number }> = {};

    filteredData.forEach(row => {
      const valStr = row['Value'] || row['Amount'] || "0";
      const numStr = String(valStr).replace(/[^0-9.-]+/g, "");
      const num = parseFloat(numStr) || 0;

      const at = row['Assign Team'];
      if (at && typeof at === 'string') {
        const parts = at.split('/').map(s => s.trim()).filter(Boolean);
        const rowNames = parts.filter(p => !(p.length <= 3 && p.toUpperCase() === p || p.length <= 2));
        
        rowNames.forEach(name => {
           if (!stats[name]) stats[name] = { projects: [], value: 0 };
           stats[name].projects.push(row);
           stats[name].value += num;
        });
      }
    });

    return Object.entries(stats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.value - a.value); // Sort by value descending for a luxury feel
  }, [filteredData]);
  
  // Identify Top Performer and Top Profile
  const topPerformer = memberStats.length > 0 ? memberStats[0] : null;

  const topProfile = useMemo(() => {
    const profileStats: Record<string, { projects: number, value: number }> = {};
    filteredData.forEach(row => {
      const valStr = row['Value'] || row['Amount'] || "0";
      const numStr = String(valStr).replace(/[^0-9.-]+/g, "");
      const num = parseFloat(numStr) || 0;
      
      let pName = (row['Profile Name'] || 'Unknown').trim();
      if (!pName) pName = 'Unknown';

      if (!profileStats[pName]) profileStats[pName] = { projects: 0, value: 0 };
      profileStats[pName].projects += 1;
      profileStats[pName].value += num;
    });

    const sortedProfiles = Object.entries(profileStats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.value - a.value);

    return sortedProfiles.length > 0 ? sortedProfiles[0] : null;
  }, [filteredData]);

  // Overall Totals
  const totalValue = memberStats.reduce((sum, member) => sum + member.value, 0);

  return (
    <div className="space-y-10 min-h-screen bg-slate-950 pb-12 rounded-[2.5rem] p-4 md:p-8 shadow-2xl shadow-black ring-1 ring-slate-800">
      
      {/* Luxury Filters Bar */}
      <div className="bg-slate-900/80 backdrop-blur-2xl border border-slate-700/80 rounded-3xl p-6 flex flex-wrap justify-between items-center gap-6 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] relative z-50">
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none -z-10">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px]"></div>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 z-10">
          <div className="flex items-center gap-2 mr-2 text-amber-400">
            <Filter className="w-5 h-5 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
            <span className="text-sm font-extrabold uppercase tracking-widest bg-gradient-to-r from-amber-200 to-yellow-500 text-transparent bg-clip-text">Executive Vault</span>
          </div>
          
          <MultiSelectDropdown 
            label="Service Line" 
            options={filterOptions.serviceLines} 
            selected={serviceLineFilter} 
            onChange={setServiceLineFilter} 
          />

          <MultiSelectDropdown 
            label="Team Group" 
            options={filterOptions.assignTeams} 
            selected={teamFilter} 
            onChange={setTeamFilter} 
          />
          
          <MultiSelectDropdown 
            label="Member Name" 
            options={filterOptions.names} 
            selected={nameFilter} 
            onChange={setNameFilter} 
            icon={User}
            searchable={true}
          />
        </div>

        <div className="relative w-full lg:w-96 z-10">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-amber-500/50" />
          </div>
          <input
            type="text"
            placeholder="Search premium portfolio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 text-amber-50 rounded-2xl pl-12 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-400 transition-all placeholder:text-slate-600 shadow-inner text-sm font-medium"
          />
        </div>
      </div>

      {/* Hall of Fame Hero Section */}
      {(topPerformer || topProfile) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
          {/* Top Performer Card */}
          {topPerformer && (
             <motion.div 
               initial={{ opacity: 0, x: -30 }}
               animate={{ opacity: 1, x: 0 }}
               className="relative rounded-[2.5rem] p-[2px] bg-gradient-to-br from-amber-300 via-yellow-600 to-amber-900 shadow-[0_0_60px_-15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_80px_-15px_rgba(245,158,11,0.4)] transition-all duration-500"
             >
                <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
                   <Crown className="w-32 h-32 text-amber-100 rotate-12" />
                </div>
                <div className="bg-slate-950 rounded-[2.4rem] p-8 h-full flex flex-col justify-between relative overflow-hidden backdrop-blur-xl">
                   <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent pointer-events-none"></div>
                   
                   <div>
                     <div className="flex items-center gap-3 mb-6 relative z-10">
                       <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-600 text-slate-900 font-bold text-xs uppercase tracking-widest shadow-lg flex items-center gap-2">
                         <Trophy className="w-4 h-4" /> Top Performer
                       </div>
                     </div>
                     
                     <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-yellow-600 tracking-tight mb-2 relative z-10">
                       {topPerformer.name}
                     </h3>
                     <p className="text-slate-400 font-medium text-lg relative z-10">{topPerformer.projects.length} Elite Deliveries</p>
                   </div>
                   
                   <div className="mt-8 relative z-10">
                      <p className="text-slate-500 uppercase tracking-widest text-xs font-bold mb-1">Generated Revenue</p>
                      <p className="text-4xl font-extrabold text-amber-400 drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                        ${topPerformer.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                   </div>
                </div>
             </motion.div>
          )}

          {/* Top Profile Card */}
          {topProfile && (
             <motion.div 
               initial={{ opacity: 0, x: 30 }}
               animate={{ opacity: 1, x: 0 }}
               className="relative rounded-[2.5rem] p-[2px] bg-gradient-to-br from-slate-300 via-slate-500 to-slate-700 shadow-[0_0_60px_-15px_rgba(148,163,184,0.2)] hover:shadow-[0_0_80px_-15px_rgba(148,163,184,0.3)] transition-all duration-500"
             >
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                   <Gem className="w-32 h-32 text-slate-100 -rotate-12" />
                </div>
                <div className="bg-slate-950 rounded-[2.4rem] p-8 h-full flex flex-col justify-between relative overflow-hidden backdrop-blur-xl">
                   <div className="absolute inset-0 bg-gradient-to-br from-slate-500/10 to-transparent pointer-events-none"></div>
                   
                   <div>
                     <div className="flex items-center gap-3 mb-6 relative z-10">
                       <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-slate-200 to-slate-400 text-slate-900 font-bold text-xs uppercase tracking-widest shadow-lg flex items-center gap-2">
                         <Sparkles className="w-4 h-4" /> Top Profile
                       </div>
                     </div>
                     
                     <h3 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-slate-300 to-slate-500 tracking-tight mb-2 relative z-10">
                       {topProfile.name}
                     </h3>
                     <p className="text-slate-400 font-medium text-lg relative z-10">{topProfile.projects} Associated Projects</p>
                   </div>
                   
                   <div className="mt-8 relative z-10">
                      <p className="text-slate-500 uppercase tracking-widest text-xs font-bold mb-1">Profile Revenue</p>
                      <p className="text-4xl font-extrabold text-slate-200 drop-shadow-[0_0_15px_rgba(226,232,240,0.2)]">
                        ${topProfile.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                   </div>
                </div>
             </motion.div>
          )}
        </div>
      )}

      {/* Overview Stats Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between px-2 gap-4 pt-4 border-t border-slate-800">
         <div>
           <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
             Individual Portfolios
           </h2>
           <p className="text-slate-400 mt-2 font-medium">Detailed breakdown of all active members in this view.</p>
         </div>
         
         <div className="flex items-center gap-8 bg-slate-900/80 px-6 py-4 rounded-2xl border border-slate-800 shadow-inner">
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase tracking-widest text-[10px] font-bold">Total Handover</span>
              <span className="text-white text-xl font-black">{filteredData.length} <span className="text-slate-500 font-medium text-sm">Projects</span></span>
            </div>
            <div className="w-px h-10 bg-slate-700"></div>
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase tracking-widest text-[10px] font-bold">Total Value</span>
              <span className="text-amber-400 text-xl font-black">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
         </div>
      </div>

      {/* Luxury Member Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <AnimatePresence>
          {memberStats.map((member, idx) => (
            <motion.div 
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={`bg-slate-900/60 backdrop-blur-xl border ${idx === 0 ? 'border-amber-500/50 shadow-[0_0_30px_-5px_rgba(245,158,11,0.2)]' : 'border-slate-700/50 shadow-2xl'} rounded-[2rem] overflow-hidden group hover:border-amber-500/80 transition-all duration-500 hover:shadow-[0_0_40px_-10px_rgba(245,158,11,0.25)] flex flex-col h-[500px]`}
            >
              {/* Member Header */}
              <div className={`p-6 pb-5 relative overflow-hidden shrink-0 ${idx === 0 ? 'bg-gradient-to-b from-amber-900/30 to-transparent' : 'bg-gradient-to-b from-slate-800/80 to-transparent'}`}>
                <div className={`absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl transition-all duration-700 -mr-10 -mt-10 pointer-events-none ${idx === 0 ? 'bg-amber-500/20 group-hover:bg-amber-500/40' : 'bg-slate-500/10 group-hover:bg-amber-500/20'}`}></div>
                
                <div className="flex items-start justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-full bg-slate-950 border ${idx === 0 ? 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'border-slate-700/80 shadow-inner'} flex items-center justify-center relative`}>
                       <User className={`w-7 h-7 ${idx === 0 ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-400'} transition-colors`} />
                       {idx === 0 && (
                          <div className="absolute -top-2 -right-2 bg-gradient-to-br from-amber-300 to-amber-600 w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 border-slate-900">
                             <Crown className="w-4 h-4 text-slate-900" />
                          </div>
                       )}
                    </div>
                    <div>
                      <h3 className={`font-bold text-2xl tracking-tight ${idx === 0 ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500' : 'text-white'}`}>{member.name}</h3>
                      <p className={`${idx === 0 ? 'text-amber-500' : 'text-slate-500'} text-xs font-bold uppercase tracking-widest mt-1`}>
                        {idx === 0 ? 'Top Earner' : 'Elite Partner'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 relative z-10">
                   <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80 shadow-inner">
                      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Target className="w-3.5 h-3.5 text-slate-400"/> Delivered</p>
                      <p className="text-white font-black text-xl">{member.projects.length}</p>
                   </div>
                   <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80 shadow-inner">
                      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-amber-500"/> Revenue</p>
                      <p className="text-amber-400 font-black text-xl">${member.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                   </div>
                </div>
              </div>

              {/* Projects List */}
              <div className="px-6 pb-6 pt-2 flex-1 flex flex-col bg-slate-900/40 border-t border-slate-800/50 min-h-0 relative">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-3 shrink-0">
                  Project Portfolio
                  <div className="h-[2px] rounded-full bg-slate-800 flex-1"></div>
                </h4>
                
                <div className="space-y-3 flex-1 overflow-y-auto pr-3 custom-scrollbar min-h-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_5%,black_90%,transparent_100%)] pb-4 pt-1">
                  {member.projects.map((proj, i) => (
                    <div key={i} className="group/item flex justify-between items-center p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 hover:bg-slate-800 hover:border-amber-500/40 transition-all duration-300 shadow-sm relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/5 to-transparent -translate-x-full group-hover/item:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                      <div className="flex flex-col overflow-hidden mr-4 relative z-10">
                         <span className="font-bold text-slate-200 truncate group-hover/item:text-white transition-colors">{proj['Client name'] || 'Unknown Client'}</span>
                         <span className="text-[11px] text-slate-400 truncate mt-1 font-medium bg-slate-900/80 px-2 py-0.5 rounded-md inline-block w-fit border border-slate-700/50">
                           {proj['Profile Name']}
                         </span>
                      </div>
                      <div className="font-black text-amber-400 whitespace-nowrap bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 shadow-inner relative z-10">
                         {proj['Value'] || proj['Amount']}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {memberStats.length === 0 && (
        <div className="py-24 text-center">
           <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-6 border border-slate-700 shadow-inner">
              <CheckCircle2 className="w-10 h-10 text-slate-600" />
           </div>
           <h3 className="text-2xl font-black text-white mb-3 tracking-tight">No Deliveries Found</h3>
           <p className="text-slate-400 font-medium">Try adjusting your executive filter vault to discover more projects.</p>
        </div>
      )}

      {/* Add Custom Scrollbar Styles for the Lists */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.4);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(245, 158, 11, 0.2);
          border-radius: 10px;
          border: 1px solid rgba(15, 23, 42, 0.8);
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background: rgba(245, 158, 11, 0.5);
        }
      `}} />
    </div>
  );
}
