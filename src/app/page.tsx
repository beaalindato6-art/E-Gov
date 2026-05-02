
'use client';

import React, { useState, useEffect } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, Layout, ChevronRight, FileText, Settings, HelpCircle, LayoutDashboard, LogOut, Loader2, ShieldCheck, User, Plus, X, Info, Book } from 'lucide-react';
import { ProjectDashboard } from '@/components/dashboard/ProjectDashboard';
import { CitizenDashboard } from '@/components/dashboard/CitizenDashboard';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Login } from '@/components/auth/Login';
import { doc, collection, addDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

type ViewType = 'dashboard' | 'editor' | 'account';

export default function CivicPromoterApp() {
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

  // CRITICAL: Robust role check including email fallback for the demo account
  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@gov.com';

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

  const handleCreateProject = async () => {
    if (!db || !user?.uid) return;
    try {
      const colRef = collection(db, 'users', user.uid, 'brochureProjects');
      const docRef = await addDoc(colRef, {
        name: `New Portal Brochure ${new Date().toLocaleDateString()}`,
        status: 'Draft',
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        content: initialBrochureState
      });
      setCurrentProjectId(docRef.id);
      setView('editor');
      toast({
        title: "Success",
        description: "New project initialized in municipal ledger.",
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectProject = (id: string) => {
    setCurrentProjectId(id);
    setView('editor');
  };

  const handleLogout = () => signOut(auth);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-[#F8FAFC] text-foreground w-full font-body">
        <Sidebar variant="sidebar" className="border-r border-border/60 bg-white">
          <SidebarHeader className="p-8 pb-10">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-2xl transition-all ${isAdmin ? 'bg-[#0F172A] shadow-primary/20 rotate-0' : 'bg-secondary shadow-secondary/20'}`}>
                <Globe className="w-7 h-7 text-white" />
              </div>
              <div className="overflow-hidden">
                <h1 className="text-xl font-black text-[#0F172A] tracking-tighter leading-none">CivicPromoter</h1>
                <p className={`text-[9px] uppercase font-black tracking-[0.3em] mt-2 ${isAdmin ? 'text-muted-foreground/60' : 'text-secondary'}`}>
                  {isAdmin ? 'PERSONNEL' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-6 space-y-10">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-muted-foreground/30 px-5 uppercase tracking-[0.3em] mb-4">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-4 w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'dashboard' ? 'bg-[#0F172A] text-white shadow-2xl shadow-primary/30 scale-[1.02]' : 'text-[#0F172A]/60 hover:bg-muted hover:text-[#0F172A]'}`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </button>
              
              {isAdmin && (
                <button 
                  onClick={() => {
                    if (currentProjectId) setView('editor');
                    else handleCreateProject();
                  }}
                  className={`flex items-center gap-4 w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'editor' ? 'bg-[#0F172A] text-white shadow-2xl shadow-primary/30 scale-[1.02]' : 'text-[#0F172A]/60 hover:bg-muted hover:text-[#0F172A]'}`}
                >
                  <Layout className="w-5 h-5" />
                  <span>Brochure Editor</span>
                </button>
              )}
            </div>

            {isAdmin && view === 'editor' && (
              <div className="space-y-1 pt-6 border-t border-border/40 animate-in slide-in-from-left duration-500">
                <p className="text-[10px] font-black text-muted-foreground/30 px-5 uppercase tracking-[0.3em] mb-4">Editor Tools</p>
                <div className="px-2">
                  <AIControlPanel 
                    currentData={brochureData} 
                    onContentGenerated={handleUpdate} 
                  />
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-border/40">
              <p className="text-[10px] font-black text-muted-foreground/30 px-5 uppercase tracking-[0.3em] mb-4">Settings</p>
              <div className="space-y-2">
                <button 
                  onClick={() => setView('account')}
                  className={`flex items-center justify-between w-full px-5 py-4 text-sm font-bold rounded-xl transition-all ${view === 'account' ? 'bg-muted text-[#0F172A]' : 'text-[#0F172A]/60 hover:bg-muted hover:text-[#0F172A]'}`}
                >
                  <div className="flex items-center gap-4">
                    <Settings className="w-5 h-5" />
                    <span>Account</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-30" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-between w-full px-5 py-4 text-sm font-bold text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                >
                  <div className="flex items-center gap-4">
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </div>
                </button>
              </div>
            </div>
          </SidebarContent>
          <div className="mt-auto p-8 border-t border-border/40 space-y-6">
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="flex items-center gap-4 w-full px-5 py-2 text-[10px] font-black text-muted-foreground/50 hover:text-[#0F172A] transition-colors uppercase tracking-[0.3em]"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Help Center</span>
            </button>
            <div className="flex items-center gap-4 px-5 py-5 bg-muted/40 rounded-2xl border border-border/40 group hover:bg-muted transition-colors">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm ${isAdmin ? 'bg-[#0F172A]' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-black truncate text-[#0F172A]">{profile?.firstName || (isAdmin ? 'Admin' : 'Resident')}</p>
                <p className="text-[9px] text-muted-foreground truncate uppercase tracking-widest font-bold mt-0.5">
                  {isAdmin ? 'AUTHORIZED' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC] overflow-hidden">
          <header className="h-20 border-b border-border/40 bg-white/80 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-10 shrink-0">
            <div className="flex items-center gap-8">
              <SidebarTrigger className="hover:bg-muted rounded-lg" />
              <div className="h-8 w-px bg-border/40 mx-2" />
              <div className="flex flex-col">
                <h2 className="text-sm font-black text-[#0F172A] tracking-tight">
                  {view === 'dashboard' ? (isAdmin ? 'Personnel Management Hub' : 'Citizen Portal') : view === 'account' ? 'Account Settings' : 'Brochure Editor'}
                </h2>
                <p className="text-[9px] text-muted-foreground flex items-center gap-2 font-black uppercase tracking-[0.2em] mt-1">
                  {view === 'dashboard' ? `SYSTEM STATUS: OPERATIONAL` : view === 'account' ? 'Manage credentials' : `Active Project: ${loadedProject?.name || 'Loading...'}`}
                </p>
              </div>
            </div>
            {isAdmin && view === 'editor' && (
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest bg-secondary/5 text-secondary border-secondary/20 px-3 py-1">Live Editing</Badge>
              </div>
            )}
          </header>

          <main className="flex-1 overflow-auto p-12 lg:p-16">
            {view === 'dashboard' ? (
              isAdmin ? (
                <ProjectDashboard 
                  onStartNew={handleCreateProject} 
                  onSelectProject={handleSelectProject}
                />
              ) : (
                <CitizenDashboard />
              )
            ) : view === 'account' ? (
              <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2">
                  <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">Account Settings</h1>
                  <p className="text-muted-foreground font-medium text-lg">Manage your digital identity and access permissions.</p>
                </div>
                
                <Card className="border-border/40 shadow-2xl shadow-primary/5 bg-white overflow-hidden rounded-2xl">
                  <CardHeader className="bg-muted/5 border-b border-border/50 p-10">
                    <CardTitle className="text-xl font-black text-[#0F172A]">Profile Information</CardTitle>
                    <CardDescription className="font-medium text-muted-foreground mt-1">Update your personal details and system role information.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-10 space-y-8">
                    <div className="grid grid-cols-2 gap-10">
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">First Name</Label>
                        <Input defaultValue={profile?.firstName || (isAdmin ? 'Admin' : 'Resident')} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Last Name</Label>
                        <Input defaultValue={profile?.lastName || ''} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Municipal Email Address</Label>
                      <Input defaultValue={user?.email || ''} readOnly className="bg-muted/30 h-14 font-bold text-[#0F172A] rounded-xl border-border/40" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Current Access Level</Label>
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
                    <Button 
                      className="w-full mt-10 bg-[#0F172A] text-white font-black py-8 text-sm uppercase tracking-[0.3em] shadow-2xl shadow-primary/30 rounded-xl" 
                      onClick={() => toast({ title: "Access Restricted", description: "Profile updates require City Hall administrative override." })}
                    >
                      Request Modification
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && (
                <div className="max-w-[1500px] mx-auto space-y-20 animate-in fade-in duration-1000">
                  <div className="flex flex-col gap-4 text-center mb-10">
                    <span className="text-[13px] font-black text-secondary uppercase tracking-[0.5em] mb-1">Advanced Layout Architect</span>
                    <h2 className="text-5xl font-black text-[#0F172A] tracking-tighter leading-none">Tri-Fold Master Interface</h2>
                    <div className="w-24 h-1.5 bg-secondary mx-auto rounded-full mt-6" />
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-96 gap-6 bg-white rounded-3xl border border-dashed border-border/60">
                      <Loader2 className="h-20 w-20 animate-spin text-primary opacity-5" />
                      <div className="text-center">
                        <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.4em] animate-pulse">Synchronizing with Municipal Database</p>
                        <p className="text-[10px] text-muted-foreground mt-3 font-bold italic">Establishing secure TLS 1.3 connection...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="absolute -inset-10 bg-primary/5 rounded-[4rem] blur-[120px] group-hover:bg-primary/10 transition-all duration-1000 -z-10" />
                      <BrochurePreview data={brochureData} />
                    </div>
                  )}
                </div>
              )
            )}
          </main>
        </SidebarInset>

        <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-0 rounded-3xl border-none shadow-2xl">
            <DialogHeader className="p-12 bg-[#0F172A] text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-secondary/10 rounded-bl-full -mr-20 -mt-20 blur-3xl" />
              <DialogTitle className="flex items-center gap-5 text-4xl font-black uppercase tracking-tight relative z-10">
                <HelpCircle className="w-12 h-12 text-secondary" />
                CivicPromoter Hub
              </DialogTitle>
              <DialogDescription className="font-bold text-white/50 tracking-[0.3em] mt-4 uppercase text-xs relative z-10">
                Official Personnel Knowledge Base • System v2.1.0
              </DialogDescription>
            </DialogHeader>
            <div className="p-12 space-y-12 bg-white">
              <section className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center">
                    <ShieldCheck className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-black text-[#0F172A] uppercase text-base tracking-widest">Personnel Protocols</h3>
                </div>
                <p className="text-base text-foreground/70 leading-relaxed font-medium pl-16">
                  Authorized users can leverage the **AI Control Panel** to architect professional civic brochures. The Imagen 4.0 integration allows for pixel-perfect image synthesis based on specific municipal mission statements.
                </p>
              </section>
              <section className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/5 flex items-center justify-center">
                    <Globe className="w-7 h-7 text-secondary" />
                  </div>
                  <h3 className="font-black text-[#0F172A] uppercase text-base tracking-widest">Resident Engagement</h3>
                </div>
                <p className="text-base text-foreground/70 leading-relaxed font-medium pl-16">
                  The Citizen Portal provides a secure endpoint for permit processing and document acquisition. All interactions are logged in the secure municipal ledger with unique tracking identifiers.
                </p>
              </section>
              <div className="bg-muted/30 p-10 rounded-3xl border border-border/50">
                <h4 className="text-[11px] font-black text-[#0F172A] uppercase tracking-[0.3em] mb-6">Quick Technical Support</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 bg-white rounded-2xl shadow-sm border border-border/40">
                    <p className="text-[10px] font-black text-muted-foreground/50 uppercase mb-2 tracking-widest">Registry Support</p>
                    <p className="text-base font-bold text-primary">registry@gov.com</p>
                  </div>
                  <div className="p-6 bg-white rounded-2xl shadow-sm border border-border/40">
                    <p className="text-[10px] font-black text-muted-foreground/50 uppercase mb-2 tracking-widest">System Uptime</p>
                    <p className="text-base font-bold text-secondary">99.98% Operational</p>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="bg-muted/10 p-10 border-t border-border/50">
              <Button onClick={() => setIsHelpOpen(false)} className="bg-[#0F172A] hover:bg-[#1E293B] text-white font-black py-8 px-20 text-sm uppercase tracking-[0.3em] shadow-2xl shadow-primary/30 w-full sm:w-auto rounded-xl">
                Confirm & Return
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}
