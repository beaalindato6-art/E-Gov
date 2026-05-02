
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

  const isAdmin = profile?.role === 'admin';
  const isCitizen = profile?.role === 'citizen';

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
        description: "Your new brochure draft is ready.",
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
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${isAdmin ? 'bg-primary shadow-primary/20' : 'bg-secondary shadow-secondary/20'}`}>
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary tracking-tight">CivicPromoter</h1>
                <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-widest">
                  {isAdmin ? 'Authorized Personnel' : 'Resident'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4 space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Navigation</p>
              <button 
                onClick={() => setView('dashboard')}
                className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'dashboard' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              
              {isAdmin && (
                <button 
                  onClick={handleCreateProject}
                  className={`flex items-center gap-3 w-full px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === 'editor' ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  <Layout className="w-4 h-4" />
                  <span>Brochure Editor</span>
                </button>
              )}
            </div>

            {isAdmin && view === 'editor' && (
              <div className="space-y-1 pt-4 border-t">
                <p className="text-[10px] font-bold text-muted-foreground px-4 py-2 uppercase tracking-widest">Editor Tools</p>
                <AIControlPanel 
                  currentData={brochureData} 
                  onContentGenerated={handleUpdate} 
                />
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
                    <Settings className={`w-4 h-4 ${view === 'account' ? 'text-primary' : 'text-primary'}`} />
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
            <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-lg overflow-hidden">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${isAdmin ? 'bg-primary' : 'bg-secondary'}`}>
                {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">{profile?.firstName || 'User'}</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase tracking-tighter">
                  {isAdmin ? 'Authorized Personnel' : 'Resident'}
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
                  {view === 'dashboard' ? (isAdmin ? 'Admin Overview' : 'Citizen Portal') : view === 'account' ? 'Account Settings' : 'Brochure Editor'}
                </h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  {view === 'dashboard' ? `Welcome, ${profile?.firstName || 'User'}` : view === 'account' ? 'Manage your credentials' : `Drafting: ${loadedProject?.name || 'Loading...'}`}
                </p>
              </div>
            </div>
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
              <div className="max-w-2xl mx-auto space-y-6">
                <h1 className="text-3xl font-extrabold text-primary tracking-tight">Account Settings</h1>
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your personal details and role information.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input defaultValue={profile?.firstName || ''} readOnly className="bg-muted" />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input defaultValue={profile?.lastName || ''} readOnly className="bg-muted" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input defaultValue={profile?.email || ''} readOnly className="bg-muted" />
                    </div>
                    <div className="space-y-2">
                      <Label>Role</Label>
                      <Input defaultValue={profile?.role === 'admin' ? 'Authorized Personnel' : 'Resident'} readOnly className="bg-muted" />
                    </div>
                    <Button 
                      className="w-full mt-4" 
                      onClick={() => toast({ title: "Profile Update", description: "Direct profile editing is restricted to city hall administrators." })}
                    >
                      Request Profile Change
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              isAdmin && (
                <div className="max-w-[1400px] mx-auto space-y-12">
                  <div className="flex flex-col gap-2 text-center mb-4">
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-1">Interactive Layout Editor</span>
                    <h2 className="text-3xl font-extrabold text-primary tracking-tight">Tri-Fold Master View</h2>
                  </div>
                  
                  {isProjectLoading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-4">
                      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                      <p className="text-xs text-muted-foreground font-medium animate-pulse">Synchronizing project data...</p>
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
              <DialogTitle className="flex items-center gap-2 text-2xl font-black text-primary">
                <HelpCircle className="w-6 h-6 text-secondary" />
                CivicPromoter Help Center
              </DialogTitle>
              <DialogDescription className="font-medium">
                Comprehensive guide to using the E-Governance Portal tools.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-6 border-y my-2">
              <section className="space-y-2">
                <h3 className="font-black text-primary flex items-center gap-2 uppercase text-sm tracking-widest">
                  <Layout className="w-4 h-4" /> Managing Brochures (Admins)
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  As authorized personnel, you can create and modify brochures for government services. Use the <strong>AI Assistant</strong> in the sidebar to generate professional copy based on your mission statement.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="font-black text-primary flex items-center gap-2 uppercase text-sm tracking-widest">
                  <CheckCircle2 className="w-4 h-4 text-secondary" /> Citizen Services
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  Residents can request permits and certificates through their dashboard. Each submission is assigned a unique <strong>Tracking ID</strong> for real-time status monitoring.
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="font-black text-primary flex items-center gap-2 uppercase text-sm tracking-widest">
                  <ShieldCheck className="w-4 h-4" /> Security & Privacy
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  Our portal uses bank-grade encryption for all civic data. All personal information is handled according to the National Data Protection Act.
                </p>
              </section>
            </div>
            <DialogFooter>
              <Button onClick={() => setIsHelpOpen(false)} className="bg-primary text-white font-bold px-8">Got it</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SidebarProvider>
  );
}

function CheckCircle2({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
