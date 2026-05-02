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
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest animate-pulse">Initializing Civic Protocol...</p>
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
        title: "Project Created",
        description: "Your new brochure draft is ready in the editor.",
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
      <div className="flex min-h-screen bg-background text-foreground w-full">
        <Sidebar variant="sidebar" className="border-r border-border bg-white">
          <SidebarHeader className="p-6 border-b">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all ${isAdmin ? 'bg-primary shadow-primary/20 rotate-3' : 'bg-secondary shadow-secondary/20'}`}>
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary tracking-tight">CivicPromoter</h1>
                <p className={`text-[10px] uppercase font-bold tracking-widest ${isAdmin ? 'text-primary' : 'text-secondary'}`}>
                  {isAdmin ? 'Personnel' : 'Resident'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4 space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'dashboard' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              
              {isAdmin && (
                <button 
                  onClick={() => {
                    if (currentProjectId) setView('editor');
                    else handleCreateProject();
                  }}
                  className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'editor' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  <Layout className="w-4 h-4" />
                  <span>Brochure Editor</span>
                </button>
              )}
            </div>

            {isAdmin && view === 'editor' && (
              <div className="space-y-1 pt-4 border-t animate-in slide-in-from-left duration-300">
                <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Editor Tools</p>
                <div className="px-2">
                  <AIControlPanel 
                    currentData={brochureData} 
                    onContentGenerated={handleUpdate} 
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Settings</p>
              <div className="space-y-1 px-2">
                <button 
                  onClick={() => setView('account')}
                  className={`flex items-center justify-between w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${view === 'account' ? 'bg-muted text-primary' : 'text-foreground hover:bg-muted'}`}
                >
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-primary" />
                    <span>Account</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </div>
                </button>
              </div>
            </div>
          </SidebarContent>
          <div className="mt-auto p-4 border-t space-y-2">
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="flex items-center gap-2 w-full px-4 py-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Help Center</span>
            </button>
            <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-lg overflow-hidden border border-border/50">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${isAdmin ? 'bg-primary shadow-sm' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">{profile?.firstName || (isAdmin ? 'Admin' : 'Resident')}</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase tracking-tighter font-medium">
                  {isAdmin ? 'Authorized Personnel' : 'City Resident'}
                </p>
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
                  {view === 'dashboard' ? (isAdmin ? 'Personnel Management Hub' : 'Citizen Portal') : view === 'account' ? 'Account Settings' : 'Brochure Editor'}
                </h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium">
                  {view === 'dashboard' ? `System Status: Operational` : view === 'account' ? 'Manage your credentials' : `Active Project: ${loadedProject?.name || 'Untitled'}`}
                </p>
              </div>
            </div>
            {isAdmin && view === 'editor' && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest bg-secondary/5 text-secondary border-secondary/20 px-3">Live Editing</Badge>
              </div>
            )}
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-8">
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
              <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="text-3xl font-extrabold text-primary tracking-tight">Account Settings</h1>
                <Card className="border-border/40 shadow-sm">
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your personal details and role information.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input defaultValue={profile?.firstName || (isAdmin ? 'Admin' : 'Resident')} readOnly className="bg-muted" />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input defaultValue={profile?.lastName || ''} readOnly className="bg-muted" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input defaultValue={user?.email || ''} readOnly className="bg-muted" />
                    </div>
                    <div className="space-y-2">
                      <Label>Access Level</Label>
                      <Input defaultValue={isAdmin ? 'Authorized Personnel (Root)' : 'City Resident'} readOnly className="bg-muted font-bold text-primary" />
                    </div>
                    <Button 
                      className="w-full mt-4 bg-primary text-white font-bold" 
                      onClick={() => toast({ title: "Restricted Access", description: "Profile updates require City Hall administrative overrides." })}
                    >
                      Request Information Update
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && (
                <div className="max-w-[1400px] mx-auto space-y-12 animate-in fade-in duration-700">
                  <div className="flex flex-col gap-2 text-center mb-4">
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-1">Interactive Layout Editor</span>
                    <h2 className="text-3xl font-extrabold text-primary tracking-tight">Tri-Fold Master View</h2>
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-4">
                      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest animate-pulse">Synchronizing Firestore Data...</p>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] blur-3xl group-hover:bg-primary/10 transition-colors -z-10" />
                      <BrochurePreview data={brochureData} />
                    </div>
                  )}
                </div>
              )
            )}
          </main>
        </SidebarInset>

        <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-2xl font-black text-primary uppercase tracking-tight">
                <HelpCircle className="w-6 h-6 text-secondary" />
                CivicPromoter Hub
              </DialogTitle>
              <DialogDescription className="font-bold text-primary opacity-60">
                Official User Documentation • Version 2.1
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-6 border-y my-2">
              <section className="space-y-2">
                <h3 className="font-black text-primary flex items-center gap-2 uppercase text-xs tracking-[0.2em]">
                  <ShieldCheck className="w-4 h-4 text-secondary" /> Personnel Protocol
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                  Authorized personnel can use the **AI Control Panel** to generate and refine civic brochures. The Imagen 4.0 integration allows for professional image generation based on mission statements.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="font-black text-primary flex items-center gap-2 uppercase text-xs tracking-[0.2em]">
                  <Globe className="w-4 h-4 text-secondary" /> Citizen Access
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                  Residents have a dedicated interface for permit applications and document requests. All submissions are tracked via unique IDs stored in the municipal ledger.
                </p>
              </section>
            </div>
            <DialogFooter className="bg-muted/30 p-4 -mx-6 -mb-6 border-t">
              <Button onClick={() => setIsHelpOpen(false)} className="bg-primary text-white font-black px-12">Return to Dashboard</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}
