'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  FileText, Users, Clock, CheckCircle2, AlertCircle, XCircle, Search, 
  ChevronRight, RotateCcw, MessageSquare, ThumbsUp, ThumbsDown, Loader2 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, collectionGroup, doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ANALYTICS_DATA = [
  { name: 'Mon', applications: 4000, processing: 2400 },
  { name: 'Tue', applications: 3000, processing: 1398 },
  { name: 'Wed', applications: 2000, processing: 9800 },
  { name: 'Thu', applications: 2780, processing: 3908 },
  { name: 'Fri', applications: 1890, processing: 4800 },
  { name: 'Sat', applications: 2390, processing: 3800 },
  { name: 'Sun', applications: 3490, processing: 4300 },
];

type RequestStatusFilter = 'All' | 'Pending' | 'Approved' | 'Rejected' | 'Processing';

export function ProjectDashboard({ viewMode = 'analytics' }: { viewMode?: 'analytics' | 'requests' }) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('All');
  
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [remarks, setRemarks] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const requestsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collectionGroup(db, 'requests');
  }, [db]);
  const { data: allRequests } = useCollection(requestsQuery);

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'users');
  }, [db]);
  const { data: allUsers } = useCollection(usersQuery);

  const stats = [
    { label: 'Total Users', value: allUsers?.length || 0, icon: Users, color: 'text-primary', bg: 'bg-primary/5' },
    { label: 'Total Requests', value: allRequests?.length || 0, icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Pending Approval', value: allRequests?.filter(r => r.status === 'Pending').length || 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Verified Approved', value: allRequests?.filter(r => r.status === 'Approved').length || 0, icon: CheckCircle2, color: 'text-secondary', bg: 'bg-secondary/5' },
  ];

  const filteredRequests = allRequests?.filter(req => {
    if (statusFilter === 'All') return true;
    return req.status === statusFilter;
  }) || [];

  const handleUpdateStatus = (req: any, newStatus: string) => {
    if (!db) return;
    const requestRef = doc(db, 'users', req.userId, 'requests', req.id);
    updateDocumentNonBlocking(requestRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    toast({ title: "Status Updated", description: `Request marked as ${newStatus}.` });
  };

  if (viewMode === 'requests') {
    return (
      <div className="space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">Request Ledger</h1>
            <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em] mt-2">Personnel Review Mode</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30" />
                <input 
                  type="text" 
                  placeholder="Filter by subject..." 
                  className="bg-white border border-border/10 shadow-sm rounded-2xl py-4 pl-14 pr-8 text-xs font-black w-80 focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/30"
                />
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 bg-muted/30 rounded-[2rem] w-fit mb-12">
          {(['All', 'Pending', 'Processing', 'Approved', 'Rejected'] as RequestStatusFilter[]).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-10 py-4 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all",
                statusFilter === status 
                  ? "bg-[#0F172A] text-white shadow-xl shadow-primary/20" 
                  : "text-muted-foreground/40 hover:text-foreground"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {filteredRequests.map((req) => (
            <Card key={req.id} className="border-none shadow-[0_10px_40px_-15px_rgba(0,0,0,0.06)] hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)] transition-all bg-white rounded-[2.5rem] group">
              <CardContent className="p-10 flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center border border-border/5",
                    req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                    req.status === 'Processing' ? 'bg-blue-50 text-blue-600' :
                    req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                    'bg-rose-50 text-rose-600'
                  )}>
                    {req.status === 'Pending' ? <Clock className="w-8 h-8" /> : 
                     req.status === 'Processing' ? <RotateCcw className="w-8 h-8" /> :
                     req.status === 'Approved' ? <CheckCircle2 className="w-8 h-8" /> : 
                     <XCircle className="w-8 h-8" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-4">
                      <h4 className="text-2xl font-black text-[#0F172A] tracking-tighter">{req.type}</h4>
                      <Badge className={cn(
                        "border-none text-[9px] font-black px-5 py-2 rounded-full uppercase tracking-widest shadow-sm",
                        req.status === 'Pending' ? 'bg-[#FEF3C7] text-[#92400E]' : 
                        req.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                        req.status === 'Approved' ? 'bg-[#D1FAE5] text-[#065F46]' : 
                        'bg-[#FEE2E2] text-[#991B1B]'
                      )}>
                        {req.status}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1 opacity-40">{req.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="icon" className="w-14 h-14 rounded-2xl bg-muted/20 hover:bg-emerald-50 hover:text-emerald-600" onClick={() => handleUpdateStatus(req, 'Approved')}><ThumbsUp className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="w-14 h-14 rounded-2xl bg-muted/20 hover:bg-rose-50 hover:text-rose-600" onClick={() => handleUpdateStatus(req, 'Rejected')}><ThumbsDown className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="w-14 h-14 rounded-2xl bg-muted/20 hover:bg-blue-50 hover:text-blue-600" onClick={() => handleUpdateStatus(req, 'Processing')}><RotateCcw className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="w-14 h-14 rounded-2xl bg-muted/20 hover:bg-[#0F172A] hover:text-white" onClick={() => { setSelectedRequest(req); setRemarks(req.remarks || ''); setIsRemarksOpen(true); }}><MessageSquare className="w-5 h-5" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-[3rem] p-12">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black tracking-tighter uppercase text-[#0F172A]">Remarks</DialogTitle>
              <DialogDescription className="font-black text-[10px] uppercase tracking-[0.3em] opacity-30 mt-2">Add Personnel Feedback to Request</DialogDescription>
            </DialogHeader>
            <div className="space-y-8 pt-8">
              <Textarea 
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter official remarks..."
                className="min-h-[180px] rounded-[2rem] border-none bg-muted/40 p-8 font-bold text-sm focus:ring-4 focus:ring-primary/5"
              />
              <Button onClick={() => {
                setIsUpdating(true);
                const requestRef = doc(db, 'users', selectedRequest.userId, 'requests', selectedRequest.id);
                updateDocumentNonBlocking(requestRef, { remarks, updatedAt: serverTimestamp() });
                setTimeout(() => { setIsUpdating(false); setIsRemarksOpen(false); toast({ title: "Remarks Saved" }); }, 500);
              }} className="w-full bg-[#0F172A] text-white font-black py-8 rounded-[1.5rem] uppercase tracking-[0.3em] text-[10px]" disabled={isUpdating}>
                {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Commit to Ledger"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-16 animate-in fade-in duration-700 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <Card key={i} className="dashboard-card group">
            <CardContent className="p-10 pt-12 flex flex-col gap-8 relative">
              <div className="absolute top-10 right-10 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">Live</span>
              </div>
              <div className={`w-16 h-16 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center border border-border/5 shadow-sm group-hover:scale-105 transition-transform duration-500`}>
                <stat.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em] mb-2">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-4xl font-black text-[#0F172A] tracking-tighter">{stat.value}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="dashboard-card overflow-hidden">
        <CardHeader className="p-12 pb-6 flex flex-row items-center justify-between border-b border-border/5">
          <div>
            <CardTitle className="text-3xl font-black text-[#0F172A] tracking-tighter uppercase">Municipal Analytics</CardTitle>
            <CardDescription className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/30 mt-2">Weekly Processing Volume & Engagement</CardDescription>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-3 px-5 py-2.5 bg-muted/30 rounded-full border border-border/5">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Volume</span>
            </div>
            <div className="flex items-center gap-3 px-5 py-2.5 bg-muted/30 rounded-full border border-border/5">
              <div className="w-2 h-2 rounded-full bg-secondary" />
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Throughput</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-12 pt-16">
          <div className="h-[450px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#CBD5E1', letterSpacing: '0.1em' }} 
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#CBD5E1' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '20px' }}
                />
                <Bar dataKey="applications" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} barSize={24} />
                <Bar dataKey="processing" fill="hsl(var(--secondary))" radius={[8, 8, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-16 flex flex-col gap-6 text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.3em] border-t border-border/5 pt-10">
            <div className="flex items-center justify-between">
              <span>Primary Node: Central Data Center</span>
              <span className="text-secondary font-black">Sync Complete 100%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
