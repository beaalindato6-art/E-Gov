'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  FileText, 
  BarChart3, 
  Users, 
  Search, 
  Eye, 
  Loader2, 
  FileCheck,
  TrendingUp,
  Layout, 
  ShieldCheck, 
  PieChart,
  Activity,
  ArrowUpRight,
  Clock,
  MoreVertical
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface ProjectDashboardProps {
  onStartNew: () => void;
  onSelectProject: (id: string) => void;
}

const MOCK_ANALYTICS_DATA = [
  { name: 'Mon', scans: 450, conversions: 320 },
  { name: 'Tue', scans: 520, conversions: 380 },
  { name: 'Wed', scans: 480, conversions: 350 },
  { name: 'Thu', scans: 610, conversions: 420 },
  { name: 'Fri', scans: 550, conversions: 390 },
  { name: 'Sat', scans: 320, conversions: 210 },
  { name: 'Sun', scans: 280, conversions: 180 },
];

export function ProjectDashboard({ onStartNew, onSelectProject }: ProjectDashboardProps) {
  const { user } = useUser();
  const db = useFirestore();

  const [activeModal, setActiveModal] = useState<'analytics' | 'team' | 'security' | 'published' | 'requests' | null>(null);

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'brochureProjects'),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user?.uid]);

  const { data: projects, isLoading } = useCollection(projectsQuery);

  const adminActions = [
    { id: 'new', name: 'New Brochure', icon: Plus, color: 'text-primary', description: 'Initialize civic draft' },
    { id: 'requests', name: 'User Requests', icon: FileCheck, color: 'text-primary', description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-primary', description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, color: 'text-primary', description: 'Manage permissions' },
  ];

  const handleAction = (id: string) => {
    if (id === 'new') onStartNew();
    else setActiveModal(id as any);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-16 animate-in fade-in duration-700">
      {/* Header Title Area */}
      <div className="space-y-4">
        <h1 className="text-6xl font-black text-[#0F172A] tracking-tighter leading-none">Admin Management Hub</h1>
        <p className="text-muted-foreground text-xl font-medium opacity-60">Authorized access to civic communication and digital assets.</p>
      </div>

      {/* Task Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {adminActions.map((link, i) => (
          <Card key={i} className="group border-none shadow-sm hover:shadow-2xl transition-all cursor-pointer bg-white rounded-3xl p-4" onClick={() => handleAction(link.id)}>
            <CardHeader className="flex flex-row items-center justify-between pb-8">
              <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em]">Task</span>
              <link.icon className={`w-6 h-6 ${link.color} opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all`} />
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <div className="text-2xl font-black text-[#0F172A] group-hover:text-primary transition-colors tracking-tight leading-none">{link.name}</div>
              <p className="text-[13px] text-muted-foreground mt-3 leading-snug font-medium opacity-60">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Projects List Ledger */}
        <Card className="lg:col-span-8 border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
          <CardHeader className="p-10 pb-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-3xl font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
                <CardDescription className="text-xs font-black text-muted-foreground/40 uppercase tracking-widest">Real-time status of municipal communication assets.</CardDescription>
              </div>
              <div className="relative w-72 hidden sm:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                <Input placeholder="Search brochures..." className="pl-12 h-14 text-sm border-border/40 bg-muted/20 rounded-2xl focus:bg-white focus:ring-primary/10" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary/10" />
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Accessing Ledger...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <div className="divide-y divide-border/20">
                {projects.map((project) => (
                  <div 
                    key={project.id} 
                    className="flex items-center justify-between p-10 hover:bg-muted/30 transition-all cursor-pointer group"
                    onClick={() => onSelectProject(project.id)}
                  >
                    <div className="flex items-center gap-8">
                      <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center border border-border/20 group-hover:bg-white transition-all">
                        <FileText className="w-7 h-7 text-primary opacity-20 group-hover:opacity-100" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-xl font-black text-[#0F172A] group-hover:text-primary transition-colors tracking-tight leading-none">{project.name}</h4>
                        <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest opacity-40">
                          ID: {project.id.substring(0, 8)} • Modified: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <Badge className="bg-secondary text-white hover:bg-secondary text-[10px] uppercase font-black tracking-widest px-6 py-2.5 rounded-full border-none shadow-lg shadow-secondary/10">
                        DRAFT
                      </Badge>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-primary/5 transition-colors group">
                        <Eye className="w-6 h-6 text-muted-foreground/30 group-hover:text-primary" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32">
                <Layout className="h-20 w-20 text-muted-foreground/10 mx-auto mb-6" />
                <p className="text-2xl font-black text-primary">No Projects Found</p>
                <Button onClick={onStartNew} className="mt-8 font-black px-10 py-7 rounded-2xl bg-primary text-sm uppercase tracking-widest">
                  Initialize Draft
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Operational Widgets Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none bg-[#E6F4EA] shadow-none relative overflow-hidden group rounded-[2.5rem] p-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] font-black text-secondary flex items-center gap-2 tracking-[0.2em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-xl text-secondary leading-relaxed font-bold">
                Brochures with <strong className="font-black underline underline-offset-4 decoration-2">QR Codes</strong> see 45% higher engagement.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/20 flex items-center justify-between">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Live Activity</CardTitle>
              <Activity className="w-4 h-4 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/10">
                {[
                  { user: 'Personnel #1', action: 'Created new brochure', time: '2m ago' },
                  { user: 'Admin', action: 'Authorized permit request', time: '15m ago' },
                  { user: 'AI Assistant', action: 'Generated visual asset', time: '45m ago' },
                ].map((act, i) => (
                  <div key={i} className="px-10 py-6 flex items-start justify-between group hover:bg-muted/20 transition-colors">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-[#0F172A]">{act.user}</p>
                      <p className="text-xs font-medium text-muted-foreground/60">{act.action}</p>
                    </div>
                    <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest">{act.time}</span>
                  </div>
                ))}
              </div>
              <div className="p-10 pt-0 mt-6">
                <div className="flex items-center justify-between p-6 bg-muted/20 rounded-3xl border border-border/20">
                  <div className="flex items-center gap-5">
                    <div className="w-3 h-3 rounded-full bg-secondary shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse" />
                    <span className="text-sm font-black text-[#0F172A]">API Status</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/40 px-4 py-1.5 tracking-widest text-muted-foreground/40">Active</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Analytics Modal */}
      <Dialog open={activeModal === 'analytics'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[850px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-12 bg-[#0F172A] text-white">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <DialogTitle className="flex items-center gap-4 text-4xl font-black uppercase tracking-tight">
                  <PieChart className="w-10 h-10 text-secondary" />
                  Civic Analytics
                </DialogTitle>
                <DialogDescription className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs">
                  Operational Metrics • Period: Last 7 Days
                </DialogDescription>
              </div>
              <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-right">
                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Growth Rate</p>
                <p className="text-2xl font-black text-secondary flex items-center gap-2 justify-end">
                  +24.8% <ArrowUpRight className="w-5 h-5" />
                </p>
              </div>
            </div>
          </DialogHeader>
          
          <div className="p-12 space-y-10">
            <div className="grid grid-cols-3 gap-6">
              {[
                { label: 'Portal Scans', value: '14,208', color: 'bg-blue-50 text-blue-600' },
                { label: 'Conversion', value: '68%', color: 'bg-green-50 text-green-600' },
                { label: 'Docs Issued', value: '1,402', color: 'bg-purple-50 text-purple-600' },
              ].map((stat, i) => (
                <Card key={i} className={`p-8 border-none ${stat.color} rounded-3xl`}>
                  <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">{stat.label}</p>
                  <p className="text-4xl font-black tracking-tight">{stat.value}</p>
                </Card>
              ))}
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-[#0F172A] uppercase tracking-widest">Engagement Overview</h4>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase">Scans</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-secondary" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase">Conversions</span>
                  </div>
                </div>
              </div>
              
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
                      dy={10}
                    />
                    <YAxis 
                      hide 
                    />
                    <Tooltip 
                      cursor={{ fill: '#F1F5F9' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-[#0F172A] p-4 rounded-xl shadow-2xl border border-white/10 text-white">
                              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2">{payload[0].payload.name}</p>
                              <div className="space-y-1">
                                <p className="text-sm font-black flex justify-between gap-8">
                                  <span>SCANS</span>
                                  <span className="text-secondary">{payload[0].value}</span>
                                </p>
                                <p className="text-sm font-black flex justify-between gap-8">
                                  <span>CONV.</span>
                                  <span className="text-secondary">{payload[1].value}</span>
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="scans" fill="#0F172A" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar dataKey="conversions" fill="#22C55E" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <DialogFooter className="bg-muted/10 p-10 border-t border-border/50">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black py-7 px-12 text-sm uppercase tracking-[0.2em] rounded-xl w-full sm:w-auto shadow-2xl shadow-primary/30">
              Close Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Requests Modal */}
      <Dialog open={activeModal === 'requests'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-y-auto rounded-[2.5rem] p-0 border-none shadow-2xl">
          <DialogHeader className="p-12 bg-white border-b">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/20">
                <FileCheck className="w-8 h-8 text-white" />
              </div>
              <div>
                <DialogTitle className="text-4xl font-black text-[#0F172A] tracking-tighter">
                  Service Requests
                </DialogTitle>
                <DialogDescription className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">
                  Queue Management • Municipal Ledger
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          <div className="p-12 space-y-4">
            {[
              { id: 'REQ-902', resident: 'Marcus Aurelius', type: 'Business Permit', date: 'Oct 28', status: 'Pending', icon: FileText, urgency: 'High' },
              { id: 'REQ-899', resident: 'Serena Williams', type: 'Barangay Clearance', date: 'Oct 27', status: 'Processing', icon: FileCheck, urgency: 'Normal' },
              { id: 'REQ-895', resident: 'John Doe', type: 'Building Permit', date: 'Oct 26', status: 'Reviewing', icon: Clock, urgency: 'Critical' },
            ].map((req, i) => (
              <div key={i} className="flex items-center justify-between p-8 bg-muted/20 rounded-[2rem] border border-border/20 group hover:bg-white hover:shadow-xl transition-all cursor-pointer">
                <div className="flex items-center gap-8">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${req.urgency === 'Critical' ? 'bg-red-50 text-red-500' : 'bg-white text-primary shadow-sm border border-border/10'}`}>
                    <req.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="text-xl font-black text-[#0F172A]">{req.type}</p>
                      {req.urgency === 'Critical' && <Badge className="bg-red-500 text-white border-none text-[8px] font-black h-5">URGENT</Badge>}
                    </div>
                    <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest opacity-40 mt-1">
                      {req.resident} • {req.id} • Submitted {req.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <Badge className={`text-[10px] font-black px-6 py-2 rounded-full border-none ${req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {req.status.toUpperCase()}
                  </Badge>
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/5">
                    <MoreVertical className="w-5 h-5 text-muted-foreground/30" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="bg-muted/10 p-10 border-t border-border/50">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black w-full py-8 text-sm uppercase tracking-widest rounded-2xl shadow-2xl shadow-primary/20">
              Access Full Municipal Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
