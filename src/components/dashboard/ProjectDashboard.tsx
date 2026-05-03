'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend as RechartsLegend
} from 'recharts';
import { 
  FileText, Users, Clock, CheckCircle2, 
  MapPin, Settings, LayoutDashboard, 
  Calendar, Shield, ChevronRight, 
  Smile, ClipboardList, Zap, Layers, Info,
  Check, X, RotateCcw, MessageSquare, Loader2,
  ShieldCheck, FileBadge, BarChart3, Activity,
  Globe, HardDrive
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collectionGroup, doc, serverTimestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

const BUDGET_DATA = [
  { name: 'BUDGET STATUS', value: 65, color: '#1E5A8E' },
  { name: 'ALLOCATED', value: 20, color: '#4FB0AE' },
  { name: 'PROGRESS', value: 15, color: '#BDE4E4' },
];

const DEMAND_TRENDS = [
  { month: 'Jan', requests: 400, apps: 240 },
  { month: 'Feb', requests: 300, apps: 139 },
  { month: 'Mar', requests: 200, apps: 980 },
  { month: 'Apr', requests: 278, apps: 390 },
  { month: 'May', requests: 189, apps: 480 },
  { month: 'Jun', requests: 239, apps: 380 },
];

const APPLICATION_TYPES = [
  "Business Permit Application",
  "Birth Certificate Request",
  "Marriage Certificate Request",
  "Death Certificate Request",
  "Building Permit Application",
  "Community Tax Certificate (Cedula)",
  "Zoning Clearance",
  "Occupational/Working Permit",
  "Health/Sanitary Permit",
  "Senior Citizen ID Application",
  "PWD ID Application",
  "Solo Parent ID Application",
  "Mayor's Clearance",
  "Locational Clearance",
  "Transfer of Tax Declaration",
  "Fire Safety Inspection Certificate",
  "Tricycle Operator's Permit (MTOP)",
  "Special Use Permit"
];

const REQUEST_TYPES = [
  "Property Tax Inquiry",
  "Waste Management Feedback",
  "Infrastructure Report",
  "Burial/Financial Assistance (AICS)",
  "General Feedback & Inquiries"
];

export function ProjectDashboard({ viewMode = 'analytics' }: { viewMode?: 'analytics' | 'requests' | 'applications' }) {
  const db = useFirestore();
  const { toast } = useToast();
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [selectedRequestPath, setSelectedRequestPath] = useState<string | null>(null);
  const [remarks, setRemarks] = useState('');

  const allRequestsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collectionGroup(db, 'requests');
  }, [db]);

  const { data: rawRequests, isLoading: isRequestsLoading } = useCollection(allRequestsQuery);

  const filteredRequests = rawRequests?.filter(req => {
    if (viewMode === 'applications') {
      return APPLICATION_TYPES.includes(req.type);
    } else if (viewMode === 'requests') {
      return REQUEST_TYPES.includes(req.type);
    }
    return true;
  });

  const handleUpdateStatus = (request: any, newStatus: string) => {
    if (!db) return;
    const path = `/users/${request.userId}/requests/${request.id}`;
    const docRef = doc(db, path);
    
    updateDocumentNonBlocking(docRef, { 
      status: newStatus, 
      updatedAt: serverTimestamp() 
    });

    toast({
      title: "Status Updated",
      description: `Entry ${request.id} is now ${newStatus}.`,
    });
  };

  const handleOpenRemarks = (request: any) => {
    setSelectedRequestId(request.id);
    setSelectedRequestPath(`/users/${request.userId}/requests/${request.id}`);
    setRemarks(request.remarks || '');
    setIsRemarksOpen(true);
  };

  const handleSaveRemarks = () => {
    if (!db || !selectedRequestPath) return;
    const docRef = doc(db, selectedRequestPath);
    updateDocumentNonBlocking(docRef, { 
      remarks: remarks,
      updatedAt: serverTimestamp()
    });
    setIsRemarksOpen(false);
    toast({
      title: "Remarks Saved",
      description: "Personnel feedback has been added.",
    });
  };

  if (viewMode === 'requests' || viewMode === 'applications') {
    return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">
              {viewMode === 'applications' ? 'Permit Ledger' : 'Citizen Tracker'}
            </h1>
            <p className="text-muted-foreground font-bold uppercase tracking-[0.3em] text-[8px] md:text-[10px] opacity-40">
              Authorized Operational Sync
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-1.5 border-[#1E5A8E]/10 bg-white text-[#1E5A8E] font-black text-[9px] md:text-[10px] uppercase tracking-widest rounded-full shadow-sm">
            {filteredRequests?.length || 0} ENTRIES
          </Badge>
        </div>

        <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-white">
          <CardContent className="p-0">
            {isRequestsLoading ? (
              <div className="flex flex-col items-center justify-center p-20 md:p-32 gap-6">
                <Loader2 className="h-10 w-10 animate-spin text-[#1E5A8E] opacity-20" />
                <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Accessing Ledger...</p>
              </div>
            ) : !filteredRequests || filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-20 md:p-32 gap-6 md:gap-8">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-50 rounded-full flex items-center justify-center">
                  <FileText className="h-8 w-8 md:h-10 md:w-10 text-gray-200" />
                </div>
                <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">No entries pending</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredRequests.map((req) => (
                  <div key={req.id} className="p-6 md:p-10 hover:bg-gray-50/50 transition-all group flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 md:gap-8">
                      <div className={cn(
                        "w-12 h-12 md:w-16 md:h-16 shrink-0 rounded-[1rem] md:rounded-[1.25rem] flex items-center justify-center border shadow-inner transition-transform duration-500 group-hover:scale-105",
                        req.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                        req.status === 'Processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        'bg-rose-50 text-rose-600 border-rose-100'
                      )}>
                        {viewMode === 'applications' ? <ClipboardList className="w-6 h-6 md:w-8 md:h-8" /> : <Info className="w-6 h-6 md:w-8 md:h-8" />}
                      </div>
                      <div className="space-y-1.5 md:space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 md:gap-4">
                          <h4 className="text-xl md:text-3xl font-black text-[#1E5A8E] tracking-tight leading-tight truncate">{req.type}</h4>
                          <Badge className={cn(
                            "border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
                            req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 
                            req.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                            req.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                            'bg-rose-100 text-rose-700'
                          )}>
                            {req.status}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] md:text-[12px] text-gray-400 font-black uppercase tracking-widest truncate">
                            Resident: <span className="text-gray-800 font-extrabold">{req.requesterName || req.userEmail || 'Resident Node'}</span>
                          </p>
                          <p className="text-[9px] md:text-[11px] text-gray-400 font-bold uppercase tracking-tight truncate">
                            Subject: <span className="text-gray-600 font-black">{req.subject}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:gap-3 opacity-100 xl:opacity-0 group-hover:opacity-100 transition-all xl:translate-x-4 group-hover:translate-x-0">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-9 md:h-10 text-emerald-600 hover:bg-emerald-50 font-black text-[8px] md:text-[9px] uppercase tracking-widest px-3 md:px-5 rounded-xl border border-emerald-100 md:border-none"
                        onClick={() => handleUpdateStatus(req, 'Approved')}
                      >
                        <Check className="w-3 h-3 mr-1.5" /> Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-9 md:h-10 text-blue-600 hover:bg-blue-50 font-black text-[8px] md:text-[9px] uppercase tracking-widest px-3 md:px-5 rounded-xl border border-blue-100 md:border-none"
                        onClick={() => handleUpdateStatus(req, 'Processing')}
                      >
                        <RotateCcw className="w-3 h-3 mr-1.5" /> Process
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-9 md:h-10 text-rose-600 hover:bg-rose-50 font-black text-[8px] md:text-[9px] uppercase tracking-widest px-3 md:px-5 rounded-xl border border-rose-100 md:border-none"
                        onClick={() => handleUpdateStatus(req, 'Rejected')}
                      >
                        <X className="w-3 h-3 mr-1.5" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-9 md:h-10 text-gray-400 hover:bg-gray-100 font-black text-[8px] md:text-[9px] uppercase tracking-widest px-3 md:px-5 rounded-xl border border-gray-100 md:border-none"
                        onClick={() => handleOpenRemarks(req)}
                      >
                        <MessageSquare className="w-3 h-3 mr-1.5" /> Remarks
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[450px] rounded-[2rem] md:rounded-[3rem] p-6 md:p-10">
            <DialogHeader>
              <DialogTitle className="text-xl md:text-2xl font-black text-[#1E5A8E] tracking-tighter uppercase">Authorized Remarks</DialogTitle>
              <DialogDescription className="font-medium text-gray-500 text-sm">Update the resident on their current status node.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-4 md:pt-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Personnel Message</Label>
                <Input 
                  value={remarks} 
                  onChange={(e) => setRemarks(e.target.value)} 
                  placeholder="Enter official feedback..."
                  className="h-12 md:h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10"
                />
              </div>
            </div>
            <DialogFooter className="mt-6 md:mt-8">
              <Button onClick={handleSaveRemarks} className="w-full bg-[#1E5A8E] text-white font-black py-6 md:py-7 rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-[#1E5A8E]/20">
                Update Remarks
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Overview</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Row 1: Left - Budget Status (Tall Card) */}
        <div className="lg:col-span-4 h-full">
          <Card className="dashboard-card h-full rounded-[2.5rem] bg-white border-none shadow-sm flex flex-col">
            <CardHeader className="p-10 pb-0">
              <CardTitle className="text-xl font-black text-[#0F172A] tracking-tight">Budget Status</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-10 pt-4">
              <div className="h-[250px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={BUDGET_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      startAngle={90}
                      endAngle={450}
                    >
                      {BUDGET_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-5xl font-black text-[#1E5A8E] leading-none">65%</span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-[0.2em] mt-2">allocated</span>
                </div>
              </div>
              <div className="flex flex-col gap-4 w-full mt-12 px-2">
                {BUDGET_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: item.color }} />
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest truncate">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 1: Right Side (2 top cards + 1 large bottom card) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Resident Satisfaction Card */}
            <Card className="bg-[#1E5A8E] text-white border-none rounded-[2.5rem] p-8 md:p-10 flex flex-col justify-between shadow-xl min-h-[220px]">
              <h3 className="text-lg font-black tracking-tight opacity-90">Resident Satisfaction</h3>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full border-4 border-white/20 flex items-center justify-center shrink-0">
                  <Smile className="w-10 h-10 text-white" />
                </div>
                <span className="text-6xl font-black tracking-tighter">92%</span>
              </div>
            </Card>
            
            {/* Active Applications Card */}
            <Card className="bg-[#22C55E] text-white border-none rounded-[2.5rem] p-8 md:p-10 flex flex-col justify-between shadow-xl min-h-[220px]">
              <h3 className="text-lg font-black tracking-tight opacity-90">Active Applications</h3>
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                  <ClipboardList className="w-10 h-10 text-white" />
                </div>
                <span className="text-6xl font-black tracking-tighter">14</span>
              </div>
            </Card>
          </div>

          {/* Map/Projects Large Card */}
          <div className="flex-1 min-h-[400px]">
            <Card className="dashboard-card h-full overflow-hidden rounded-[3rem] bg-white border border-gray-50 shadow-sm relative">
              <div className="absolute inset-0 bg-[#F4F7F9]" />
              <div className="absolute inset-10 border-2 border-dashed border-[#1E5A8E]/10 rounded-[3rem] flex items-center justify-center">
                <div className="z-10 bg-white shadow-2xl rounded-full px-10 py-5 flex items-center gap-4 border border-gray-100 hover:scale-105 transition-transform cursor-default">
                  <div className="w-10 h-10 rounded-full bg-[#1E5A8E] flex items-center justify-center text-white shadow-lg">
                    <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-[#1E5A8E]">Live Projects</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary Data Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        <div className="lg:col-span-8">
          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-10 space-y-8">
             <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-black text-[#1E5A8E] tracking-tight">Civic Demand Trends</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">6-Month Operational Volume</p>
                </div>
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#1E5A8E]" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Requests</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#4FB0AE]" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Permits</span>
                   </div>
                </div>
             </div>
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={DEMAND_TRENDS}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}} />
                      <RechartsTooltip 
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)'}}
                        itemStyle={{fontWeight: 800, fontSize: '10px', textTransform: 'uppercase'}}
                      />
                      <Line type="monotone" dataKey="requests" stroke="#1E5A8E" strokeWidth={4} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6}} />
                      <Line type="monotone" dataKey="apps" stroke="#4FB0AE" strokeWidth={4} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6}} />
                   </LineChart>
                </ResponsiveContainer>
             </div>
          </Card>
        </div>
        <div className="lg:col-span-4 space-y-8">
           <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8 space-y-6">
              <h3 className="text-sm font-black text-[#1E5A8E] uppercase tracking-widest">Departmental Hubs</h3>
              <div className="space-y-4">
                 {[
                   { name: 'Civil Registry', status: 'Optimal', icon: ShieldCheck, color: 'emerald' },
                   { name: 'Finance/Treasury', status: 'Optimal', icon: ShieldCheck, color: 'emerald' },
                   { name: 'Public Safety', status: 'Syncing', icon: RotateCcw, color: 'blue' },
                 ].map((dept, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-gray-100/50">
                       <div className="flex items-center gap-3">
                          <dept.icon className={cn("w-4 h-4", dept.color === 'emerald' ? 'text-emerald-500' : 'text-blue-500')} />
                          <span className="text-[10px] font-black text-gray-800 uppercase tracking-tight">{dept.name}</span>
                       </div>
                       <Badge className={cn(
                         "text-[8px] font-black uppercase tracking-widest border-none",
                         dept.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                       )}>
                         {dept.status}
                       </Badge>
                    </div>
                 ))}
              </div>
           </Card>
           <Card className="border-none shadow-xl rounded-[2.5rem] bg-[#F8FAFC] p-8 flex items-center gap-6 group hover:bg-[#1E5A8E] transition-all cursor-pointer">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center group-hover:bg-white/10">
                 <Globe className="w-6 h-6 text-[#1E5A8E] group-hover:text-white" />
              </div>
              <div>
                 <h4 className="text-sm font-black text-[#1E5A8E] group-hover:text-white uppercase tracking-widest transition-colors">Global Node</h4>
                 <p className="text-[9px] font-bold text-gray-400 group-hover:text-white/60 uppercase tracking-widest transition-colors">Unified Municipal Sync</p>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
