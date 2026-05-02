'use client';

import React, { useState } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, Layout, ChevronRight, FileText, Settings, HelpCircle, LayoutDashboard, Plus, BarChart3, Clock } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { ProjectDashboard } from '@/components/dashboard/ProjectDashboard';

type ViewType = 'dashboard' | 'editor';

export default function CivicPromoterApp() {
  const [view, setView] = useState<ViewType>('dashboard');
  const [brochureData, setBrochureData] = useState<BrochureState>(initialBrochureState);

  const handleUpdate = (updates: Partial<BrochureState>) => {
    setBrochureData(prev => ({ ...prev, ...updates }));
  };

  const navigateToEditor = () => setView('editor');
  const navigateToDashboard = () => setView('dashboard');

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-background text-foreground w-full">
        <Sidebar variant="sidebar" className="border-r border-border bg-white">
          <SidebarHeader className="p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary tracking-tight">CivicPromoter</h1>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-widest">E-Governance Suite</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4 space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Navigation</p>
              <button 
                onClick={navigateToDashboard}
                className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'dashboard' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              <button 
                onClick={navigateToEditor}
                className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'editor' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <Layout className="w-4 h-4" />
                <span>Active Editor</span>
              </button>
            </div>

            {view === 'editor' && (
              <div className="space-y-1 pt-4 border-t">
                <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Editor Tools</p>
                <AIControlPanel 
                  currentData={brochureData} 
                  onContentGenerated={handleUpdate} 
                />
              </div>
            )}

            <div className="pt-4 border-t">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Project Management</p>
              <div className="space-y-1 px-2">
                <button className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span>My Templates</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </button>
                <button className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-primary" />
                    <span>Account Settings</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </button>
              </div>
            </div>
          </SidebarContent>
          <div className="mt-auto p-4 border-t space-y-2">
            <button className="flex items-center gap-2 w-full px-4 py-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors">
              <HelpCircle className="w-4 h-4" />
              <span>Help Center</span>
            </button>
            <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-xs font-bold">
                JD
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">John Doe</p>
                <p className="text-[10px] text-muted-foreground truncate">City Admin</p>
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-background overflow-hidden">
          <header className="h-16 border-b bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div className="h-4 w-px bg-border mx-2" />
              <div className="flex flex-col">
                <h2 className="text-sm font-bold text-primary">
                  {view === 'dashboard' ? 'Overview' : 'Brochure Editor'}
                </h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  {view === 'dashboard' ? 'Welcome back, John' : 'Drafting: City Portal 2024'}
                </p>
              </div>
            </div>
            {view === 'editor' && (
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-secondary/10 rounded-full border border-secondary/20 hidden md:flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Live Preview</span>
                </div>
              </div>
            )}
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-8 scrollbar-hide">
            {view === 'dashboard' ? (
              <ProjectDashboard onStartNew={navigateToEditor} />
            ) : (
              <div className="max-w-[1400px] mx-auto space-y-12">
                <div className="flex flex-col gap-2 text-center mb-4">
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-1">Interactive Layout Editor</span>
                  <h2 className="text-3xl font-extrabold text-primary tracking-tight">Tri-Fold Master View</h2>
                </div>
                
                <div className="relative group">
                  <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] blur-3xl group-hover:bg-primary/10 transition-colors -z-10" />
                  <BrochurePreview data={brochureData} />
                </div>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
