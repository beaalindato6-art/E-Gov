'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  FileText, 
  Users, 
  Loader2, 
  FileCheck,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Filter
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, collectionGroup } from 'firebase/firestore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

interface ProjectDashboardProps {
  onStartNew: () => void;
  onSelectProject: (id: string) => void;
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

export function ProjectDashboard({ onStartNew, onSelectProject }: ProjectDashboardProps) {
  const { user } = useUser();
  const db = useFirestore();

  // Real-time Users Fetching
  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'users');
  }, [db]);
  const { data: allUsers } = useCollection(usersQuery);

  // Real-time Requests Fetching (Collection Group)
  const requestsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collectionGroup(db, 'requests');
  }, [db]);
  const { data: allRequests } = useCollection(requestsQuery);

  // Recent Projects Fetching
  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'brochureProjects'),
      orderBy('updatedAt', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);
  const { data: projects, isLoading: projectsLoading } = useCollection(projectsQuery);

  // Calculate Metrics
  const stats = {
    totalUsers: allUsers?.length || 0,
    totalRequests: allRequests?.length || 0,
    pendingRequests: allRequests?.filter(r => r.status === 'Pending').length || 0,
    approvedRequests: allRequests?.filter(r => r.status === 'Approved').length || 0,
    rejectedRequests: allRequests?.filter(r => r.status === 'Rejected').length || 0,
  };

  const municipalKPIs = [
    { label: 'Total Users', value: stats.totalUsers.toLocaleString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Requests', value: stats.totalRequests.toLocaleString(), icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Pending Requests', value: stats.pendingRequests.toLocaleString(), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Approved Requests', value: stats.approvedRequests.toLocaleString(), icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Rejected Requests', value: stats.rejectedRequests.toLocaleString(), icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-700">
      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {municipalKPIs.map((kpi, i) => (
          <Card key={i} className="border-none shadow-sm hover:shadow-md transition-all bg-white rounded-[2rem] p-6 flex flex-col justify-between aspect-square lg:aspect-auto min-h-[160px]">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${kpi.bg}`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
              <Badge variant="outline" className="text-[9px] font-black opacity-40 uppercase border-none">Live</Badge>
            </div>
            <div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{kpi.label}</p>
              <h3 className="text-3xl font-black text-[#0F172A] tracking-tighter">{kpi.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Analytics View */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-10 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Request Processing Trends</CardTitle>
                <CardDescription className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest mt-1">Weekly Municipal Volume</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest gap-2">
                  <Filter className="w-3 h-3" /> Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-10 pb-10">
              <div className="h-[300px] w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 900, fill: '#64748B' }} 
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: '#F8FAFC' }} 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="requests" fill="#0F172A" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar dataKey="approved" fill="#22C55E" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-6 mt-6 justify-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#0F172A]" />
                  <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Total Volume</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E]" />
                  <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Approved Requests</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2rem]">
              <CardHeader className="p-8 pb-4 flex items-center justify-between">
                <CardTitle className="text-lg font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
                <Button variant="ghost" size="sm" onClick={onStartNew} className="h-8 w-8 p-0 rounded-full hover:bg-muted">
                  <Plus className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {projectsLoading ? (
                  <div className="p-10 flex justify-center"><Loader2 className="animate-spin opacity-20" /></div>
                ) : (
                  <div className="divide-y divide-border/5">
                    {projects?.map((p) => (
                      <div key={p.id} className="p-6 hover:bg-muted/30 transition-all cursor-pointer flex items-center justify-between group" onClick={() => onSelectProject(p.id)}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-primary/40" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-[#0F172A] truncate max-w-[120px]">{p.name}</p>
                            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Municipal Asset</p>
                          </div>
                        </div>
                        <Badge className="bg-secondary/10 text-secondary border-none text-[8px] font-black px-3 py-1 uppercase">DRAFT</Badge>
                      </div>
                    ))}
                    {projects?.length === 0 && (
                      <div className="p-10 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest opacity-40">No active assets</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2rem]">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-lg font-black text-[#0F172A] tracking-tight">System Integrity</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/5">
                  {[
                    { user: 'Personnel', action: 'Auth Audit', time: 'Active', icon: FileCheck, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { user: 'Security', action: 'Ledger Node', time: 'Optimal', icon: Activity, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    { user: 'Engine', action: 'Asset Sync', time: 'Standby', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                  ].map((act, i) => (
                    <div key={i} className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl ${act.bg} flex items-center justify-center`}>
                          <act.icon className={`w-4 h-4 ${act.color}`} />
                        </div>
                        <div>
                          <p className="text-xs font-black text-[#0F172A]">{act.user}</p>
                          <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">{act.action}</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-muted-foreground/30 uppercase">{act.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Sidebar Widgets */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none bg-[#0F172A] shadow-none relative overflow-hidden group rounded-[2.5rem] p-10 text-white min-h-[280px] flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-48 h-48 bg-secondary/10 rounded-bl-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700" />
            <div className="relative z-10 space-y-6">
              <Badge className="bg-secondary text-white border-none text-[9px] font-black px-4 py-1.5 uppercase tracking-widest">Growth Insights</Badge>
              <h4 className="text-3xl font-black leading-tight tracking-tighter">Citizen engagement up <span className="text-secondary">+28.4%</span> this period.</h4>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed">System performance is within optimal municipal parameters.</p>
            </div>
            <Button variant="link" className="text-secondary p-0 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:gap-3 transition-all relative z-10">
              Full Narrative <ArrowUpRight className="w-3 h-3" />
            </Button>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/10 flex items-center justify-between">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Operational Status</CardTitle>
              <Activity className="w-4 h-4 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-10 space-y-6">
              {[
                { label: 'Cloud Sync', status: 'Optimal', color: 'bg-emerald-500' },
                { label: 'Auth Gateway', status: 'Secure', color: 'bg-emerald-500' },
                { label: 'AI Processor', status: 'Standby', color: 'bg-emerald-500' },
                { label: 'Ledger Node', status: 'Verified', color: 'bg-emerald-500' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-[#0F172A] uppercase tracking-widest opacity-60">{item.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#0F172A]">{item.status}</span>
                    <div className={`w-2 h-2 rounded-full ${item.color} animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]`} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/10">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Critical Alerts</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/5">
                {[
                  { msg: 'System Backup Complete', icon: CheckCircle2, color: 'text-emerald-500' },
                  { msg: 'New Priority Request', icon: AlertCircle, color: 'text-amber-500' },
                ].map((alert, i) => (
                  <div key={i} className="px-10 py-6 flex items-center gap-4">
                    <alert.icon className={`w-4 h-4 ${alert.color}`} />
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#0F172A] opacity-80">{alert.msg}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}