'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  XCircle,
  Search,
  ChevronRight,
  RotateCcw,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  User
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, collectionGroup, doc, serverTimestamp } from 'firebase/firestore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface ProjectDashboardProps {
  onStartNew?: () => void;
  onSelectProject?: (id: string) => void;
  viewMode?: 'analytics' | 'requests';
}

const MOCK_ANALYTICS_DATA = [
  { name: 'Mon', requests: 45, approved: 32 },
  { name: 'Tue', requests: 52, approved: 38 },
  { name: 'Wed', requests: 48, approved: 35 },
  { name: 'Thu', requests: 61, approved: 42 },
  { name: 'Fri', requests: 55, approved: 39 },
  { name: 'Sat', requests: 32, approved: 21 },
  { name: 'Sun', requests: 28, approved: 18 },
];

type RequestStatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected' | 'Processing';

export function ProjectDashboard({ viewMode = 'analytics' }: ProjectDashboardProps) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('All');
  
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [remarks, setRemarks] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'users');
  }, [db]);
  const { data: allUsers } = useCollection(usersQuery);

  const requestsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collectionGroup(db, 'requests');
  }, [db]);
  const { data: allRequests } = useCollection(requestsQuery);

  const filteredRequests = allRequests?.filter(req => {
    if (statusFilter === 'All') return true;
    return req.status === statusFilter;
  }) || [];

  const stats = {
    totalUsers: allUsers?.length || 0,
    totalRequests: allRequests?.length || 0,
    pendingRequests: allRequests?.filter(r => r.status === 'Pending').length || 0,
    approvedRequests: allRequests?.filter(r => r.status === 'Approved').length || 0,
    rejectedRequests: allRequests?.filter(r => r.status === 'Rejected').length || 0,
    processingRequests: allRequests?.filter(r => r.status === 'Processing').length || 0,
  };

  const municipalKPIs = [
    { label: 'TOTAL USERS', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50/50' },
    { label: 'TOTAL REQUESTS', value: stats.totalRequests, icon: FileText, color: 'text-indigo-500', bg: 'bg-indigo-50/50' },
    { label: 'PENDING', value: stats.pendingRequests, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50/50' },
    { label: 'APPROVED', value: stats.approvedRequests, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50/50' },
    { label: 'REJECTED', value: stats.rejectedRequests, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50/50' },
  ];

  const handleUpdateStatus = (req: any, newStatus: string) => {
    if (!db) return;
    const requestRef = doc(db, 'users', req.userId, 'requests', req.id);
    updateDocumentNonBlocking(requestRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    toast({
      title: "Status Updated",
      description: `Request marked as ${newStatus}.`,
    });
  };

  const handleOpenRemarks = (req: any) => {
    setSelectedRequest(req);
    setRemarks(req.remarks || '');
    setIsRemarksOpen(true);
  };

  const handleSaveRemarks = () => {
    if (!db || !selectedRequest) return;
    setIsUpdating(true);
    const requestRef = doc(db, 'users', selectedRequest.userId, 'requests', selectedRequest.id);
    updateDocumentNonBlocking(requestRef, {
      remarks: remarks,
      updatedAt: serverTimestamp()
    });
    
    setTimeout(() => {
      setIsUpdating(false);
      setIsRemarksOpen(false);
      toast({
        title: "Remarks Saved",
        description: "Official personnel feedback updated.",
      });
    }, 500);
  };

  if (viewMode === 'requests') {
    return (
      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-700">
        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-10 pb-0 flex flex-col space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-3xl font-black text-[#0F172A] tracking-tighter">Service Requests</CardTitle>
                  <CardDescription className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mt-2">Real-time Citizen Submissions</CardDescription>
                </div>
                <div className="relative w-full md:w-64 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search requests..." 
                    className="w-full bg-muted/30 border-none rounded-xl py-3 pl-10 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                  />
                </div>
              </div>

              <nav className="flex items-center gap-1 p-1.5 bg-muted/30 rounded-2xl w-fit">
                {(['All', 'Pending', 'Processing', 'Approved', 'Rejected'] as RequestStatusFilter[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                      statusFilter === status 
                        ? "bg-white text-[#0F172A] shadow-sm" 
                        : "text-muted-foreground/60 hover:text-[#0F172A] hover:bg-white/50"
                    )}
                  >
                    {status}
                    <span className="ml-2 opacity-40">
                      {status === 'All' ? stats.totalRequests : 
                       status === 'Pending' ? stats.pendingRequests : 
                       status === 'Processing' ? stats.processingRequests :
                       status === 'Approved' ? stats.approvedRequests : 
                       stats.rejectedRequests}
                    </span>
                  </button>
                ))}
              </nav>
            </CardHeader>
            <CardContent className="p-0 pt-6">
              <div className="divide-y divide-border/5">
                {filteredRequests.length === 0 ? (
                  <div className="p-24 text-center">
                    <AlertCircle className="w-12 h-12 text-muted-foreground/10 mx-auto mb-4" />
                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">No {statusFilter.toLowerCase()} requests found</p>
                  </div>
                ) : (
                  filteredRequests.map((req) => (
                    <div key={req.id} className="px-10 py-10 hover:bg-muted/30 transition-all flex items-center justify-between group cursor-default">
                      <div className="flex items-center gap-8">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center border border-border/10 transition-transform group-hover:scale-105",
                          req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                          req.status === 'Processing' ? 'bg-blue-50 text-blue-600' :
                          req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                          'bg-rose-50 text-rose-600'
                        )}>
                          {req.status === 'Pending' ? <Clock className="w-7 h-7" /> : 
                           req.status === 'Processing' ? <RotateCcw className="w-7 h-7" /> :
                           req.status === 'Approved' ? <CheckCircle2 className="w-7 h-7" /> : 
                           <XCircle className="w-7 h-7" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h4 className="text-xl font-black text-[#0F172A] tracking-tight">{req.type}</h4>
                            <Badge className={cn(
                              "border-none text-[8px] font-black px-3 py-0.5 rounded-full uppercase tracking-widest",
                              req.status === 'Pending' ? 'bg-[#FEF3C7] text-[#92400E]' : 
                              req.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                              req.status === 'Approved' ? 'bg-[#D1FAE5] text-[#065F46]' : 
                              'bg-[#FEE2E2] text-[#991B1B]'
                            )}>
                              {req.status}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.2em] opacity-60 mt-1">{req.subject}</p>
                          {req.remarks && (
                            <p className="text-[10px] text-[#0F172A]/40 font-bold mt-2 italic flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" /> "{req.remarks}"
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-12 h-12 rounded-xl bg-white shadow-sm hover:bg-emerald-50 text-emerald-600 border border-emerald-100"
                          onClick={() => handleUpdateStatus(req, 'Approved')}
                        >
                          <ThumbsUp className="w-5 h-5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-12 h-12 rounded-xl bg-white shadow-sm hover:bg-rose-50 text-rose-600 border border-rose-100"
                          onClick={() => handleUpdateStatus(req, 'Rejected')}
                        >
                          <ThumbsDown className="w-5 h-5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-12 h-12 rounded-xl bg-white shadow-sm hover:bg-blue-50 text-blue-600 border border-blue-100"
                          onClick={() => handleUpdateStatus(req, 'Processing')}
                        >
                          <RotateCcw className="w-5 h-5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-12 h-12 rounded-xl bg-white shadow-sm hover:bg-muted text-primary border border-border/40"
                          onClick={() => handleOpenRemarks(req)}
                        >
                          <MessageSquare className="w-5 h-5" />
                        </Button>
                        <ChevronRight className="w-5 h-5 text-muted-foreground/20 ml-4" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] p-10">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black text-[#0F172A] tracking-tighter uppercase">Personnel Remarks</DialogTitle>
              <DialogDescription className="font-medium">Provide official feedback for this municipal request.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-6">
              <div className="space-y-3">
                <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest bg-muted/50 py-1 px-4">{selectedRequest?.type}</Badge>
                <Textarea 
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter remarks here..."
                  className="min-h-[150px] rounded-2xl border-border/40 p-6 font-medium text-lg leading-relaxed"
                />
              </div>
              <DialogFooter>
                <Button onClick={handleSaveRemarks} className="w-full bg-primary text-white font-black py-7 rounded-2xl uppercase tracking-widest text-xs shadow-2xl shadow-primary/30" disabled={isUpdating}>
                  {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Remarks to Ledger"}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-in fade-in duration-700">
      {/* KPI Section - Premium High Fidelity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {municipalKPIs.map((kpi, i) => (
          <Card key={i} className="border-none shadow-[0_15px_45px_-15px_rgba(0,0,0,0.06)] bg-white rounded-[2.5rem] p-10 flex flex-col justify-between min-h-[260px] transition-all hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.08)] group">
            <div className="flex items-center gap-4">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm", kpi.bg)}>
                <kpi.icon className={cn("w-6 h-6", kpi.color)} />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.3em] leading-none">LIVE</span>
              </div>
            </div>
            <div className="mt-auto">
              <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.25em] mb-3">{kpi.label}</p>
              <h3 className="text-6xl font-black text-[#0F172A] tracking-tighter leading-none">{kpi.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      {/* Analytics Section - Premium High Fidelity */}
      <Card className="border-none shadow-[0_25px_70px_-20px_rgba(0,0,0,0.1)] bg-white overflow-hidden rounded-[3.5rem]">
        <CardHeader className="p-16 pb-0">
          <CardTitle className="text-5xl font-black text-[#0F172A] tracking-tighter leading-none">Municipal Analytics</CardTitle>
          <CardDescription className="text-[11px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] mt-5">WEEKLY PROCESSING VOLUME</CardDescription>
        </CardHeader>
        <CardContent className="p-16 pt-20">
          <div className="h-[480px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_ANALYTICS_DATA} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" opacity={0.4} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 13, fontWeight: 900, fill: '#94A3B8' }} 
                  dy={25}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }} 
                  contentStyle={{ borderRadius: '28px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '24px', fontWeight: 'bold' }}
                />
                <Bar dataKey="requests" fill="#0F172A" radius={[10, 10, 0, 0]} barSize={60} />
                <Bar dataKey="approved" fill="#22C55E" radius={[10, 10, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
