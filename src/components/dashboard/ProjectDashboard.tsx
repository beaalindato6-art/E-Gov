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
  MessageSquare,
  PieChart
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
    { id: 'new', name: 'New Brochure', icon: Plus, color: 'text-[#0F172A]', description: 'Start a fresh draft' },
    { id: 'requests', name: 'User Requests', icon: FileCheck, color: 'text-[#0F172A]', description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-[#0F172A]', description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, color: 'text-[#0F172A]', description: 'Manage permissions' },
  ];

  const handleAction = (id: string) => {
    if (id === 'new') onStartNew();
    else setActiveModal(id as any);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-16 animate-in fade-in duration-500">
      {/* Header Title Area */}
      <div className="space-y-4">
        <h1 className="text-6xl font-black text-[#0F172A] tracking-tighter leading-none">Admin Management Hub</h1>
        <p className="text-muted-foreground text-xl font-medium opacity-60">Authorized access to civic communication and digital assets.</p>
      </div>

      {/* Task Cards - Styled to match High Fidelity image */}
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
                <CardDescription className="text-xs font-black text-muted-foreground/40 uppercase tracking-widest">Manage and track your digital brochures in real-time.</CardDescription>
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
                          Edited: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <Badge className="bg-[#22C55E] text-white hover:bg-[#22C55E] text-[10px] uppercase font-black tracking-widest px-6 py-2.5 rounded-full border-none shadow-lg shadow-green-500/10">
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
              <CardTitle className="text-[11px] font-black text-[#22C55E] flex items-center gap-2 tracking-[0.2em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-xl text-[#22C55E] leading-relaxed font-bold">
                Brochures with <strong className="font-black underline underline-offset-4 decoration-2">QR Codes</strong> see 45% higher engagement.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/20">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">System Integrity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-10">
              <div className="flex items-center justify-between p-6 bg-muted/20 rounded-3xl border border-border/20">
                <div className="flex items-center gap-5">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_15px_rgba(34,197,94,0.6)] animate-pulse" />
                  <span className="text-sm font-black text-[#0F172A]">API Status</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/40 px-4 py-1.5 tracking-widest text-muted-foreground/40">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Analytics Modal */}
      <Dialog open={activeModal === 'analytics'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[700px] rounded-[2.5rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <PieChart className="w-6 h-6 text-blue-600" />
              Engagement Analytics
            </DialogTitle>
            <DialogDescription className="font-medium">
              Consolidated metrics for all municipal communication assets.
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 grid grid-cols-3 gap-6">
            <Card className="p-6 bg-blue-50/50 border-none rounded-3xl">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Total Scans</p>
              <p className="text-3xl font-black text-[#0F172A]">14,208</p>
            </Card>
            <Card className="p-6 bg-green-50/50 border-none rounded-3xl">
              <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Conversion</p>
              <p className="text-3xl font-black text-[#0F172A]">68%</p>
            </Card>
            <Card className="p-6 bg-purple-50/50 border-none rounded-3xl">
              <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-1">Documents</p>
              <p className="text-3xl font-black text-[#0F172A]">1,402</p>
            </Card>
          </div>
          <DialogFooter>
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black py-7 px-10 rounded-2xl">Close Report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Requests Modal */}
      <Dialog open={activeModal === 'requests'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-y-auto rounded-[2.5rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <FileCheck className="w-6 h-6 text-[#0F172A]" />
              Citizen Service Requests
            </DialogTitle>
            <DialogDescription className="font-medium">
              Review and process active permit and certificate applications.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            {[
              { id: 'REQ-902', resident: 'Marcus Aurelius', type: 'Business Permit', date: 'Oct 28, 2023', status: 'Pending', icon: FileText },
              { id: 'REQ-899', resident: 'Serena Williams', type: 'Barangay Clearance', date: 'Oct 27, 2023', status: 'Processing', icon: FileCheck },
              { id: 'REQ-895', resident: 'John Doe', type: 'Building Permit', date: 'Oct 26, 2023', status: 'Reviewing', icon: Clock },
            ].map((req, i) => (
              <div key={i} className="flex items-center justify-between p-8 bg-muted/20 rounded-3xl border border-border/20 group">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 group-hover:bg-primary group-hover:text-white transition-all">
                    <req.icon className="w-5 h-5 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-[#0F172A]">{req.type}</p>
                    <p className="text-[11px] text-muted-foreground font-black uppercase tracking-widest opacity-40">{req.resident} • {req.date}</p>
                  </div>
                </div>
                <Badge className="bg-amber-100 text-amber-700 text-[10px] font-black px-5 py-2 rounded-full border-none">
                  {req.status.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter className="bg-muted/10 -mx-6 -mb-6 p-10 border-t">
            <Button onClick={() => setActiveModal(null)} className="bg-primary text-white font-black w-full py-8 text-sm uppercase tracking-widest rounded-2xl shadow-2xl shadow-primary/20">
              Access Municipal Ledger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
