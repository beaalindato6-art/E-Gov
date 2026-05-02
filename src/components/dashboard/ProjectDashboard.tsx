'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, RadialBarChart, RadialBar, PolarAngleAxis
} from 'recharts';
import { 
  FileText, Users, Clock, CheckCircle2, AlertCircle, XCircle, Search, 
  ChevronRight, RotateCcw, MessageSquare, ThumbsUp, ThumbsDown, Loader2, 
  Calendar, ArrowUpRight, TrendingUp, MoreHorizontal
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, collectionGroup, doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const LINE_DATA = [
  { name: 'January', value: 65 },
  { name: 'February', value: 55 },
  { name: 'March', value: 45 },
  { name: 'April', value: 75 },
  { name: 'May', value: 60 },
  { name: 'June', value: 68 },
];

const BAR_DATA = [
  { name: 'Mon', a: 40, b: 65 },
  { name: 'Tue', a: 55, b: 45 },
  { name: 'Wed', a: 48, b: 68 },
  { name: 'Thu', a: 70, b: 55 },
  { name: 'Fri', a: 52, b: 62 },
  { name: 'Sat', a: 35, b: 40 },
  { name: 'Sun', a: 30, b: 75 },
];

const DONUT_DATA = [{ name: 'Completed', value: 88 }];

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

  const stats = {
    totalUsers: allUsers?.length || 0,
    totalRequests: allRequests?.length || 0,
    pending: allRequests?.filter(r => r.status === 'Pending').length || 0,
    approved: allRequests?.filter(r => r.status === 'Approved').length || 0,
    processing: allRequests?.filter(r => r.status === 'Processing').length || 0,
  };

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
      <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tighter">Request Ledger</h1>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-2">Personnel Review Mode</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                <input 
                  type="text" 
                  placeholder="Filter by subject..." 
                  className="bg-white border-none shadow-sm rounded-2xl py-3 pl-12 pr-6 text-xs font-bold w-64 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
             </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-1.5 bg-muted/40 rounded-2xl w-fit mb-8">
          {(['All', 'Pending', 'Processing', 'Approved', 'Rejected'] as RequestStatusFilter[]).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                statusFilter === status 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-muted-foreground/60 hover:text-foreground"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.map((req) => (
            <Card key={req.id} className="border-none shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all bg-white rounded-3xl group">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-6">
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
                      <h4 className="text-xl font-black text-foreground tracking-tighter">{req.type}</h4>
                      <Badge className={cn(
                        "border-none text-[8px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest",
                        req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 
                        req.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                        req.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                        'bg-rose-100 text-rose-700'
                      )}>
                        {req.status}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-60">{req.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-muted/20 hover:bg-emerald-50 hover:text-emerald-600" onClick={() => handleUpdateStatus(req, 'Approved')}><ThumbsUp className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-muted/20 hover:bg-rose-50 hover:text-rose-600" onClick={() => handleUpdateStatus(req, 'Rejected')}><ThumbsDown className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-muted/20 hover:bg-blue-50 hover:text-blue-600" onClick={() => handleUpdateStatus(req, 'Processing')}><RotateCcw className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="w-11 h-11 rounded-2xl bg-muted/20 hover:bg-muted text-foreground" onClick={() => { setSelectedRequest(req); setRemarks(req.remarks || ''); setIsRemarksOpen(true); }}><MessageSquare className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[480px] rounded-[2rem] p-10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black tracking-tighter uppercase">Remarks</DialogTitle>
              <DialogDescription className="font-bold text-[10px] uppercase tracking-widest opacity-40">Add Personnel Feedback</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-6">
              <Textarea 
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter official remarks..."
                className="min-h-[140px] rounded-2xl border-none bg-muted/40 p-6 font-bold text-sm focus:ring-2 focus:ring-primary/10"
              />
              <Button onClick={() => {
                setIsUpdating(true);
                const requestRef = doc(db, 'users', selectedRequest.userId, 'requests', selectedRequest.id);
                updateDocumentNonBlocking(requestRef, { remarks, updatedAt: serverTimestamp() });
                setTimeout(() => { setIsUpdating(false); setIsRemarksOpen(false); toast({ title: "Remarks Saved" }); }, 500);
              }} className="w-full bg-primary text-white font-black py-7 rounded-2xl uppercase tracking-widest text-[10px]" disabled={isUpdating}>
                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit to Ledger"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Stats Section */}
        <div className="lg:col-span-9 space-y-8">
          
          {/* Top Row Mini Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="dashboard-card p-8 flex flex-col justify-between overflow-hidden relative">
              <div className="flex justify-between items-start z-10">
                <h3 className="text-xl font-black tracking-tighter">Schedule 1</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-lg">
                   <button className="text-[8px] font-black px-2 py-1 bg-white rounded shadow-sm">Month</button>
                   <button className="text-[8px] font-black px-2 py-1 text-primary">Year</button>
                </div>
              </div>
              <div className="flex items-center justify-center my-6 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={10} data={DONUT_DATA} startAngle={90} endAngle={450}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={30} fill="#3B82F6" />
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground font-black text-2xl">88%</text>
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-primary" /> Designation</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-400" /> Designation</div>
              </div>
            </Card>

            <Card className="dashboard-card p-8 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-black tracking-tighter">Schedule 2</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-lg">
                   <button className="text-[8px] font-black px-2 py-1">Month</button>
                   <button className="text-[8px] font-black px-2 py-1 bg-white rounded shadow-sm text-primary">Year</button>
                </div>
              </div>
              <div className="h-32 my-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={LINE_DATA}>
                    <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={4} dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                <div className="bg-primary/10 text-primary px-2 py-1 rounded">+34.4%</div>
                <div className="bg-primary/10 text-primary px-2 py-1 rounded">+21.2%</div>
              </div>
            </Card>

            <Card className="dashboard-card p-8 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-black tracking-tighter">Schedule 3</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-lg">
                   <button className="text-[8px] font-black px-2 py-1">Month</button>
                   <button className="text-[8px] font-black px-2 py-1 bg-white rounded shadow-sm text-primary">Year</button>
                </div>
              </div>
              <div className="my-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black">88.00</span>
                  <span className="text-[10px] font-black text-muted-foreground">All Tracked</span>
                </div>
                <div className="mt-4 flex h-6 w-full rounded-full overflow-hidden">
                  <div className="w-1/3 bg-primary" />
                  <div className="w-1/3 bg-primary/40" />
                  <div className="w-1/3 bg-primary/20" />
                </div>
                <div className="mt-4 flex justify-between text-[8px] font-black uppercase tracking-widest opacity-40">
                  <span>Q1</span><span>Q2</span><span>Q3</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                <span>Designation</span>
                <span>Designation</span>
              </div>
            </Card>
          </div>

          {/* Large Main Section */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <Card className="dashboard-card lg:col-span-8 p-10">
              <div className="flex justify-between items-center mb-12">
                <h3 className="text-2xl font-black tracking-tighter">General stats</h3>
                <div className="flex items-center gap-4">
                  <div className="flex p-1 bg-muted/40 rounded-xl">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                      <button key={day} className={cn("text-[9px] font-black px-3 py-1.5 rounded-lg transition-all", day === 'Thu' ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground')}>
                        {day}
                      </button>
                    ))}
                  </div>
                  <div className="flex p-1 bg-muted/40 rounded-xl">
                    <button className="text-[9px] font-black px-3 py-1.5 text-muted-foreground">Month</button>
                    <button className="text-[9px] font-black px-3 py-1.5 bg-white rounded-lg shadow-sm text-primary">Year</button>
                  </div>
                </div>
              </div>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={LINE_DATA} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }} />
                    <Tooltip cursor={{ stroke: '#3B82F6', strokeWidth: 1 }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
                    <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={4} dot={{ r: 6, fill: '#3B82F6', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] opacity-30">
                <span>Designation of the graph: Standard</span>
                <div className="flex gap-8">
                  <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> The first number</div>
                  <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-amber-400" /> The second number</div>
                </div>
              </div>
            </Card>

            <Card className="dashboard-card lg:col-span-4 p-10">
              <div className="flex justify-between items-start mb-12">
                <h3 className="text-2xl font-black tracking-tighter">Main schedule</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-xl">
                   <button className="text-[9px] font-black px-3 py-1.5">Month</button>
                   <button className="text-[9px] font-black px-3 py-1.5 bg-white rounded-lg shadow-sm text-primary">Year</button>
                </div>
              </div>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={BAR_DATA}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }} />
                    <Bar dataKey="a" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={12} />
                    <Bar dataKey="b" fill="#FBBF24" radius={[4, 4, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 flex flex-col gap-4 text-[10px] font-black uppercase tracking-[0.2em]">
                <span className="opacity-30">Designation of the graph: Standard</span>
                <div className="flex gap-8">
                  <div className="flex items-center gap-2 text-primary"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> The first number</div>
                  <div className="flex items-center gap-2 text-amber-500"><div className="w-2.5 h-2.5 rounded-full bg-amber-400" /> The second number</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Bottom Grid Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="dashboard-card p-10">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black tracking-tighter">Account</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-xl">
                   <button className="text-[9px] font-black px-3 py-1.5">Month</button>
                   <button className="text-[9px] font-black px-3 py-1.5 bg-white rounded-lg shadow-sm text-primary">Year</button>
                </div>
              </div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={BAR_DATA}>
                    <Bar dataKey="b" fill="#3B82F6" radius={[12, 12, 0, 0]} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700, fill: '#CBD5E1' }} dy={10} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-6 text-[11px] font-black text-muted-foreground uppercase tracking-widest opacity-40">Category: no</p>
            </Card>

            <Card className="dashboard-card p-10">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black tracking-tighter">Account</h3>
                <div className="flex gap-1 bg-muted/40 p-1 rounded-xl">
                   <button className="text-[9px] font-black px-3 py-1.5">Month</button>
                   <button className="text-[9px] font-black px-3 py-1.5 bg-white rounded-lg shadow-sm text-primary">Year</button>
                </div>
              </div>
              <div className="h-[250px] relative">
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-full flex justify-between px-10">
                      {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map(v => (
                        <div key={v} className="flex flex-col items-center gap-2">
                           <div className={cn("w-px h-8 bg-muted-foreground/20", v === 80 && "bg-primary h-12 w-0.5")} />
                           <span className={cn("text-[9px] font-black opacity-30", v === 80 && "opacity-100 text-primary")}>{v}</span>
                        </div>
                      ))}
                   </div>
                </div>
                <div className="absolute top-1/2 left-[72.7%] -translate-x-1/2 -translate-y-[100%]">
                   <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white text-xs font-black shadow-xl shadow-primary/40">80</div>
                </div>
              </div>
              <div className="mt-auto flex justify-between text-[9px] font-black uppercase tracking-widest opacity-40 px-10">
                <span>January</span><span>February</span><span>March</span><span>April</span><span>May</span><span>June</span>
              </div>
              <p className="mt-8 text-[11px] font-black text-muted-foreground uppercase tracking-widest opacity-40">Category: no</p>
            </Card>
          </div>
        </div>

        {/* Right Info Section */}
        <div className="lg:col-span-3 space-y-8">
          
          <Card className="dashboard-card p-8 bg-[#3B82F6] text-white">
            <div className="flex justify-between items-start mb-8">
               <h3 className="text-lg font-black tracking-tight">Schedule 4</h3>
               <TrendingUp className="w-5 h-5 opacity-40" />
            </div>
            <div className="grid grid-cols-2 gap-8 mb-8">
               <div>
                  <p className="text-[8px] font-black uppercase tracking-widest opacity-60">Interactions</p>
                  <p className="text-2xl font-black mt-2">44</p>
                  <p className="text-[9px] font-black text-emerald-300 mt-1">+15 (+1.21%)</p>
               </div>
               <div>
                  <p className="text-[8px] font-black uppercase tracking-widest opacity-60">Views</p>
                  <p className="text-2xl font-black mt-2">740</p>
                  <p className="text-[9px] font-black text-emerald-300 mt-1">+311 (+7.44%)</p>
               </div>
            </div>
            <div className="h-40 relative">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ value: 75 }, { value: 25 }]} innerRadius="70%" outerRadius="100%" startAngle={180} endAngle={0} dataKey="value" stroke="none">
                      <Cell fill="rgba(255,255,255,0.9)" />
                      <Cell fill="rgba(255,255,255,0.2)" />
                    </Pie>
                  </PieChart>
               </ResponsiveContainer>
               <div className="absolute top-1/2 left-[75%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="w-1 h-12 bg-white rounded-full origin-bottom rotate-45" />
               </div>
               <div className="absolute bottom-4 w-full flex justify-between text-[8px] font-black uppercase tracking-widest opacity-60">
                  <span>Begin 0%</span>
                  <span>Pro 100%</span>
               </div>
            </div>
            <div className="mt-8 bg-white/10 rounded-2xl p-6 backdrop-blur-md">
               <div className="flex justify-between items-center mb-4">
                  <div className="text-center">
                    <p className="text-[8px] font-black uppercase tracking-widest opacity-60">MAY</p>
                    <p className="text-3xl font-black">17</p>
                  </div>
                  <div className="space-y-2 flex-1 ml-6">
                    <div className="bg-emerald-400 h-6 rounded-lg flex items-center px-3"><span className="text-[8px] font-black">Stand up 10:00-12:40 AM</span></div>
                    <div className="bg-amber-400 h-6 rounded-lg flex items-center px-3"><span className="text-[8px] font-black">Happy Hour</span></div>
                  </div>
               </div>
            </div>
          </Card>

          <Card className="dashboard-card p-10 flex flex-col gap-10">
            <h3 className="text-xl font-black tracking-tighter">Account</h3>
            <div className="space-y-8">
               {[
                 { label: 'Day Analytics', value: 45 },
                 { label: 'Week Analytics', value: 70 },
                 { label: 'Month Analytics', value: 30 }
               ].map((item, i) => (
                 <div key={i} className="space-y-3">
                    <div className="flex justify-between items-center">
                       <p className="text-[10px] font-black uppercase tracking-widest">{item.label}</p>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><TrendingUp className="w-4 h-4" /></div>
                       <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${item.value}%` }} />
                       </div>
                    </div>
                 </div>
               ))}
            </div>
          </Card>

          <Card className="dashboard-card p-10">
            <h3 className="text-xl font-black tracking-tighter mb-10">Account</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BAR_DATA}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Bar dataKey="a" fill="#E2E8F0" radius={[10, 10, 10, 10]} barSize={12} />
                  <Bar dataKey="b" fill="#3B82F6" radius={[10, 10, 10, 10]} barSize={12} position="absolute" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}