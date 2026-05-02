'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  FileText, 
  BarChart3, 
  Users, 
  ArrowRight, 
  Search, 
  Eye, 
  Loader2, 
  ShieldCheck, 
  Layout, 
  FileCheck,
  TrendingUp,
  History,
  Lock,
  Mail,
  MoreVertical,
  CheckCircle2,
  Clock,
  MessageSquare
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface ProjectDashboardProps {
  onStartNew: () => void;
  onSelectProject: (id: string) => void;
}

export function ProjectDashboard({ onStartNew, onSelectProject }: ProjectDashboardProps) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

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
    { id: 'new', name: 'New Brochure', icon: Plus, color: 'text-primary', description: 'Start a fresh draft' },
    { id: 'requests', name: 'User Requests', icon: FileCheck, color: 'text-primary', description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-primary', description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, color: 'text-primary', description: 'Manage permissions' },
    { id: 'security', name: 'Security', icon: ShieldCheck, color: 'text-primary', description: 'Audit logs' },
  ];

  const handleAction = (id: string) => {
    if (id === 'new') onStartNew();
    else setActiveModal(id as any);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-[42px] font-black text-[#0F172A] tracking-tight leading-tight">Admin Management Hub</h1>
          <p className="text-muted-foreground text-base font-medium opacity-80">Authorized access to civic communication and digital assets.</p>
        </div>
        <Button 
          onClick={onStartNew} 
          className="bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center gap-3 shadow-2xl shadow-primary/30 border-none px-8 py-8 text-sm font-bold rounded-lg transition-all hover:-translate-y-1 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Create New Project
        </Button>
      </div>

      {/* Task Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {adminActions.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-2xl border-border/40 bg-white p-2" onClick={() => handleAction(link.id)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em]">Task</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all`} />
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-lg font-black text-[#0F172A] group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[11px] text-muted-foreground mt-2 leading-tight font-medium opacity-60">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Projects List */}
        <Card className="lg:col-span-8 border-border/40 shadow-sm bg-white overflow-hidden rounded-2xl">
          <CardHeader className="p-8 pb-6 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
                <CardDescription className="text-xs font-bold text-muted-foreground/60 mt-1 uppercase tracking-wider">Manage and track your digital brochures in real-time.</CardDescription>
              </div>
              <div className="relative w-64 hidden sm:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                <Input placeholder="Search brochures..." className="pl-12 h-12 text-sm border-border/60 bg-muted/20 rounded-xl focus:bg-white focus:ring-primary/20" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary/10" />
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Accessing Secure Ledger...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <div className="divide-y divide-border/50">
                {projects.map((project) => (
                  <div 
                    key={project.id} 
                    className="flex items-center justify-between p-8 hover:bg-muted/30 transition-all cursor-pointer group"
                    onClick={() => onSelectProject(project.id)}
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center shadow-inner border border-border/40 group-hover:bg-white transition-all">
                        <FileText className="w-7 h-7 text-primary opacity-20 group-hover:opacity-100" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-lg font-black text-[#0F172A] group-hover:text-primary transition-colors tracking-tight leading-none">{project.name}</h4>
                        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">
                          Edited: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <Badge className="bg-[#22C55E] text-white hover:bg-[#22C55E] text-[10px] uppercase font-black tracking-widest px-5 py-2 rounded-full shadow-lg shadow-green-500/20 border-none">
                        DRAFT
                      </Badge>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-primary/5 transition-colors border border-transparent hover:border-border/60 group">
                        <Eye className="w-6 h-6 text-muted-foreground/40 group-hover:text-primary" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32">
                <Layout className="h-20 w-20 text-muted-foreground/10 mx-auto mb-6" />
                <p className="text-xl font-black text-primary">No Projects Found</p>
                <p className="text-sm text-muted-foreground mb-8">Initialize your first civic brochure draft.</p>
                <Button onClick={onStartNew} className="font-black px-10 py-7 rounded-xl bg-primary text-sm uppercase tracking-widest">
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Widgets */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-[#22C55E]/10 bg-[#E6F4EA] shadow-none relative overflow-hidden group border-2 rounded-[2rem] p-4 transition-all hover:shadow-xl hover:shadow-green-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] font-black text-[#22C55E] flex items-center gap-2 tracking-[0.2em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-[16px] text-[#22C55E] leading-relaxed font-bold">
                Brochures with <strong className="font-black underline underline-offset-4 cursor-help decoration-2">QR Codes</strong> see 45% higher citizen engagement. Bridge the gap between paper and digital instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="px-8 py-6 border-b border-border/50">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">System Integrity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-8">
              <div className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-border/40">
                <div className="flex items-center gap-5">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse" />
                  <span className="text-sm font-black text-[#0F172A]">API Status</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/80 px-4 tracking-widest text-muted-foreground/60">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-border/40">
                <div className="flex items-center gap-5">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_15px_rgba(34,197,94,0.6)]" />
                  <span className="text-sm font-black text-[#0F172A]">Auth Vault</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/80 px-4 tracking-widest text-muted-foreground/60">Secure</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Analytics Modal */}
      <Dialog open={activeModal === 'analytics'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              Engagement Analytics
            </DialogTitle>
            <DialogDescription className="font-medium">
              Consolidated real-time metrics for all distributed civic assets.
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 grid grid-cols-3 gap-6">
            <Card className="p-6 bg-blue-50/50 border-blue-100">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Total Scans</p>
              <p className="text-3xl font-black text-[#0F172A]">14,208</p>
              <p className="text-[10px] text-green-600 font-bold mt-2">↑ 12% from last week</p>
            </Card>
            <Card className="p-6 bg-purple-50/50 border-purple-100">
              <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1">Avg. Read Time</p>
              <p className="text-3xl font-black text-[#0F172A]">4m 12s</p>
              <p className="text-[10px] text-green-600 font-bold mt-2">↑ 5% optimization</p>
            </Card>
            <Card className="p-6 bg-green-50/50 border-green-100">
              <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Conversion</p>
              <p className="text-3xl font-black text-[#0F172A]">68%</p>
              <p className="text-[10px] text-green-600 font-bold mt-2">Target achieved</p>
            </Card>
          </div>
          <DialogFooter>
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black">Export Detailed Report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Requests Modal */}
      <Dialog open={activeModal === 'requests'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <FileCheck className="w-6 h-6 text-indigo-600" />
              Citizen Service Requests
            </DialogTitle>
            <DialogDescription className="font-medium">
              Review and process permits, certificates, and community feedback.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            {[
              { id: 'REQ-902', resident: 'Marcus Aurelius', type: 'Business Permit', date: 'Oct 28, 2023', status: 'Pending', icon: FileText },
              { id: 'REQ-899', resident: 'Serena Williams', type: 'Barangay Clearance', date: 'Oct 27, 2023', status: 'Processing', icon: FileCheck },
              { id: 'REQ-895', resident: 'John Doe', type: 'Building Permit', date: 'Oct 26, 2023', status: 'Reviewing', icon: Clock },
              { id: 'REQ-890', resident: 'Jane Smith', type: 'Community Feedback', date: 'Oct 25, 2023', status: 'Closed', icon: MessageSquare },
            ].map((req, i) => (
              <div key={i} className="flex items-center justify-between p-5 bg-muted/20 rounded-xl border border-border/40 hover:bg-muted/40 transition-all cursor-pointer group">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 group-hover:bg-indigo-50 transition-colors">
                    <req.icon className="w-5 h-5 text-indigo-600 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-[#0F172A]">{req.type}</p>
                      <Badge variant="outline" className="text-[9px] font-bold text-muted-foreground/60">{req.id}</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-medium">{req.resident} • {req.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <Badge className={`text-[9px] font-black px-3 py-1 rounded-full ${
                    req.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                    req.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                    req.status === 'Reviewing' ? 'bg-purple-100 text-purple-700' :
                    'bg-green-100 text-green-700'
                  } border-none`}>
                    {req.status.toUpperCase()}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white rounded-full">
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <DialogFooter className="bg-muted/30 -mx-6 -mb-6 p-6 border-t">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black w-full py-6">
              Access Full Municipal Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
