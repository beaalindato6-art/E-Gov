'use client';

import React, { useState } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, Layout, ChevronRight, FileText, Settings, HelpCircle, User } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';

export default function CivicPromoterApp() {
  const [brochureData, setBrochureData] = useState<BrochureState>(initialBrochureState);

  const handleUpdate = (updates: Partial<BrochureState>) => {
    setBrochureData(prev => ({ ...prev, ...updates }));
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-background text-foreground w-full">
        {/* Left Sidebar for Navigation/Dashboard */}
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
          <SidebarContent className="p-4 space-y-8">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Editor Tools</p>
              <AIControlPanel 
                currentData={brochureData} 
                onContentGenerated={handleUpdate} 
              />
            </div>

            <div className="pt-6 border-t">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Project</p>
              <div className="space-y-1 px-2">
                <button className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span>My Brochures</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </button>
                <button className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-primary" />
                    <span>Branding Settings</span>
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
          {/* Header */}
          <header className="h-16 border-b bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div className="h-4 w-px bg-border mx-2" />
              <div className="flex flex-col">
                <h2 className="text-sm font-bold text-primary">Current Project</h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  Drafting: <span className="text-secondary font-semibold">City Portal 2024 Brochure</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 bg-secondary/10 rounded-full border border-secondary/20 hidden md:flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                <span className="text-[10px] font-bold text-secondary uppercase tracking-wider">Live Preview</span>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 overflow-auto p-4 md:p-8 lg:p-12 scrollbar-hide">
            <div className="max-w-[1400px] mx-auto space-y-12">
              <div className="flex flex-col gap-2 text-center mb-4">
                <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-1">Interactive Layout Editor</span>
                <h2 className="text-3xl font-extrabold text-primary tracking-tight">Tri-Fold Master View</h2>
                <p className="text-muted-foreground text-sm max-w-2xl mx-auto">
                  A high-fidelity layout representing your 3-panel professional brochure. Changes in the sidebar automatically sync with the preview below.
                </p>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] blur-3xl group-hover:bg-primary/10 transition-colors -z-10" />
                <BrochurePreview data={brochureData} />
              </div>

              {/* Layout Editor Indicators */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 pb-24">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <Layout className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-primary mb-2">Panel 1: The Vision</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">Focuses on mission and community benefits. Designed to capture immediate attention with citizen-centric imagery.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <Layout className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-primary mb-2">Panel 2: Feature Hub</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">Technical and process-oriented. Explains how the portal works with clear steps and contact accessibility.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <Layout className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-primary mb-2">Panel 3: Brand Identity</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">The cover fold. Establishes the primary authority of the E-Governance portal with bold titles and official iconography.</p>
                </div>
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
