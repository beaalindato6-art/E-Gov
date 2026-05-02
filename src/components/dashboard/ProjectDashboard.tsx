
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  FileText, 
  Clock, 
  BarChart3, 
  Users, 
  ArrowRight, 
  Search, 
  Eye, 
  Loader2, 
  Settings, 
  ShieldCheck, 
  Globe, 
  Layout, 
  FileCheck,
  TrendingUp,
  Info,
  CheckCircle2,
  AlertCircle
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
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-primary tracking-tight">Admin Management Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">Authorized access to civic communication and digital assets.</p>
        </div>
        <Button 
          onClick={onStartNew} 
          className="bg-primary hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20 border-none px-6 py-6 text-sm font-bold"
        >
          <Plus className="w-4 h-4" />
          Create New Project
        </Button>
      </div>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {adminActions.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md border-border/40" onClick={() => i === 0 ? onStartNew() : null}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">Task</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-80`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Project List Area */}
        <Card className="lg:col-span-2 border-border/40 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-primary">Active Brochures</CardTitle>
                <CardDescription className="text-sm">Manage and track your digital brochures in real-time.</CardDescription>
              </div>
              <div className="relative w-48 hidden sm:block">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search brochures..." className="pl-8 h-9 text-xs border-border/40" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-primary/20" />
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Accessing Firestore...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <div className="space-y-3">
                {projects.map((project) => (
                  <div 
                    key={project.id} 
                    className="flex items-center justify-between p-5 bg-muted/20 rounded-xl hover:bg-muted/40 transition-colors cursor-pointer border border-transparent hover:border-border/30 group"
                    onClick={() => onSelectProject(project.id)}
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 group-hover:scale-110 transition-transform">
                        <FileText className="w-5 h-5 text-primary opacity-60" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-primary group-hover:text-secondary transition-colors">{project.name}</h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          Edited: {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Just now'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={project.status === 'Published' ? 'default' : 'secondary'} className="text-[9px] uppercase font-black tracking-widest px-3 py-0.5">
                        {project.status}
                      </Badge>
                      <Eye className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
                <div className="flex justify-center pt-6">
                  <Button 
                    variant="ghost" 
                    className="text-xs text-muted-foreground hover:text-primary hover:bg-transparent font-bold flex items-center gap-2"
                  >
                    View All Projects <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed border-border/30">
                <Layout className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-sm font-bold text-primary">No Projects Found</p>
                <p className="text-xs text-muted-foreground mb-6">Initialize your first civic brochure draft.</p>
                <Button onClick={onStartNew} variant="outline" size="sm" className="font-bold border-primary/20 hover:bg-primary/5">
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <Card className="border-secondary/20 bg-secondary/5 shadow-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/10 rounded-bl-full -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
            <CardHeader>
              <CardTitle className="text-sm font-black text-secondary flex items-center gap-2 tracking-tight uppercase">
                <TrendingUp className="w-4 h-4" />
                Growth Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[13px] text-secondary/80 leading-relaxed font-medium">
                Brochures with <strong className="text-secondary font-black">QR Codes</strong> see 45% higher citizen engagement. Bridge the gap between paper and digital instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest opacity-70">System Integrity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-primary">API Status</span>
                </div>
                <Badge variant="outline" className="text-[8px] font-black uppercase">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs font-bold text-primary">Auth Vault</span>
                </div>
                <Badge variant="outline" className="text-[8px] font-black uppercase">Secure</Badge>
              </div>
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-bold h-11 group bg-white border-border/40 hover:bg-muted/30"
              >
                <span className="flex items-center"><ShieldCheck className="w-4 h-4 mr-3 text-primary opacity-60" /> Security Protocol</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
