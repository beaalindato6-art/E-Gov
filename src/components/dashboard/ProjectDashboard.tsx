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
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50/50' },
    { label: 'Submissions', value: stats.totalRequests, icon: FileText, color: 'text-indigo-500', bg: 'bg-indigo-50/50' },
    { label: 'Pending', value: stats.pendingRequests, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50/50' },
    { label: 'Approved', value: stats.approvedRequests, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50/50' },
    { label: 'Rejected', value: stats.rejectedRequests, icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50/50' },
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
        description: "Personnel feedback updated.",
      });
    }, 500);
  };

  if (viewMode === 'requests') {
    return (
      <div className="space-y-12 animate-in fade-in duration-700">
        <div className="space-y-8">
          <Card className="border-none shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-12 pb-0 flex flex-col space-y-10">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl font-black text-[#0F172A] tracking-tighter">Request Ledger</CardTitle>
                  <CardDescription className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.3em] mt-3">Personnel Review Mode</CardDescription>
                </div>
                <div className="relative w-72 group">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30" />
                  <input 
                    type="text" 
                    placeholder="Search ID or subject..." 
                    className="w-full bg-muted/30 border-none rounded-2xl py-4 pl-12 pr-6 text-xs font-black focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-1.5 bg-muted/20 rounded-2xl w-fit">
                {(['All', 'Pending', 'Processing', 'Approved', 'Rejected'] as RequestStatusFilter[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "px-8 py-3 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all",
                      statusFilter === status 
                        ? "bg-white text-[#0F172A] shadow-sm" 
                        : "text-muted-foreground/50 hover:text-[#0F172A]"
                    )}
                  >
                    {status}
                    <span className="ml-3 opacity-20">
                      {status === 'All' ? stats.totalRequests : 
                       status === 'Pending' ? stats.pendingRequests : 
                       status === 'Processing' ? stats.processingRequests :
                       status === 'Approved' ? stats.approvedRequests : 
                       stats.rejectedRequests}
                    </span>
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="p-0 mt-10">
              <div className="divide-y divide-border/5">
                {filteredRequests.length === 0 ? (
                  <div className="p-32 text-center">
                    <AlertCircle className="w-10 h-10 text-muted-foreground/10 mx-auto mb-6" />
                    <p className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">Zero active matches found</p>
                  </div>
                ) : (
                  filteredRequests.map((req) => (
                    <div key={req.id} className="px-12 py-12 hover:bg-muted/10 transition-all flex items-center justify-between group">
                      <div className="flex items-center gap-10">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center border border-border/10",
                          req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                          req.status === 'Processing' ? 'bg-blue-50 text-blue-600' :
                          req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                          'bg-rose-50 text-rose-600'
                        )}>
                          {req.status === 'Pending' ? <Clock className="w-6 h-6" /> : 
                           req.status === 'Processing' ? <RotateCcw className="w-6 h-6" /> :
                           req.status === 'Approved' ? <CheckCircle2 className="w-6 h-6" /> : 
                           <XCircle className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-4">
                            <h4 className="text-xl font-black text-[#0F172A] tracking-tighter">{req.type}</h4>
                            <Badge className={cn(
                              "border-none text-[8px] font-black px-4 py-1 rounded-full uppercase tracking-widest",
                              req.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 
                              req.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                              req.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 
                              'bg-rose-100 text-rose-800'
                            )}>
                              {req.status}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground/50 font-black uppercase tracking-[0.2em] mt-2">{req.subject}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-11 h-11 rounded-xl bg-white shadow-sm hover:bg-emerald-50 text-emerald-600 border border-emerald-50"
                          onClick={() => handleUpdateStatus(req, 'Approved')}
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-11 h-11 rounded-xl bg-white shadow-sm hover:bg-rose-50 text-rose-600 border border-rose-50"
                          onClick={() => handleUpdateStatus(req, 'Rejected')}
                        >
                          <ThumbsDown className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-11 h-11 rounded-xl bg-white shadow-sm hover:bg-blue-50 text-blue-600 border border-blue-50"
                          onClick={() => handleUpdateStatus(req, 'Processing')}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="w-11 h-11 rounded-xl bg-white shadow-sm hover:bg-muted text-primary border border-border/10"
                          onClick={() => handleOpenRemarks(req)}
                        >
                          <MessageSquare className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[480px] rounded-[2.5rem] p-12">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black text-[#0F172A] tracking-tighter uppercase">Remarks</DialogTitle>
              <DialogDescription className="font-bold text-muted-foreground/40 text-[10px] uppercase tracking-widest mt-2">Personnel Feedback Node</DialogDescription>
            </DialogHeader>
            <div className="space-y-8 pt-8">
              <Textarea 
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter official remarks..."
                className="min-h-[160px] rounded-[1.5rem] border-none bg-muted/30 p-8 font-black text-lg leading-relaxed focus:ring-2 focus:ring-primary/10"
              />
              <Button onClick={handleSaveRemarks} className="w-full bg-[#0F172A] text-white font-black py-8 rounded-[1.5rem] uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-primary/20" disabled={isUpdating}>
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit to Ledger"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {municipalKPIs.map((kpi, i) => (
          <Card key={i} className="border-none shadow-[0_15px_40px_-15px_rgba(0,0,0,0.04)] bg-white rounded-[2.5rem] p-10 flex flex-col justify-between min-h-[220px] transition-all hover:shadow-[0_25px_50px_-15px_rgba(0,0,0,0.06)] group">
            <div className="flex justify-between items-start">
              <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm", kpi.bg)}>
                <kpi.icon className={cn("w-5 h-5", kpi.color)} />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-muted/20 rounded-full">
                <div className="w-1 h-1 rounded-full bg-secondary animate-pulse" />
                <span className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest">LIVE</span>
              </div>
            </div>
            <div>
              <p className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.3em] mb-4">{kpi.label}</p>
              <h3 className="text-5xl font-black text-[#0F172A] tracking-tighter leading-none">{kpi.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-[0_30px_80px_-20px_rgba(0,0,0,0.08)] bg-white overflow-hidden rounded-[3rem]">
        <CardHeader className="p-16 pb-0">
          <CardTitle className="text-4xl font-black text-[#0F172A] tracking-tighter">Municipal Analytics</CardTitle>
          <CardDescription className="text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.4em] mt-4">Volume Distribution</CardDescription>
        </CardHeader>
        <CardContent className="p-16 pt-24">
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_ANALYTICS_DATA} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 900, fill: '#CBD5E1', letterSpacing: '0.1em' }} 
                  dy={20}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }} 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -12px rgba(0,0,0,0.1)', padding: '20px', fontWeight: 'bold', fontSize: '10px' }}
                />
                <Bar dataKey="requests" fill="#0F172A" radius={[8, 8, 0, 0]} barSize={50} />
                <Bar dataKey="approved" fill="#22C55E" radius={[8, 8, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
