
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
      <div className="flex min-h-screen bg-background text-foreground w-full font-body">
        <Sidebar variant="sidebar" className="border-r border-border bg-white">
          <SidebarHeader className="p-8 border-b border-border/50">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-2xl transition-all ${isAdmin ? 'bg-primary shadow-primary/20 rotate-3' : 'bg-secondary shadow-secondary/20'}`}>
                <Globe className="w-7 h-7 text-white" />
              </div>
              <div className="overflow-hidden">
                <h1 className="text-xl font-black text-primary tracking-tighter leading-none">CivicPromoter</h1>
                <p className={`text-[10px] uppercase font-black tracking-[0.2em] mt-1.5 ${isAdmin ? 'text-primary/60' : 'text-secondary'}`}>
                  {isAdmin ? 'PERSONNEL' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-6 space-y-8">
            <div className="space-y-1">
              <p className="text-[11px] font-black text-muted-foreground/40 px-4 py-4 uppercase tracking-[0.2em]">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-4 w-full px-5 py-3.5 text-sm font-bold rounded-lg transition-all ${view === 'dashboard' ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' : 'text-primary/60 hover:bg-muted hover:text-primary'}`}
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
                  className={`flex items-center gap-4 w-full px-5 py-3.5 text-sm font-bold rounded-lg transition-all ${view === 'editor' ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]' : 'text-primary/60 hover:bg-muted hover:text-primary'}`}
                >
                  <Layout className="w-5 h-5" />
                  <span>Brochure Editor</span>
                </button>
              )}
            </div>

            {isAdmin && view === 'editor' && (
              <div className="space-y-1 pt-4 border-t border-border/50 animate-in slide-in-from-left duration-500">
                <p className="text-[11px] font-black text-muted-foreground/40 px-4 py-4 uppercase tracking-[0.2em]">Editor Tools</p>
                <div className="px-2">
                  <AIControlPanel 
                    currentData={brochureData} 
                    onContentGenerated={handleUpdate} 
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-border/50">
              <p className="text-[11px] font-black text-muted-foreground/40 px-4 py-4 uppercase tracking-[0.2em]">Settings</p>
              <div className="space-y-2">
                <button 
                  onClick={() => setView('account')}
                  className={`flex items-center justify-between w-full px-5 py-3 text-sm font-bold rounded-lg transition-all ${view === 'account' ? 'bg-muted text-primary' : 'text-primary/60 hover:bg-muted hover:text-primary'}`}
                >
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5" />
                    <span>Account</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-between w-full px-5 py-3 text-sm font-bold text-destructive hover:bg-destructive/10 rounded-lg transition-all"
                >
                  <div className="flex items-center gap-3">
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </div>
                </button>
              </div>
            </div>
          </SidebarContent>
          <div className="mt-auto p-6 border-t border-border/50 space-y-4">
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="flex items-center gap-3 w-full px-4 py-2 text-xs font-black text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Help Center</span>
            </button>
            <div className="flex items-center gap-4 px-5 py-4 bg-muted/40 rounded-xl overflow-hidden border border-border/50 group hover:bg-muted transition-colors">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm ${isAdmin ? 'bg-primary' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-black truncate text-primary">{profile?.firstName || (isAdmin ? 'Admin' : 'Resident')}</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase tracking-tighter font-bold">
                  {isAdmin ? 'AUTHORIZED' : 'RESIDENT'}
                </p>
              </div>
            </div>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F9FBFC] overflow-hidden">
          <header className="h-20 border-b border-border/50 bg-white/80 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-10 shrink-0">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="hover:bg-muted" />
              <div className="h-6 w-px bg-border/50 mx-2" />
              <div className="flex flex-col">
                <h2 className="text-sm font-black text-primary tracking-tight">
                  {view === 'dashboard' ? (isAdmin ? 'Personnel Management Hub' : 'Citizen Portal') : view === 'account' ? 'Account Settings' : 'Brochure Editor'}
                </h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-2 font-bold uppercase tracking-widest">
                  {view === 'dashboard' ? `System Status: Operational` : view === 'account' ? 'Manage credentials' : `Active Project: ${loadedProject?.name || 'Loading...'}`}
                </p>
              </div>
            </div>
            {isAdmin && view === 'editor' && (
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-[0.2em] bg-secondary/10 text-secondary border-secondary/20 px-4 py-1.5">Live Ledger Mode</Badge>
              </div>
            )}
          </header>

          <main className="flex-1 overflow-auto p-10 lg:p-14">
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
              <div className="max-w-3xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2">
                  <h1 className="text-4xl font-black text-primary tracking-tighter">Account Settings</h1>
                  <p className="text-muted-foreground font-medium">Manage your digital identity and access permissions.</p>
                </div>
                
                <Card className="border-border/40 shadow-xl shadow-primary/5 bg-white overflow-hidden">
                  <CardHeader className="bg-muted/5 border-b border-border/50 p-8">
                    <CardTitle className="text-xl font-black text-primary">Profile Information</CardTitle>
                    <CardDescription className="font-medium text-muted-foreground">Update your personal details and system role information.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label className="text-[11px] font-black uppercase tracking-widest opacity-60">First Name</Label>
                        <Input defaultValue={profile?.firstName || (isAdmin ? 'Admin' : 'Resident')} readOnly className="bg-muted h-12 font-bold text-primary" />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[11px] font-black uppercase tracking-widest opacity-60">Last Name</Label>
                        <Input defaultValue={profile?.lastName || ''} readOnly className="bg-muted h-12 font-bold text-primary" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[11px] font-black uppercase tracking-widest opacity-60">Municipal Email Address</Label>
                      <Input defaultValue={user?.email || ''} readOnly className="bg-muted h-12 font-bold text-primary" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[11px] font-black uppercase tracking-widest opacity-60">Current Access Level</Label>
                      <div className={`p-4 rounded-xl border flex items-center justify-between ${isAdmin ? 'bg-primary/5 border-primary/20' : 'bg-secondary/5 border-secondary/20'}`}>
                        <div className="flex items-center gap-3">
                          <ShieldCheck className={`w-5 h-5 ${isAdmin ? 'text-primary' : 'text-secondary'}`} />
                          <span className={`text-sm font-black uppercase tracking-widest ${isAdmin ? 'text-primary' : 'text-secondary'}`}>
                            {isAdmin ? 'Authorized Personnel (Level 4)' : 'City Resident (Level 1)'}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[9px] uppercase font-black">Verified</Badge>
                      </div>
                    </div>
                    <Button 
                      className="w-full mt-8 bg-primary text-white font-black py-7 text-sm uppercase tracking-[0.2em] shadow-xl shadow-primary/20" 
                      onClick={() => toast({ title: "Access Restricted", description: "Profile updates require City Hall administrative override." })}
                    >
                      Request Modification
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && (
                <div className="max-w-[1500px] mx-auto space-y-16 animate-in fade-in duration-1000">
                  <div className="flex flex-col gap-3 text-center mb-6">
                    <span className="text-[12px] font-black text-secondary uppercase tracking-[0.4em] mb-1">Advanced Layout Architect</span>
                    <h2 className="text-4xl font-black text-primary tracking-tighter leading-none">Tri-Fold Master Interface</h2>
                    <div className="w-24 h-1.5 bg-secondary mx-auto rounded-full mt-4" />
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-96 gap-6 bg-white rounded-3xl border border-dashed border-border/60">
                      <Loader2 className="h-16 w-16 animate-spin text-primary opacity-10" />
                      <div className="text-center">
                        <p className="text-[11px] text-muted-foreground font-black uppercase tracking-[0.3em] animate-pulse">Synchronizing with Municipal Database</p>
                        <p className="text-[9px] text-muted-foreground mt-2 font-bold italic">Establishing secure TLS 1.3 connection...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="absolute -inset-10 bg-primary/5 rounded-[4rem] blur-[100px] group-hover:bg-primary/10 transition-all duration-1000 -z-10" />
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
            <DialogHeader className="p-10 bg-primary text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-bl-full -mr-20 -mt-20 blur-2xl" />
              <DialogTitle className="flex items-center gap-4 text-3xl font-black uppercase tracking-tight relative z-10">
                <HelpCircle className="w-10 h-10 text-secondary" />
                CivicPromoter Hub
              </DialogTitle>
              <DialogDescription className="font-bold text-white/60 tracking-widest mt-2 uppercase text-xs relative z-10">
                Official Personnel Knowledge Base • System v2.1.0
              </DialogDescription>
            </DialogHeader>
            <div className="p-10 space-y-10 bg-white">
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-black text-primary uppercase text-sm tracking-widest">Personnel Protocols</h3>
                </div>
                <p className="text-sm text-foreground/70 leading-relaxed font-medium pl-13">
                  Authorized users can leverage the **AI Control Panel** to architect professional civic brochures. The Imagen 4.0 integration allows for pixel-perfect image synthesis based on specific municipal mission statements.
                </p>
              </section>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary/5 flex items-center justify-center">
                    <Globe className="w-6 h-6 text-secondary" />
                  </div>
                  <h3 className="font-black text-primary uppercase text-sm tracking-widest">Resident Engagement</h3>
                </div>
                <p className="text-sm text-foreground/70 leading-relaxed font-medium pl-13">
                  The Citizen Portal provides a secure endpoint for permit processing and document acquisition. All interactions are logged in the secure municipal ledger with unique tracking identifiers.
                </p>
              </section>
              <div className="bg-muted/30 p-8 rounded-2xl border border-border/50">
                <h4 className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-4">Quick Technical Support</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white rounded-xl shadow-sm border border-border/50">
                    <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Registry Support</p>
                    <p className="text-sm font-bold text-primary">registry@gov.com</p>
                  </div>
                  <div className="p-4 bg-white rounded-xl shadow-sm border border-border/50">
                    <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">System Uptime</p>
                    <p className="text-sm font-bold text-secondary">99.98% Operational</p>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter className="bg-muted/10 p-8 border-t border-border/50">
              <Button onClick={() => setIsHelpOpen(false)} className="bg-primary hover:bg-primary/90 text-white font-black py-7 px-16 text-sm uppercase tracking-[0.2em] shadow-xl shadow-primary/20 w-full sm:w-auto">
                Confirm & Return
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}
