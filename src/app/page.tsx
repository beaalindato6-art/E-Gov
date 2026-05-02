'use client';

import React, { useState, useEffect } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, FileText, Settings, LayoutDashboard, LogOut, Loader2, Eye, Calendar, Shield, Sparkles, ClipboardList, Lock } from 'lucide-react';
import { ProjectDashboard } from '@/components/dashboard/ProjectDashboard';
import { CitizenDashboard } from '@/components/dashboard/CitizenDashboard';
import { CitizenRequestView } from '@/components/dashboard/CitizenRequestView';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Login } from '@/components/auth/Login';
import { doc, collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

type ViewType = 'dashboard' | 'overview' | 'request' | 'applications' | 'events' | 'service' | 'settings' | 'brochure';

export default function EGovernancePortalApp() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [view, setView] = useState<ViewType>('dashboard');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [brochureData, setBrochureData] = useState<BrochureState>(initialBrochureState);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@gov.com';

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

  const activeProjectRef = useMemoFirebase(() => {
    if (!db || !user?.uid || !currentProjectId) return null;
    return doc(db, 'users', user.uid, 'brochureProjects', currentProjectId);
  }, [db, user?.uid, currentProjectId]);
  const { data: loadedProject, isLoading: isProjectLoading } = useDoc(activeProjectRef);

  useEffect(() => {
    if (loadedProject) {
      setBrochureData(loadedProject.content || initialBrochureState);
    }
  }, [loadedProject]);

  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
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
      updateDocumentNonBlocking(activeProjectRef, { content: newData, updatedAt: serverTimestamp() });
    }
  };

  const handleLogout = () => signOut(auth);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'request', label: 'Request', icon: FileText },
    { id: 'applications', label: 'Applications', icon: ClipboardList },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'service', label: 'Service', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-[#F4F7F9] w-full font-body">
        <Sidebar variant="sidebar" className="border-r border-gray-100 bg-white">
          <SidebarHeader className="p-8 pb-10">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-lg bg-[#1E5A8E] flex items-center justify-center shadow-lg">
                  <Globe className="w-6 h-6 text-white" />
               </div>
               <div className="flex flex-col">
                  <h1 className="text-lg font-black text-[#1E5A8E] leading-tight text-nowrap">E-Gov Portal</h1>
                  <p className="text-[9px] uppercase font-bold text-gray-400 tracking-widest mt-0.5">{isAdmin ? 'Personnel' : 'Resident'}</p>
               </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-6 space-y-2">
            {navItems.map((item) => (
              <button 
                key={item.id}
                onClick={() => setView(item.id as ViewType)}
                className={cn(
                  "flex items-center gap-4 w-full px-4 py-3 text-sm font-bold rounded-xl transition-all",
                  view === item.id 
                    ? "bg-[#E8F3FA] text-[#1E5A8E]" 
                    : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            ))}
            {isAdmin && (
              <button 
                onClick={() => setView('brochure')}
                className={cn(
                  "flex items-center gap-4 w-full px-4 py-3 text-sm font-bold rounded-xl transition-all",
                  view === 'brochure' 
                    ? "bg-[#E8F3FA] text-[#1E5A8E]" 
                    : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                )}
              >
                <Sparkles className="w-5 h-5" />
                <span>Brochure</span>
              </button>
            )}
          </SidebarContent>
          <div className="mt-auto p-8 border-t border-gray-50 flex flex-col gap-4">
             <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#1E5A8E] opacity-20" />
                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">Local Gov't Gubat</span>
             </div>
             <button onClick={handleLogout} className="flex items-center gap-3 text-xs font-bold text-red-400 hover:text-red-500 transition-colors">
                <LogOut className="w-4 h-4" /> Sign Out
             </button>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F4F7F9]">
          <header className="h-[72px] bg-[#1E5A8E] text-white flex items-center justify-between px-10 shrink-0 sticky top-0 z-40 rounded-bl-[40px] shadow-lg">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="text-white opacity-60 hover:opacity-100" />
              <h2 className="text-sm font-bold tracking-tight">
                E-Governance Portal: <span className="font-normal opacity-80">Enhancing Transparency and Accessibility in Local Government Transactions</span>
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-bold leading-none">Welcome, {profile?.firstName || 'Resident'}.</p>
                <p className="text-[10px] opacity-60 mt-1 uppercase font-bold tracking-widest">District 3, Gubat Municipality</p>
              </div>
              <Avatar className="w-10 h-10 border-2 border-white/20">
                <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/100/100`} />
                <AvatarFallback>{(profile?.firstName?.[0] || 'U')}</AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-10 lg:p-12">
            {view === 'dashboard' || view === 'overview' ? (
              isAdmin ? (
                <ProjectDashboard viewMode="analytics" />
              ) : (
                <CitizenDashboard />
              )
            ) : view === 'brochure' ? (
               isAdmin ? (
                <div className="max-w-[1400px] mx-auto space-y-20 animate-in fade-in duration-700">
                  <div className="flex flex-col items-center text-center">
                    <h3 className="text-5xl font-black text-[#1E5A8E] tracking-tighter">Brochure Designer</h3>
                    <p className="text-muted-foreground/60 font-black uppercase tracking-[0.3em] text-[10px] mt-4">High-Fidelity Civic Assets</p>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
                      <div className="xl:col-span-4">
                        <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white sticky top-32">
                          <CardHeader className="p-10 pb-6 border-b border-gray-50 bg-[#1E5A8E] text-white">
                            <div className="flex items-center gap-4">
                              <Sparkles className="w-5 h-5 text-secondary" />
                              <CardTitle className="text-lg font-black tracking-tight uppercase">AI Orchestrator</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent className="p-10">
                            <AIControlPanel currentData={brochureData} onContentGenerated={handleUpdate} />
                          </CardContent>
                        </Card>
                      </div>
                      <div className="xl:col-span-8">
                        <BrochurePreview data={brochureData} />
                      </div>
                    </div>
                </div>
               ) : (
                 <CitizenDashboard />
               )
            ) : view === 'request' || view === 'applications' ? (
               isAdmin ? <ProjectDashboard viewMode="requests" /> : <CitizenRequestView />
            ) : (
              <div className="max-w-4xl mx-auto py-20 animate-in fade-in duration-700">
                <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white">
                  <CardContent className="p-20 flex flex-col items-center text-center gap-10">
                    <div className="w-32 h-32 bg-[#1E5A8E]/5 rounded-full flex items-center justify-center">
                      <Lock className="h-12 w-12 text-[#1E5A8E] opacity-20" />
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-3xl font-black text-[#1E5A8E] tracking-tighter uppercase">Module Integration Pending</h3>
                      <p className="text-gray-400 font-bold uppercase tracking-[0.3em] text-[10px]">Authorized Personnel Access Node</p>
                    </div>
                    <div className="w-full max-w-sm h-1 bg-gray-50 rounded-full overflow-hidden">
                      <div className="h-full bg-[#1E5A8E] w-[40%] animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-500 font-medium max-w-md leading-relaxed">
                      The <span className="font-bold text-[#1E5A8E]">{view.toUpperCase()}</span> workspace is currently undergoing municipal encryption. This high-fidelity module will be activated upon your next security clearance sync.
                    </p>
                    <button 
                      onClick={() => setView('dashboard')}
                      className="px-8 py-4 bg-[#1E5A8E] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#1E5A8E]/20 hover:-translate-y-1 transition-all"
                    >
                      Return to Command Center
                    </button>
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
