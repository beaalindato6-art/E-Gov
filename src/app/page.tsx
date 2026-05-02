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
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] animate-pulse">Initializing Civic Protocol</p>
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
      <div className="flex min-h-screen bg-[#F8FAFC] text-foreground w-full font-body">
        <Sidebar variant="sidebar" className="border-r border-border/40 bg-white">
          <SidebarHeader className="p-8 pb-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#0F172A] flex items-center justify-center shadow-xl">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black text-[#0F172A] tracking-tighter leading-none">E-Governance Portal</h1>
                <p className="text-[9px] uppercase font-black tracking-[0.2em] mt-1.5 text-muted-foreground/60">
                  {isAdmin ? 'PERSONNEL' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-6 space-y-8">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground/40 px-5 uppercase tracking-[0.2em] mb-4">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-4 w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'dashboard' ? 'bg-[#0F172A] text-white shadow-2xl shadow-primary/30' : 'text-[#0F172A]/60 hover:bg-muted/50'}`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </button>
              
              {isAdmin && (
                <>
                  <button 
                    onClick={() => setView('brochure')}
                    className={`flex items-center gap-4 w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'brochure' ? 'bg-[#0F172A] text-white shadow-2xl shadow-primary/30' : 'text-[#0F172A]/60 hover:bg-muted/50'}`}
                  >
                    <PenTool className="w-5 h-5" />
                    <span>Brochure Designer</span>
                  </button>
                  <button 
                    onClick={() => setView('requests')}
                    className={`flex items-center gap-4 w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'requests' ? 'bg-[#0F172A] text-white shadow-2xl shadow-primary/30' : 'text-[#0F172A]/60 hover:bg-muted/50'}`}
                  >
                    <FileText className="w-5 h-5" />
                    <span>Service Requests</span>
                  </button>
                </>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-black text-muted-foreground/40 px-5 uppercase tracking-[0.2em] mb-4">Settings</p>
              <button 
                onClick={() => setView('account')}
                className={`flex items-center justify-between w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'account' ? 'bg-muted text-[#0F172A]' : 'text-[#0F172A]/60 hover:bg-muted/50'}`}
              >
                <div className="flex items-center gap-4">
                  <Settings className="w-5 h-5" />
                  <span>Account</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-30" />
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-4 w-full px-5 py-4 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </SidebarContent>
          <div className="mt-auto p-8 border-t border-border/40 space-y-6">
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="flex items-center gap-4 w-full px-5 py-2 text-[10px] font-black text-muted-foreground/50 hover:text-[#0F172A] transition-colors uppercase tracking-[0.2em]"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Help Center</span>
            </button>
            <div className="flex items-center gap-4 px-5 py-5 bg-muted/20 rounded-2xl border border-border/40">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${isAdmin ? 'bg-[#0F172A]' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-black truncate text-[#0F172A]">{profile?.firstName || (isAdmin ? 'Admin' : 'Resident')}</p>
                <p className="text-[9px] text-muted-foreground truncate uppercase tracking-widest font-black mt-0.5 opacity-60">
                  {isAdmin ? 'AUTHORIZED' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC]">
          <header className="h-24 border-b border-border/40 bg-white/80 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-10 shrink-0">
            <div className="flex items-center gap-8">
              <SidebarTrigger className="hover:bg-muted rounded-lg" />
              <div className="h-10 w-px bg-border/20 mx-2" />
              <div className="flex flex-col">
                <h2 className="text-base font-black text-[#0F172A] tracking-tighter uppercase">
                  {view === 'dashboard' ? 'Municipal Overview' : view === 'brochure' ? 'Brochure Designer' : view === 'account' ? 'Account Settings' : 'Service Request Ledger'}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] opacity-60">
                    SYSTEM STATUS: OPERATIONAL
                  </p>
                </div>
              </div>
            </div>
            {isAdmin && view === 'dashboard' && (
              <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest bg-secondary/5 text-secondary border-secondary/20 px-4 py-1.5">Live Assets Active</Badge>
            )}
            <div className="flex items-center gap-4">
              <button className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-[#0F172A] hover:bg-muted transition-colors">
                <Activity className="w-4 h-4" />
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-12 lg:p-16">
            {view === 'dashboard' ? (
              isAdmin ? (
                <div className="max-w-[1500px] mx-auto space-y-16 animate-in fade-in duration-700">
                  <ProjectDashboard viewMode="analytics" />
                </div>
              ) : (
                <CitizenDashboard />
              )
            ) : view === 'brochure' ? (
              isAdmin && (
                <div className="max-w-[1500px] mx-auto space-y-16 animate-in fade-in duration-700">
                  <div className="flex flex-col items-center mb-12">
                    <h3 className="text-4xl font-black text-[#0F172A] tracking-tighter">Brochure Designer</h3>
                    <p className="text-muted-foreground font-medium text-lg mt-2">Design professional civic communication assets.</p>
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-96 gap-6 bg-white rounded-3xl border border-dashed border-border/60">
                      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                      <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.2em]">Synchronizing Design Ledger</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                      <div className="xl:col-span-4">
                        <Card className="border-none shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] rounded-[2rem] overflow-hidden bg-white sticky top-32">
                          <CardHeader className="p-10 pb-6 border-b border-border/10 bg-[#0F172A] text-white">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                              </div>
                              <CardTitle className="text-2xl font-black tracking-tight uppercase">Civic Assistant</CardTitle>
                            </div>
                            <CardDescription className="text-white/50 font-bold mt-2">Powered by Municipal AI Orchestrator</CardDescription>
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
                        <div className="relative group">
                          <BrochurePreview data={brochureData} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : view === 'account' ? (
              <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2">
                  <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">Account Settings</h1>
                  <p className="text-muted-foreground font-medium text-lg">Manage your digital identity and access permissions.</p>
                </div>
                
                <Card className="border-border/40 shadow-sm bg-white overflow-hidden rounded-2xl">
                  <CardHeader className="bg-muted/10 border-b border-border/50 p-10">
                    <CardTitle className="text-xl font-black text-[#0F172A]">Profile Information</CardTitle>
                    <CardDescription className="font-medium text-muted-foreground mt-1">Update your personal details and system role information.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-10 space-y-8">
                    <div className="grid grid-cols-2 gap-10">
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">First Name</Label>
                        <Input defaultValue={profile?.firstName || (isAdmin ? 'Admin' : 'Resident')} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Last Name</Label>
                        <Input defaultValue={profile?.lastName || ''} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Municipal Email Address</Label>
                      <Input defaultValue={user?.email || ''} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Current Access Level</Label>
                      <div className={`p-6 rounded-2xl border flex items-center justify-between ${isAdmin ? 'bg-primary/5 border-primary/20' : 'bg-secondary/5 border-secondary/20'}`}>
                        <div className="flex items-center gap-5">
                          <ShieldCheck className={`w-7 h-7 ${isAdmin ? 'text-primary' : 'text-secondary'}`} />
                          <span className={`text-sm font-black uppercase tracking-widest ${isAdmin ? 'text-primary' : 'text-secondary'}`}>
                            {isAdmin ? 'Authorized Personnel (Level 4)' : 'City Resident (Level 1)'}
                          </span>
                        </div>
                        <Badge className="bg-white text-muted-foreground border-border/60 text-[9px] uppercase font-black px-4 py-1.5 shadow-sm">Verified</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && view === 'requests' && (
                <div className="max-w-[1500px] mx-auto animate-in fade-in duration-700">
                  <ProjectDashboard viewMode="requests" />
                </div>
              )
            )}
          </main>
        </SidebarInset>

        <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-0 rounded-3xl border-none shadow-2xl">
            <DialogHeader className="p-12 bg-[#0F172A] text-white">
              <DialogTitle className="flex items-center gap-5 text-4xl font-black uppercase tracking-tight">
                <HelpCircle className="w-12 h-12 text-secondary" />
                E-Governance Hub
              </DialogTitle>
              <DialogDescription className="font-bold text-white/50 tracking-[0.2em] mt-4 uppercase text-xs">
                Official Personnel Knowledge Base • System v2.1.0
              </DialogDescription>
            </DialogHeader>
            <div className="p-12 space-y-12 bg-white">
              <section className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 items-center justify-center flex">
                    <ShieldCheck className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-black text-[#0F172A] uppercase text-base tracking-widest">Personnel Protocols</h3>
                </div>
                <p className="text-base text-foreground/70 leading-relaxed font-medium pl-16">
                  Authorized users can leverage the AI Control Panel in the dashboard workspace to architect professional civic brochures.
                </p>
              </section>
            </div>
            <DialogFooter className="bg-muted/10 p-10 border-t border-border/50">
              <Button onClick={() => setIsHelpOpen(false)} className="bg-[#0F172A] text-white font-black py-7 px-12 text-sm uppercase tracking-[0.2em] rounded-xl w-full sm:w-auto">
                Confirm & Return
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}
