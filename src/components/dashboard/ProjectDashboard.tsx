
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
  const { user } = useUser();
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
    <div className="max-w-[1400px] mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-primary tracking-tight">Admin Management Hub</h1>
          <p className="text-muted-foreground text-sm mt-1 font-medium">Authorized access to civic communication and digital assets.</p>
        </div>
        <Button 
          onClick={onStartNew} 
          className="bg-primary hover:bg-primary/90 flex items-center gap-2 shadow-xl shadow-primary/20 border-none px-8 py-7 text-sm font-bold rounded-lg transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Create New Project
        </Button>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {adminActions.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-lg border-border/40 bg-white" onClick={() => i === 0 ? onStartNew() : null}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40">Task</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-80 group-hover:scale-110 transition-transform`} />
            </CardHeader>
            <CardContent className="pt-2">
              <div className="text-base font-black text-primary group-hover:text-primary/80 transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight font-medium">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Project List Area */}
        <Card className="lg:col-span-8 border-border/40 shadow-sm bg-white overflow-hidden">
          <CardHeader className="pb-2 border-b border-border/50 bg-muted/5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black text-primary tracking-tight">Active Brochures</CardTitle>
                <CardDescription className="text-xs font-medium">Manage and track your digital brochures in real-time.</CardDescription>
              </div>
              <div className="relative w-64 hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search brochures..." className="pl-10 h-10 text-xs border-border/40 bg-muted/20" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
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
                      <div className="w-14 h-14 rounded-xl bg-muted/50 flex items-center justify-center shadow-sm border border-border/10 group-hover:bg-white group-hover:scale-105 transition-all">
                        <FileText className="w-6 h-6 text-primary opacity-40 group-hover:opacity-100" />
                      </div>
                      <div>
                        <h4 className="text-base font-black text-primary group-hover:text-secondary transition-colors tracking-tight">{project.name}</h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                          Edited: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <Badge variant={project.status === 'Published' ? 'default' : 'secondary'} className={`text-[10px] uppercase font-black tracking-widest px-4 py-1 rounded-full ${project.status === 'Draft' ? 'bg-secondary text-white' : ''}`}>
                        {project.status}
                      </Badge>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-primary/5 transition-colors">
                        <Eye className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-center p-6 bg-muted/5">
                  <Button 
                    variant="ghost" 
                    className="text-xs text-muted-foreground hover:text-primary hover:bg-transparent font-black uppercase tracking-widest flex items-center gap-2"
                  >
                    View All Projects <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-32 bg-muted/10">
                <Layout className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-lg font-black text-primary">No Projects Found</p>
                <p className="text-sm text-muted-foreground mb-8">Initialize your first civic brochure draft.</p>
                <Button onClick={onStartNew} className="font-black px-10 py-6">
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Widgets */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-secondary/10 bg-secondary/5 shadow-none relative overflow-hidden group border-2">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-bl-full -mr-8 -mt-8 group-hover:scale-110 transition-transform duration-700" />
            <CardHeader>
              <CardTitle className="text-sm font-black text-secondary flex items-center gap-2 tracking-[0.1em] uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[15px] text-secondary/80 leading-relaxed font-bold">
                Brochures with <strong className="text-secondary font-black underline underline-offset-4">QR Codes</strong> see 45% higher citizen engagement. Bridge the gap between paper and digital instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm bg-white">
            <CardHeader className="pb-4 border-b border-border/50">
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] opacity-50">System Integrity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-pulse" />
                  <span className="text-sm font-black text-primary">API Status</span>
                </div>
                <Badge variant="outline" className="text-[10px] font-black uppercase bg-white border-border/50">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                  <span className="text-sm font-black text-primary">Auth Vault</span>
                </div>
                <Badge variant="outline" className="text-[10px] font-black uppercase bg-white border-border/50">Secure</Badge>
              </div>
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-black h-14 group bg-white border-border/60 hover:bg-muted/50 rounded-xl transition-all"
              >
                <div className="flex items-center">
                  <ShieldCheck className="w-5 h-5 mr-3 text-primary opacity-40 group-hover:opacity-100" />
                  <span className="uppercase tracking-widest">Security Protocol</span>
                </div>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
