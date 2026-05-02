'use client';

import React, { useState, useEffect } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, ChevronRight, FileText, Settings, HelpCircle, LayoutDashboard, LogOut, Loader2, ShieldCheck, User, Activity, Sparkles, PenTool } from 'lucide-react';
import { ProjectDashboard } from '@/components/dashboard/ProjectDashboard';
import { CitizenDashboard } from '@/components/dashboard/CitizenDashboard';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Login } from '@/components/auth/Login';
import { doc, collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

type ViewType = 'dashboard' | 'account' | 'requests' | 'brochure';

export default function EGovernancePortalApp() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [view, setView] = useState<ViewType>('dashboard');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [brochureData, setBrochureData] = useState<BrochureState>(initialBrochureState);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // User Profile
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  // Robust role check
  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@gov.com';

  // Fetch or Create an initial project for admin
  useEffect(() => {
    async function initProject() {
      if (!db || !user?.uid || !isAdmin || currentProjectId) return;
      
      const colRef = collection(db, 'users', user.uid, 'brochureProjects');
      const q = query(colRef, limit(1));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        setCurrentProjectId(snapshot.docs[0].id);
      } else {
        const docRef = await addDoc(colRef, {
          name: "Main Portal Brochure",
          status: 'Draft',
          userId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          content: initialBrochureState
        });
        setCurrentProjectId(docRef.id);
      }
    }
    initProject();
  }, [db, user?.uid, isAdmin, currentProjectId]);

  // Active Project Document
  const activeProjectRef = useMemoFirebase(() => {
    if (!db || !user?.uid || !currentProjectId) return null;
    return doc(db, 'users', user.uid, 'brochureProjects', currentProjectId);
  }, [db, user?.uid, currentProjectId]);
  const { data: loadedProject, isLoading: isProjectLoading } = useDoc(activeProjectRef);

  // Sync state when a project is loaded
  useEffect(() => {
    if (loadedProject) {
      setBrochureData(loadedProject.content || initialBrochureState);
    }
  }, [loadedProject]);

  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-6">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-10" />
          <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.4em] animate-pulse">Initializing Portal</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const handleUpdate = (updates: Partial<BrochureState>) => {
    const newData = { ...brochureData, ...updates };
    setBrochureData(newData);
    
    if (activeProjectRef) {
      updateDocumentNonBlocking(activeProjectRef, {
        content: newData,
        updatedAt: serverTimestamp()
      });
    }
  };

  const handleLogout = () => signOut(auth);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-[#FDFDFD] text-foreground w-full font-body">
        <Sidebar variant="sidebar" className="border-r border-border/30 bg-white">
          <SidebarHeader className="p-10 pb-12">
            <div className="flex items-center gap-5">
              <div className="w-11 h-11 rounded-xl bg-[#0F172A] flex items-center justify-center shadow-lg">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-lg font-black text-[#0F172A] tracking-tighter leading-none">E-Governance</h1>
                <p className="text-[8px] uppercase font-black tracking-[0.3em] mt-2 text-muted-foreground/40">
                  {isAdmin ? 'PERSONNEL' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-8 space-y-10">
            <div className="space-y-1">
              <p className="text-[9px] font-black text-muted-foreground/30 px-4 uppercase tracking-[0.3em] mb-6">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-4 w-full px-4 py-4 text-xs font-black rounded-xl transition-all ${view === 'dashboard' ? 'bg-[#0F172A] text-white shadow-xl shadow-primary/10' : 'text-[#0F172A]/40 hover:bg-muted/30 hover:text-[#0F172A]'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview</span>
              </button>
              
              {isAdmin && (
                <>
                  <button 
                    onClick={() => setView('brochure')}
                    className={`flex items-center gap-4 w-full px-4 py-4 text-xs font-black rounded-xl transition-all ${view === 'brochure' ? 'bg-[#0F172A] text-white shadow-xl shadow-primary/10' : 'text-[#0F172A]/40 hover:bg-muted/30 hover:text-[#0F172A]'}`}
                  >
                    <PenTool className="w-4 h-4" />
                    <span>Designer</span>
                  </button>
                  <button 
                    onClick={() => setView('requests')}
                    className={`flex items-center gap-4 w-full px-4 py-4 text-xs font-black rounded-xl transition-all ${view === 'requests' ? 'bg-[#0F172A] text-white shadow-xl shadow-primary/10' : 'text-[#0F172A]/40 hover:bg-muted/30 hover:text-[#0F172A]'}`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Ledger</span>
                  </button>
                </>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-[9px] font-black text-muted-foreground/30 px-4 uppercase tracking-[0.3em] mb-6">System</p>
              <button 
                onClick={() => setView('account')}
                className={`flex items-center justify-between w-full px-4 py-4 text-xs font-black rounded-xl transition-all ${view === 'account' ? 'bg-muted text-[#0F172A]' : 'text-[#0F172A]/40 hover:bg-muted/30'}`}
              >
                <div className="flex items-center gap-4">
                  <Settings className="w-4 h-4" />
                  <span>Account</span>
                </div>
                <ChevronRight className="w-3 h-3 opacity-20" />
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-4 w-full px-4 py-4 text-xs font-black text-rose-500/60 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </SidebarContent>
          <div className="mt-auto p-8 border-t border-border/20">
            <div className="flex items-center gap-4 px-4 py-4 bg-muted/30 rounded-2xl border border-border/10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${isAdmin ? 'bg-[#0F172A]' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-[11px] font-black truncate text-[#0F172A]">{profile?.firstName || (isAdmin ? 'Admin' : 'Resident')}</p>
                <p className="text-[8px] text-muted-foreground/50 truncate uppercase tracking-widest font-black mt-0.5">
                  {isAdmin ? 'SECURE NODE' : 'VERIFIED'}
                </p>
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#FDFDFD]">
          <header className="h-20 border-b border-border/20 bg-white/50 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-10 shrink-0">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-muted rounded-lg opacity-40 hover:opacity-100 transition-opacity" />
              <div className="flex flex-col">
                <h2 className="text-[10px] font-black text-[#0F172A] tracking-[0.3em] uppercase opacity-40">
                  {view === 'dashboard' ? 'Municipal Overview' : view === 'brochure' ? 'Brochure Designer' : view === 'account' ? 'Account Settings' : 'Request Ledger'}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 bg-muted/20 rounded-full border border-border/10">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">System Operational</span>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-12 lg:p-20">
            {view === 'dashboard' ? (
              isAdmin ? (
                <div className="max-w-[1400px] mx-auto animate-in fade-in duration-700">
                  <ProjectDashboard viewMode="analytics" />
                </div>
              ) : (
                <CitizenDashboard />
              )
            ) : view === 'brochure' ? (
              isAdmin && (
                <div className="max-w-[1400px] mx-auto space-y-20 animate-in fade-in duration-700">
                  <div className="flex flex-col items-center text-center">
                    <h3 className="text-5xl font-black text-[#0F172A] tracking-tighter">Brochure Designer</h3>
                    <p className="text-muted-foreground/60 font-black uppercase tracking-[0.3em] text-[10px] mt-4">High-Fidelity Civic Assets</p>
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-96 gap-6">
                      <Loader2 className="h-8 w-8 animate-spin text-primary opacity-10" />
                      <p className="text-[9px] text-muted-foreground/40 font-black uppercase tracking-[0.3em]">Synchronizing Design Data</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
                      <div className="xl:col-span-4">
                        <Card className="border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] rounded-[2.5rem] overflow-hidden bg-white sticky top-32">
                          <CardHeader className="p-10 pb-6 border-b border-border/5 bg-[#0F172A] text-white">
                            <div className="flex items-center gap-4">
                              <Sparkles className="w-5 h-5 text-secondary" />
                              <CardTitle className="text-lg font-black tracking-tight uppercase">AI Orchestrator</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent className="p-10">
                            <AIControlPanel 
                              currentData={brochureData} 
                              onContentGenerated={handleUpdate} 
                            />
                          </CardContent>
                        </Card>
                      </div>

                      <div className="xl:col-span-8">
                        <BrochurePreview data={brochureData} />
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : view === 'account' ? (
              <div className="max-w-3xl mx-auto space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-4">
                  <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">Account</h1>
                  <p className="text-muted-foreground/60 font-black uppercase tracking-[0.3em] text-[10px]">Security Node Identification</p>
                </div>
                
                <Card className="border-border/20 shadow-sm bg-white overflow-hidden rounded-[2.5rem]">
                  <CardHeader className="bg-muted/10 border-b border-border/10 p-12">
                    <CardTitle className="text-xl font-black text-[#0F172A]">Personnel Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="p-12 space-y-10">
                    <div className="grid grid-cols-2 gap-12">
                      <div className="space-y-3">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-40">Name String</Label>
                        <Input defaultValue={(profile?.firstName || '') + ' ' + (profile?.lastName || '')} readOnly className="bg-muted/30 h-14 font-black text-[#0F172A] rounded-2xl border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-40">System Role</Label>
                        <Input defaultValue={profile?.role || ''} readOnly className="bg-muted/30 h-14 font-black text-[#0F172A] rounded-2xl border-none px-6 uppercase tracking-widest" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-40">Authorized Email</Label>
                      <Input defaultValue={user?.email || ''} readOnly className="bg-muted/30 h-14 font-black text-[#0F172A] rounded-2xl border-none px-6" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && view === 'requests' && (
                <div className="max-w-[1400px] mx-auto animate-in fade-in duration-700">
                  <ProjectDashboard viewMode="requests" />
                </div>
              )
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
