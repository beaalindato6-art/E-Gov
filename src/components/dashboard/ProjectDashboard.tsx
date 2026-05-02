
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Clock, BarChart3, Users, ArrowUpRight, Search, Eye, Loader2 } from 'lucide-react';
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

  const stats = [
    { label: 'Total Brochures', value: projects?.length || '0', icon: FileText, change: projects?.length ? '+Live' : 'No data', color: 'text-blue-600' },
    { label: 'Active Drafts', value: projects?.filter(p => p.status === 'Draft').length || '0', icon: Clock, change: 'In progress', color: 'text-amber-600' },
    { label: 'Engagement', value: '2.4k', icon: BarChart3, change: '+12% vs last week', color: 'text-green-600' },
    { label: 'Team Members', value: '1', icon: Users, change: 'City Admin Dept', color: 'text-purple-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Project Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your civic communication assets and tracking.</p>
        </div>
        <Button onClick={onStartNew} className="bg-primary hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Create New Brochure
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                {stat.label}
              </CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                {stat.change.startsWith('+') ? <ArrowUpRight className="w-2 h-2 text-green-500" /> : null}
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-border/50 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Projects</CardTitle>
                <CardDescription>Your recently modified brochure designs from Firestore.</CardDescription>
              </div>
              <div className="relative w-48 hidden sm:block">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search projects..." className="pl-8 h-9 text-xs" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
                <p className="text-xs text-muted-foreground">Fetching your collection...</p>
              </div>
            ) : projects && projects.length > 0 ? (
              <div className="relative overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase border-b border-border bg-muted/30">
                    <tr>
                      <th className="px-4 py-3 font-bold">Project Name</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                      <th className="px-4 py-3 font-bold">Last Edited</th>
                      <th className="px-4 py-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {projects.map((project) => (
                      <tr key={project.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-4 font-semibold text-primary">{project.name}</td>
                        <td className="px-4 py-4">
                          <Badge variant={project.status === 'Published' ? 'default' : project.status === 'Draft' ? 'secondary' : 'outline'} className="text-[10px] uppercase font-bold px-2 py-0">
                            {project.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-xs text-muted-foreground">
                          {project.updatedAt?.toDate ? project.updatedAt.toDate().toLocaleDateString() : 'Just now'}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                            onClick={() => onSelectProject(project.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-muted/20 rounded-lg border-2 border-dashed border-border/50">
                <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-sm font-bold text-primary">No projects yet</p>
                <p className="text-xs text-muted-foreground mb-6">Create your first brochure to get started.</p>
                <Button onClick={onStartNew} variant="outline" size="sm">
                  Create New
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5 shadow-none">
            <CardHeader>
              <CardTitle className="text-sm font-bold text-primary flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Growth Tip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-primary/80 leading-relaxed">
                Brochures with a <strong>QR Code</strong> see 45% higher engagement. Use our built-in QR generator to bridge the gap between paper and portal.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start text-xs font-medium h-9">
                <FileText className="w-3.5 h-3.5 mr-2 text-primary" />
                Import Brand Assets
              </Button>
              <Button variant="outline" className="w-full justify-start text-xs font-medium h-9">
                <Users className="w-3.5 h-3.5 mr-2 text-primary" />
                Manage Team Access
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
