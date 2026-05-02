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
    { id: 'requests', name: 'User Requests', icon: FileCheck, color: 'text-indigo-600', description: 'Review permit apps' },
    { id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-blue-600', description: 'Monitor engagement' },
    { id: 'team', name: 'Team Access', icon: Users, color: 'text-purple-600', description: 'Manage permissions' },
    { id: 'security', name: 'Security', icon: ShieldCheck, color: 'text-slate-500', description: 'Audit logs' },
  ];

  const handleAction = (id: string) => {
    if (id === 'new') onStartNew();
    else setActiveModal(id as any);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-extrabold text-[#0F172A] tracking-tight">Admin Management Hub</h1>
          <p className="text-muted-foreground text-sm font-medium">Authorized access to civic communication and digital assets.</p>
        </div>
        <Button 
          onClick={onStartNew} 
          className="bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center gap-2 shadow-2xl shadow-primary/20 border-none px-8 py-7 text-sm font-bold rounded-lg transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Create New Project
        </Button>
      </div>

      {/* Task Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {adminActions.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-xl border-border/40 bg-white" onClick={() => handleAction(link.id)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">Task</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-80 group-hover:scale-110 transition-transform`} />
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-base font-black text-[#0F172A] group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight font-medium">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Projects List */}
        <Card className="lg:col-span-8 border-border/40 shadow-sm bg-white overflow-hidden rounded-xl">
          <CardHeader className="pb-6 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black text-[#0F172A] tracking-tight">Active Brochures</CardTitle>
                <CardDescription className="text-xs font-medium mt-1">Manage and track your digital brochures in real-time.</CardDescription>
              </div>
              <div className="relative w-64 hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                <Input placeholder="Search brochures..." className="pl-10 h-10 text-xs border-border/40 bg-muted/20 rounded-lg focus:bg-white" />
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
                    className="flex items-center justify-between p-6 hover:bg-muted/30 transition-colors cursor-pointer group"
                    onClick={() => onSelectProject(project.id)}
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-xl bg-muted/50 flex items-center justify-center shadow-sm border border-border/10 group-hover:bg-white transition-all">
                        <FileText className="w-6 h-6 text-primary opacity-30 group-hover:opacity-100" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-black text-[#0F172A] group-hover:text-primary transition-colors tracking-tight">{project.name}</h4>
                        <p className="text-[11px] text-muted-foreground font-medium">
                          Edited: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <Badge className="bg-secondary text-white hover:bg-secondary text-[9px] uppercase font-black tracking-widest px-4 py-1.5 rounded-full shadow-lg shadow-secondary/20 border-none">
                        DRAFT
                      </Badge>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-primary/5 transition-colors border border-transparent hover:border-border/50">
                        <Eye className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32">
                <Layout className="h-16 w-16 text-muted-foreground/10 mx-auto mb-4" />
                <p className="text-lg font-black text-primary">No Projects Found</p>
                <p className="text-sm text-muted-foreground mb-8">Initialize your first civic brochure draft.</p>
                <Button onClick={onStartNew} className="font-black px-10 py-6 rounded-lg bg-primary">
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Widgets */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-secondary/10 bg-[#E6F4EA] shadow-none relative overflow-hidden group border-2 rounded-2xl p-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-[11px] font-black text-secondary flex items-center gap-2 tracking-[0.2em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-[15px] text-secondary/80 leading-relaxed font-bold">
                Brochures with <strong className="text-secondary font-black underline underline-offset-4 cursor-help">QR Codes</strong> see 45% higher citizen engagement. Bridge the gap between paper and digital instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm bg-white rounded-2xl">
            <CardHeader className="pb-4 border-b border-border/50">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">System Integrity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.6)] animate-pulse" />
                  <span className="text-sm font-black text-[#0F172A]">API Status</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/60 px-3 tracking-widest text-muted-foreground">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.6)]" />
                  <span className="text-sm font-black text-[#0F172A]">Auth Vault</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-border/60 px-3 tracking-widest text-muted-foreground">Secure</Badge>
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

      {/* Team Modal */}
      <Dialog open={activeModal === 'team'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <Users className="w-6 h-6 text-purple-600" />
              Department Personnel
            </DialogTitle>
            <DialogDescription className="font-medium">
              Manage authorized access levels for municipal staff.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            {[
              { name: 'Admin User', email: 'admin@gov.com', role: 'System Admin', avatar: 'AU' },
              { name: 'Marcus Chen', email: 'm.chen@gov.com', role: 'Editor', avatar: 'MC' },
              { name: 'Sarah Lopez', email: 's.lopez@gov.com', role: 'Reviewer', avatar: 'SL' },
            ].map((staff, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">{staff.avatar}</div>
                  <div>
                    <p className="text-sm font-black text-[#0F172A]">{staff.name}</p>
                    <p className="text-xs text-muted-foreground">{staff.email}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] font-black px-3">{staff.role}</Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button className="bg-primary text-white font-black w-full py-6">
              <Plus className="w-4 h-4 mr-2" /> Add Department Staff
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Security Modal */}
      <Dialog open={activeModal === 'security'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <ShieldCheck className="w-6 h-6 text-slate-500" />
              Security Audit Trail
            </DialogTitle>
            <DialogDescription className="font-medium">
              Immutable logs of all administrative modifications and access events.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {[
              { event: 'Project Created', user: 'admin@gov.com', time: '2 mins ago', level: 'INFO' },
              { event: 'Auth Token Refresh', user: 'system', time: '15 mins ago', level: 'SECURE' },
              { event: 'Document Published', user: 'admin@gov.com', time: '1 hour ago', level: 'ACTION' },
              { event: 'Login Attempt Successful', user: 'm.chen@gov.com', time: '3 hours ago', level: 'AUTH' },
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted/20 rounded-xl border border-border/40 group">
                <div className="flex items-center gap-4">
                  <History className="w-4 h-4 text-muted-foreground opacity-40 group-hover:opacity-100 transition-opacity" />
                  <div>
                    <p className="text-xs font-black text-[#0F172A]">{log.event}</p>
                    <p className="text-[10px] text-muted-foreground">{log.user} • {log.time}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[8px] font-black tracking-widest">{log.level}</Badge>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setActiveModal(null)} className="bg-[#0F172A] text-white font-black w-full py-6">
              View Full Audit Logs
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Published Modal */}
      <Dialog open={activeModal === 'published'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-[#0F172A] tracking-tight">
              <FileCheck className="w-6 h-6 text-secondary" />
              Published Assets
            </DialogTitle>
            <DialogDescription className="font-medium">
              Viewing all brochures currently active in the public domain.
            </DialogDescription>
          </DialogHeader>
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-secondary/5 rounded-full flex items-center justify-center border border-secondary/20">
              <FileCheck className="w-10 h-10 text-secondary opacity-30" />
            </div>
            <div>
              <p className="text-sm font-black text-[#0F172A]">No Published Assets Found</p>
              <p className="text-xs text-muted-foreground max-w-[300px] mt-1">
                You currently have {projects?.length || 0} drafts. Finalize a brochure in the editor to publish it.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setActiveModal(null)} variant="outline" className="w-full font-bold">Return to Ledger</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
