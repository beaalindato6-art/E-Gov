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
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  BarChart as BarChartIcon
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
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
  { name: 'Mon', scans: 450, conversions: 320 },
  { name: 'Tue', scans: 520, conversions: 380 },
  { name: 'Wed', scans: 480, conversions: 350 },
  { name: 'Thu', scans: 610, conversions: 420 },
  { name: 'Fri', scans: 550, conversions: 390 },
  { name: 'Sat', scans: 320, conversions: 210 },
  { name: 'Sun', scans: 280, conversions: 180 },
];

const MOCK_REQUESTS = [
  { id: 'REQ-902', resident: 'Jane Doe', type: 'Business Permit', date: 'Oct 28', status: 'Pending', urgency: 'High' },
  { id: 'REQ-899', resident: 'John Smith', type: 'Barangay Clearance', date: 'Oct 27', status: 'Processing', urgency: 'Normal' },
  { id: 'REQ-895', resident: 'Alex Rivera', type: 'Building Permit', date: 'Oct 26', status: 'Reviewing', urgency: 'Critical' },
];

export function ProjectDashboard({ onStartNew, onSelectProject }: ProjectDashboardProps) {
  const { user } = useUser();
  const db = useFirestore();

  const [activeModal, setActiveModal] = useState<'analytics' | 'team' | 'security' | 'requests' | null>(null);

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'brochureProjects'),
      orderBy('updatedAt', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);

  const { data: projects, isLoading } = useCollection(projectsQuery);

  const adminActions = [
    { id: 'new', name: 'New Brochure', icon: Plus, description: 'Initialize civic draft' },
    { id: 'requests', name: 'Service Requests', icon: FileCheck, description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, description: 'Manage permissions' },
  ];

  const handleAction = (id: string) => {
    if (id === 'new') onStartNew();
    else setActiveModal(id as any);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="space-y-3">
        <h1 className="text-5xl font-black text-[#0F172A] tracking-tighter leading-none">Management Hub</h1>
        <p className="text-muted-foreground text-lg font-medium opacity-60">System Administrator Control Center</p>
      </div>

      {/* High-Fidelity Task Cards - Exactly like image */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {adminActions.map((link, i) => (
          <Card key={i} className="group border-none shadow-sm hover:shadow-2xl transition-all cursor-pointer bg-white rounded-[2rem] p-8 flex flex-col relative overflow-hidden" onClick={() => handleAction(link.id)}>
            {/* Subtle decorative arc from image */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-muted/30 rounded-bl-[4rem] -mr-8 -mt-8" />
            
            <div className="flex flex-row items-start justify-between mb-8 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em] leading-none">Municipal</p>
                <p className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em] leading-none">Task</p>
              </div>
              <link.icon className="w-6 h-6 text-[#0F172A]/30 group-hover:text-primary transition-all" />
            </div>
            
            <div className="space-y-2 relative z-10 mt-auto">
              <div className="text-2xl font-black text-[#0F172A] tracking-tight leading-none">{link.name}</div>
              <p className="text-sm text-muted-foreground font-medium opacity-60">
                {link.description}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Analytics Data View */}
        <div className="lg:col-span-8 space-y-10">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-10 pb-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Engagement Analytics</CardTitle>
                <CardDescription className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest mt-1">Real-time Citizen Interaction Metrics</CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-secondary/20 text-secondary bg-secondary/5 px-4">Live Monitoring</Badge>
            </CardHeader>
            <CardContent className="px-10 pb-12 space-y-10">
              <div className="h-[350px] w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_ANALYTICS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fontWeight: 900, fill: '#64748B' }} 
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: '#F8FAFC' }} 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="scans" fill="#0F172A" radius={[6, 6, 0, 0]} barSize={45} />
                    <Bar dataKey="conversions" fill="#22C55E" radius={[6, 6, 0, 0]} barSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <div className="grid grid-cols-3 gap-6">
                {[
                  { label: 'Weekly Scans', value: '14,282', trend: '+12.5%', icon: Eye },
                  { label: 'Conversion', value: '68%', trend: '+5.2%', icon: TrendingUp },
                  { label: 'Citizen Reach', value: '85%', trend: '+2.1%', icon: Users },
                ].map((stat, i) => (
                  <div key={i} className="p-8 bg-muted/20 rounded-3xl border border-border/10">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                      <stat.icon className="w-4 h-4 text-primary opacity-20" />
                    </div>
                    <div className="flex items-baseline gap-3">
                      <p className="text-3xl font-black text-[#0F172A] tracking-tighter">{stat.value}</p>
                      <span className="text-[10px] font-black text-secondary">{stat.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Brochures & Requests accessible but secondary to analytics data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2rem]">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-10 flex flex-col items-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-primary/10" />
                  </div>
                ) : (
                  <div className="divide-y divide-border/10">
                    {projects?.slice(0, 3).map((p) => (
                      <div key={p.id} className="p-6 hover:bg-muted/30 transition-all cursor-pointer flex items-center justify-between group" onClick={() => onSelectProject(p.id)}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-primary/40" />
                          </div>
                          <p className="text-sm font-bold text-[#0F172A] truncate max-w-[150px]">{p.name}</p>
                        </div>
                        <Badge className="bg-secondary/10 text-secondary border-none text-[8px] font-black px-3">DRAFT</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2rem]">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl font-black text-[#0F172A] tracking-tight">Recent Requests</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/10">
                  {MOCK_REQUESTS.map((req, i) => (
                    <div key={i} className="p-6 hover:bg-muted/30 transition-all cursor-pointer flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        </div>
                        <p className="text-sm font-bold text-[#0F172A]">{req.resident}</p>
                      </div>
                      <span className="text-[10px] font-black text-muted-foreground/40">{req.date}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* System Integrity & Operational Feeds */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="border-none bg-[#0F172A] shadow-none relative overflow-hidden group rounded-[2.5rem] p-10 text-white">
             <div className="absolute top-0 right-0 w-48 h-48 bg-secondary/10 rounded-bl-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700" />
             <div className="relative z-10 space-y-6">
                <Badge className="bg-secondary text-white border-none text-[9px] font-black px-4 py-1.5 uppercase tracking-widest">Growth Insights</Badge>
                <p className="text-3xl font-black leading-tight tracking-tighter">Engagement up <span className="text-secondary">24.8%</span> this fiscal quarter.</p>
                <Button variant="link" className="text-secondary p-0 font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
                  View Full Narrative <ArrowUpRight className="w-3 h-3" />
                </Button>
             </div>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/20 flex items-center justify-between">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Operational Status</CardTitle>
              <Activity className="w-4 h-4 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-10 space-y-8">
              {[
                { label: 'Cloud Sync', status: 'Optimal', color: 'bg-secondary' },
                { label: 'Security Audit', status: 'Verified', color: 'bg-secondary' },
                { label: 'AI Processor', status: 'Ready', color: 'bg-secondary' },
                { label: 'Municipal API', status: 'Connected', color: 'bg-secondary' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#0F172A] opacity-60">{item.label}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#0F172A]">{item.status}</span>
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color} animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]`} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Analytics Modal - For deeper drill-downs */}
      <Dialog open={activeModal === 'analytics'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[850px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-12 bg-[#0F172A] text-white">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <DialogTitle className="flex items-center gap-4 text-4xl font-black uppercase tracking-tight">
                  <PieChart className="w-10 h-10 text-secondary" />
                  Full Report
                </DialogTitle>
                <DialogDescription className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs">
                  Extended Operational Metrics
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="p-12 bg-white">
             {/* Extended reporting content here */}
             <p className="text-lg font-medium text-muted-foreground leading-relaxed">
               System engagement is currently performing within expected municipal parameters. Total digital footprint has expanded by 15% across all regional sectors.
             </p>
          </div>
          <DialogFooter className="bg-muted/10 p-10 border-t">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black px-12 py-7 rounded-2xl uppercase tracking-widest text-xs">Close Ledger</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
