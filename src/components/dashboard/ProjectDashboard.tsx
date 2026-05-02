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
  AlertCircle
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
    { id: 'new', name: 'New Brochure', icon: Plus, color: 'text-primary', description: 'Initialize civic draft' },
    { id: 'requests', name: 'Service Requests', icon: FileCheck, color: 'text-primary', description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-primary', description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, color: 'text-primary', description: 'Manage permissions' },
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {adminActions.map((link, i) => (
          <Card key={i} className="group border-none shadow-sm hover:shadow-xl transition-all cursor-pointer bg-white rounded-3xl p-4 overflow-hidden relative" onClick={() => handleAction(link.id)}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-8 -mt-8 group-hover:scale-110 transition-transform" />
            <CardHeader className="flex flex-row items-center justify-between pb-6 relative z-10">
              <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em]">Municipal Task</span>
              <link.icon className={`w-6 h-6 ${link.color} opacity-40 group-hover:opacity-100 transition-all`} />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-xl font-black text-[#0F172A] tracking-tight">{link.name}</div>
              <p className="text-xs text-muted-foreground mt-2 font-medium opacity-60">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-10 pb-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
                <CardDescription className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest mt-1">Communication Asset Ledger</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest text-primary/40 hover:text-primary">View All</Button>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-primary/10" />
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Syncing Ledger</p>
                </div>
              ) : projects && projects.length > 0 ? (
                <div className="divide-y divide-border/10">
                  {projects.map((project) => (
                    <div 
                      key={project.id} 
                      className="flex items-center justify-between p-8 hover:bg-muted/30 transition-all cursor-pointer group"
                      onClick={() => onSelectProject(project.id)}
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center border border-border/20 group-hover:bg-white transition-all">
                          <FileText className="w-5 h-5 text-primary opacity-40 group-hover:opacity-100" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-lg font-black text-[#0F172A] tracking-tight">{project.name}</h4>
                          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-40">Modified {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Just now'}</p>
                        </div>
                      </div>
                      <Badge className="bg-secondary text-white hover:bg-secondary text-[9px] font-black px-4 py-1.5 rounded-full border-none">DRAFT</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground font-bold italic">No brochures in municipal ledger.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
            <CardHeader className="p-10 pb-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Service Requests</CardTitle>
                <CardDescription className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest mt-1">Real-time Citizen Submissions</CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary">Live Queue</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/10">
                {MOCK_REQUESTS.map((req, i) => (
                  <div key={i} className="flex items-center justify-between p-8 hover:bg-muted/30 transition-all cursor-pointer group">
                    <div className="flex items-center gap-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${req.urgency === 'Critical' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-muted/50 border-border/20 text-primary opacity-40'}`}>
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-lg font-black text-[#0F172A] tracking-tight">{req.type}</h4>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-40">{req.resident} • {req.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest">{req.date}</span>
                      <Badge variant="secondary" className="text-[9px] font-black px-4 py-1.5 rounded-full">{req.status.toUpperCase()}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none bg-[#E6F4EA] shadow-none relative overflow-hidden group rounded-[2.5rem] p-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-secondary flex items-center gap-2 tracking-[0.2em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-xl text-secondary leading-relaxed font-bold">
                Engagement up <strong className="font-black underline underline-offset-4 decoration-2">24%</strong> this month across all digital brochures.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/20 flex items-center justify-between">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Operational Status</CardTitle>
              <Activity className="w-4 h-4 text-primary opacity-20" />
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              {[
                { label: 'Cloud Sync', status: 'Optimal', color: 'bg-secondary' },
                { label: 'Security Audit', status: 'Verified', color: 'bg-secondary' },
                { label: 'AI Processor', status: 'Ready', color: 'bg-secondary' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm font-black text-[#0F172A] opacity-60">{item.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#0F172A]">{item.status}</span>
                    <div className={`w-2 h-2 rounded-full ${item.color} animate-pulse`} />
                  </div>
                </div>
              ))}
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
                  Operational Metrics Hub
                </DialogDescription>
              </div>
              <Badge className="bg-secondary/20 text-secondary border-secondary/20 uppercase font-black px-6 py-2">Real-time</Badge>
            </div>
          </DialogHeader>
          <div className="p-12 space-y-10 bg-white">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_ANALYTICS_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#0F172A' }} />
                  <YAxis hide />
                  <Tooltip cursor={{ fill: '#F1F5F9' }} />
                  <Bar dataKey="scans" fill="#0F172A" radius={[6, 6, 0, 0]} barSize={40} />
                  <Bar dataKey="conversions" fill="#22C55E" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="p-8 bg-muted/20 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Weekly Scans</p>
                <p className="text-3xl font-black text-primary">14.2k</p>
              </div>
              <div className="p-8 bg-muted/20 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Conversion</p>
                <p className="text-3xl font-black text-primary">68%</p>
              </div>
              <div className="p-8 bg-muted/20 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">Citizen Reach</p>
                <p className="text-3xl font-black text-primary">85%</p>
              </div>
            </div>
          </div>
          <DialogFooter className="bg-muted/10 p-10 border-t">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black px-12 py-7 rounded-2xl uppercase tracking-widest text-xs">Close Report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
