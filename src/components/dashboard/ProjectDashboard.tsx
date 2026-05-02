
'use client';

import React from 'react';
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
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

interface ProjectDashboardProps {
  onStartNew: () => void;
  onSelectProject: (id: string) => void;
}

export function ProjectDashboard({ onStartNew, onSelectProject }: ProjectDashboardProps) {
  const { user } = user ? useUser() : { user: null }; // Safe access
  const db = useFirestore();

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'brochureProjects'),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user?.uid]);

  const { data: projects, isLoading } = useCollection(projectsQuery);

  const adminActions = [
    { name: 'New Brochure', icon: Plus, color: 'text-primary', description: 'Start a fresh draft' },
    { name: 'View Published', icon: FileCheck, color: 'text-secondary', description: 'Check live assets' },
    { name: 'Analytics', icon: BarChart3, color: 'text-blue-600', description: 'Monitor engagement' },
    { name: 'Team Access', icon: Users, color: 'text-purple-600', description: 'Manage permissions' },
    { name: 'Security', icon: ShieldCheck, color: 'text-muted-foreground', description: 'Audit logs' },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">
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

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {adminActions.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-xl border-border/40 bg-white" onClick={() => i === 0 ? onStartNew() : null}>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Project List Area */}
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
                <div className="flex justify-center p-8">
                  <Button 
                    variant="ghost" 
                    className="text-xs text-muted-foreground hover:text-primary hover:bg-transparent font-black uppercase tracking-[0.2em] flex items-center gap-3"
                  >
                    View All Projects <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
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
    </div>
  );
}
