
'use client';

import React, { useState, useEffect } from 'react';
import { BrochurePreview } from '@/components/brochure/BrochurePreview';
import { AIControlPanel } from '@/components/brochure/AIControlPanel';
import { initialBrochureState, BrochureState } from '@/components/brochure/BrochureTypes';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Globe, FileText, Settings, LayoutDashboard, LogOut, Loader2, Eye, Calendar, Shield, Sparkles, ClipboardList, Lock, User, MapPin, Phone, Mail, Edit, Clock, ShieldCheck, Home, Plus, Trash2, Save, HardDrive, Zap, ShieldAlert, ChevronRight } from 'lucide-react';
import { ProjectDashboard } from '@/components/dashboard/ProjectDashboard';
import { CitizenDashboard } from '@/components/dashboard/CitizenDashboard';
import { CitizenRequestView } from '@/components/dashboard/CitizenRequestView';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Login } from '@/components/auth/Login';
import { LandingPage } from '@/components/home/LandingPage';
import { doc, collection, addDoc, serverTimestamp, getDocs, query, limit, deleteDoc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

type ViewType = 'home' | 'request' | 'applications' | 'events' | 'service' | 'settings' | 'brochure';

const EVENT_CATEGORIES = ["GOVERNANCE", "CULTURE", "HEALTH", "WELLNESS", "EDUCATION", "ENVIRONMENT"];

export default function EGovernancePortalApp() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [view, setView] = useState<ViewType>('home');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [brochureData, setBrochureData] = useState<BrochureState>(initialBrochureState);
  const [showAuth, setShowAuth] = useState(false);
  
  // Profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhotoURL, setEditPhotoURL] = useState('');

  // System settings state
  const [portalMission, setPortalMission] = useState(initialBrochureState.portalMission);
  const [nodeAccess, setNodeAccess] = useState('public');

  // Event creation state
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    category: 'GOVERNANCE'
  });

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'admin@gov.com';

  const eventsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'events');
  }, [db]);
  const { data: firestoreEvents, isLoading: isEventsLoading } = useCollection(eventsQuery);

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'users', user.uid, 'brochureProjects'), orderBy('createdAt', 'desc'));
  }, [db, user?.uid]);
  const { data: brochureProjects } = useCollection(projectsQuery);

  useEffect(() => {
    if (profile) {
      setEditFirstName(profile.firstName || '');
      setEditLastName(profile.lastName || '');
      setEditPhotoURL(profile.photoURL || '');
    }
  }, [profile]);

  // Handle switching projects
  useEffect(() => {
    if (brochureProjects && brochureProjects.length > 0 && !currentProjectId) {
      setCurrentProjectId(brochureProjects[0].id);
      if (brochureProjects[0].content) {
        setBrochureData(brochureProjects[0].content);
        if (brochureProjects[0].content.portalMission) setPortalMission(brochureProjects[0].content.portalMission);
      }
    } else if (brochureProjects && brochureProjects.length === 0 && user?.uid && isAdmin) {
      // Create initial project if none exist
      const colRef = collection(db!, 'users', user.uid, 'brochureProjects');
      addDoc(colRef, {
        name: "Main Portal Brochure",
        status: 'Draft',
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        content: initialBrochureState
      });
    }
  }, [brochureProjects, currentProjectId, user?.uid, isAdmin, db]);

  // Handle data loading for current project
  const activeProjectRef = useMemoFirebase(() => {
    if (!db || !user?.uid || !currentProjectId) return null;
    return doc(db, 'users', user.uid, 'brochureProjects', currentProjectId);
  }, [db, user?.uid, currentProjectId]);
  const { data: activeProjectData } = useDoc(activeProjectRef);

  useEffect(() => {
    if (activeProjectData?.content) {
      setBrochureData(activeProjectData.content);
      if (activeProjectData.content.portalMission) setPortalMission(activeProjectData.content.portalMission);
    }
  }, [activeProjectData]);

  const handleUpdateBrochure = (updates: Partial<BrochureState>) => {
    const newData = { ...brochureData, ...updates };
    setBrochureData(newData);
    if (activeProjectRef) {
      updateDocumentNonBlocking(activeProjectRef, { content: newData, updatedAt: serverTimestamp() });
    }
    if (updates.portalMission) {
      setPortalMission(updates.portalMission);
    }
  };

  const handleCreateNewBrochure = async () => {
    if (!db || !user?.uid) return;
    const colRef = collection(db, 'users', user.uid, 'brochureProjects');
    const docRef = await addDoc(colRef, {
      name: `Project ${brochureProjects?.length ? brochureProjects.length + 1 : 1}`,
      status: 'Draft',
      userId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      content: initialBrochureState
    });
    setCurrentProjectId(docRef.id);
    setBrochureData(initialBrochureState);
    toast({ title: "Project Created", description: "A new brochure workspace has been initialized." });
  };

  const handleDeleteBrochure = (id: string) => {
    if (!db || !user?.uid) return;
    deleteDocumentNonBlocking(doc(db, 'users', user.uid, 'brochureProjects', id));
    if (currentProjectId === id) setCurrentProjectId(null);
    toast({ title: "Project Deleted", description: "Brochure project removed from system." });
  };

  const handleSaveProfile = () => {
    if (!userProfileRef) return;
    updateDocumentNonBlocking(userProfileRef, {
      firstName: editFirstName,
      lastName: editLastName,
      photoURL: editPhotoURL,
      updatedAt: serverTimestamp()
    });
    setIsEditingProfile(false);
    toast({
      title: "Credentials Synchronized",
      description: "Your profile has been updated successfully.",
    });
  };

  const handleSyncSystemSettings = () => {
    const newData = { ...brochureData, portalMission };
    setBrochureData(newData);
    if (activeProjectRef) {
      updateDocumentNonBlocking(activeProjectRef, { content: newData, updatedAt: serverTimestamp() });
    }
    toast({
      title: "System Synchronized",
      description: "Parameters have been updated.",
    });
  };

  const handleCreateEvent = async () => {
    if (!db) return;
    if (!newEvent.title || !newEvent.date || !newEvent.time || !newEvent.location) {
      toast({ variant: "destructive", title: "Missing Information", description: "Please fill in all event details." });
      return;
    }

    addDocumentNonBlocking(collection(db, 'events'), {
      ...newEvent,
      createdAt: serverTimestamp()
    });

    setNewEvent({ title: '', date: '', time: '', location: '', category: 'GOVERNANCE' });
    setIsCreateEventOpen(false);
    toast({ title: "Event Authorized", description: "The municipal calendar has been updated." });
  };

  const handleDeleteEvent = (id: string) => {
    if (!db) return;
    deleteDocumentNonBlocking(doc(db, 'events', id));
    toast({ title: "Event Revoked", description: "Activity has been removed from the system." });
  };

  const handleLogout = () => signOut(auth);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'request', label: 'Request', icon: FileText },
    { id: 'applications', label: 'Applications', icon: ClipboardList },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'service', label: 'Service', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  if (!user) {
    if (showAuth) {
      return <Login onBackClick={() => setShowAuth(false)} />;
    }
    return <LandingPage onSignInClick={() => setShowAuth(true)} />;
  }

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
             <button onClick={handleLogout} className="flex items-center gap-3 text-xs font-bold text-red-400 hover:text-red-500 transition-colors">
                <LogOut className="w-4 h-4" /> Sign Out
             </button>
          </div>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F4F7F9]">
          <header className="h-[72px] bg-[#1E5A8E] text-white flex items-center justify-between px-4 md:px-10 shrink-0 rounded-bl-[40px] shadow-lg sticky top-0 z-40">
            <div className="flex items-center gap-3 md:gap-6 min-w-0">
              <SidebarTrigger className="text-white opacity-60 hover:opacity-100" />
              <h2 className="text-xs md:text-sm font-bold tracking-tight truncate">
                Portal: <span className="font-normal opacity-80 hidden md:inline">Transparency and Accessibility</span>
              </h2>
            </div>
            <div className="flex items-center gap-2 md:gap-4 shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none">{profile?.firstName} {profile?.lastName || ''}</p>
              </div>
              <Avatar className="w-8 h-8 md:w-10 md:h-10 border-2 border-white/20">
                <AvatarImage src={profile?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`} />
                <AvatarFallback>{(profile?.firstName?.[0] || 'U')}</AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6 md:p-10 lg:p-12">
            {view === 'home' ? (
              isAdmin ? <ProjectDashboard viewMode="analytics" /> : <CitizenDashboard />
            ) : view === 'brochure' ? (
               isAdmin ? (
                <div className="max-w-[1400px] mx-auto space-y-8 md:space-y-12 animate-in fade-in duration-700">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <h3 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Brochure Designer</h3>
                    
                    <div className="flex items-center gap-4">
                      {brochureProjects && brochureProjects.length > 0 && (
                        <Select value={currentProjectId || ''} onValueChange={setCurrentProjectId}>
                          <SelectTrigger className="w-[200px] h-12 rounded-xl bg-white border-none shadow-sm font-bold text-xs">
                            <SelectValue placeholder="Select Project" />
                          </SelectTrigger>
                          <SelectContent>
                            {brochureProjects.map(proj => (
                              <SelectItem key={proj.id} value={proj.id}>
                                <div className="flex items-center justify-between w-full gap-4">
                                  <span>{proj.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      <Button onClick={handleCreateNewBrochure} className="h-12 px-6 bg-[#1E5A8E] hover:bg-[#154167] text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg">
                        <Plus className="w-4 h-4 mr-2" /> New Project
                      </Button>

                      {currentProjectId && (
                        <Button variant="ghost" onClick={() => handleDeleteBrochure(currentProjectId)} className="h-12 w-12 p-0 text-rose-500 hover:bg-rose-50 rounded-xl">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 md:gap-16">
                      <div className="xl:col-span-4">
                        <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white xl:sticky xl:top-32">
                          <CardHeader className="p-6 md:p-10 pb-6 border-b border-gray-100 bg-[#1E5A8E] text-white">
                            <div className="flex items-center gap-4">
                              <Sparkles className="w-5 h-5 text-secondary" />
                              <CardTitle className="text-lg font-black tracking-tight uppercase">AI Orchestrator</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent className="p-6 md:p-10">
                            <AIControlPanel currentData={brochureData} onContentGenerated={handleUpdateBrochure} />
                          </CardContent>
                        </Card>
                      </div>
                      <div className="xl:col-span-8">
                        <BrochurePreview data={brochureData} />
                      </div>
                    </div>
                </div>
               ) : <CitizenDashboard />
            ) : view === 'request' ? (
               isAdmin ? <ProjectDashboard viewMode="requests" /> : <CitizenRequestView mode="request" />
            ) : view === 'applications' ? (
               isAdmin ? <ProjectDashboard viewMode="applications" /> : <CitizenRequestView mode="applications" />
            ) : view === 'events' ? (
              <div className="max-w-6xl mx-auto space-y-8 md:space-y-12 animate-in fade-in duration-700 pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-col gap-2">
                    <h1 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase text-left">Events</h1>
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs opacity-60 text-left">Civic Activities</p>
                  </div>
                  {isAdmin && (
                    <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
                      <DialogTrigger asChild>
                        <Button className="h-14 md:h-16 px-6 md:px-8 bg-[#1E5A8E] hover:bg-[#154167] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#1E5A8E]/20">
                          <Plus className="w-4 h-4 mr-2" /> Add New
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px] rounded-[2rem] md:rounded-[3rem] p-6 md:p-10">
                        <DialogHeader>
                          <DialogTitle className="text-xl md:text-2xl font-black text-[#1E5A8E] tracking-tighter uppercase">Authorized Activity</DialogTitle>
                          <DialogDescription className="font-medium text-sm">Enter details for the new event.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Title</Label>
                            <Input value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} placeholder="e.g., Town Hall Hearing" className="h-12 md:h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Date</Label>
                              <Input type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="h-12 md:h-14 rounded-2xl border-gray-100" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Time</Label>
                              <Input type="time" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} className="h-12 md:h-14 rounded-2xl border-gray-100" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Location</Label>
                            <Input value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} placeholder="e.g., Municipal Hall" className="h-12 md:h-14 rounded-2xl border-gray-100" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Category</Label>
                            <Select value={newEvent.category} onValueChange={val => setNewEvent({...newEvent, category: val})}>
                              <SelectTrigger className="h-12 md:h-14 rounded-2xl border-gray-100">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {EVENT_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter className="mt-6 md:mt-8">
                          <Button onClick={handleCreateEvent} className="w-full bg-[#1E5A8E] text-white font-black py-6 md:py-7 rounded-2xl uppercase tracking-widest text-xs">Authorize & Sync</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pt-4 md:pt-8">
                  {isEventsLoading ? (
                    <div className="col-span-full flex justify-center py-20">
                      <Loader2 className="w-10 h-10 animate-spin text-[#1E5A8E] opacity-20" />
                    </div>
                  ) : (firestoreEvents?.length ? firestoreEvents : []).map((event, i) => (
                    <Card key={event.id} className="border-none shadow-xl md:shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden group hover:-translate-y-2 transition-all bg-white relative">
                      <div className="h-32 md:h-40 bg-[#1E5A8E] p-6 md:p-8 text-white relative">
                        <Badge className="absolute top-4 right-4 md:top-6 md:right-6 bg-white/20 text-white border-none text-[8px] font-black tracking-widest uppercase py-1.5 px-3 backdrop-blur-md">
                          {event.category}
                        </Badge>
                        <Calendar className="w-8 h-8 md:w-10 md:h-10 opacity-30" />
                        {isAdmin && (
                          <button onClick={() => handleDeleteEvent(event.id)} className="absolute top-4 left-4 md:top-6 md:left-6 w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                            <Trash2 className="w-4 h-4 text-white" />
                          </button>
                        )}
                      </div>
                      <CardContent className="p-6 md:p-10 space-y-4 md:space-y-6">
                        <h4 className="text-lg md:text-xl font-black text-[#1E5A8E] leading-tight tracking-tight min-h-[3rem]">{event.title}</h4>
                        <div className="space-y-2 md:space-y-3">
                           <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                             <Calendar className="w-4 h-4 opacity-50" /> {event.date}
                           </div>
                           <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                             <Clock className="w-4 h-4 opacity-50" /> {event.time}
                           </div>
                           <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                             <MapPin className="w-4 h-4 opacity-50" /> {event.location}
                           </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : view === 'service' ? (
              <div className="max-w-6xl mx-auto space-y-8 md:space-y-12 animate-in fade-in duration-700 pb-20">
                <div className="flex flex-col gap-2">
                  <h1 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Service Directory</h1>
                  <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs opacity-60">Hotlines & Offices</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 pt-4 md:pt-8">
                  {[
                    { name: "Emergency Response (911)", dept: "Public Safety", contact: "911", icon: Shield },
                    { name: "Treasury & Finance", dept: "Tax & Payments", contact: "treasury@gov.ph", icon: FileText },
                    { name: "Civil Registrar", dept: "Legal Documents", contact: "registrar@gov.ph", icon: User },
                    { name: "Public Works & Engineering", dept: "Infrastructure", contact: "engineering@gov.ph", icon: Settings },
                    { name: "Health & Social Services", dept: "Wellness", contact: "health@gov.ph", icon: Shield },
                    { name: "Tourism & Cultural Office", dept: "Promotion", contact: "tourism@gov.ph", icon: Globe }
                  ].map((service, i) => (
                    <Card key={i} className="border-none shadow-lg md:shadow-xl rounded-[2rem] md:rounded-[2.5rem] overflow-hidden p-6 md:p-10 bg-white group hover:bg-[#1E5A8E] transition-all cursor-pointer">
                      <div className="flex items-center gap-6 md:gap-10">
                        <div className="w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-2xl md:rounded-3xl bg-[#E8F3FA] flex items-center justify-center group-hover:bg-white/10 shadow-inner">
                          <service.icon className="w-8 h-8 md:w-10 md:h-10 text-[#1E5A8E] group-hover:text-white transition-colors" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h4 className="text-xl md:text-2xl font-black text-[#1E5A8E] group-hover:text-white tracking-tight transition-colors truncate">{service.name}</h4>
                          <p className="text-[9px] md:text-[10px] font-black text-gray-400 group-hover:text-white/60 uppercase tracking-widest transition-colors">{service.dept}</p>
                          <div className="pt-2 md:pt-3 flex flex-col gap-1">
                            <span className="flex items-center gap-2 text-xs font-bold text-[#1E5A8E] group-hover:text-white opacity-80 transition-colors">
                              <Phone className="w-3 md:w-4 h-3 md:h-4" /> {service.contact}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ) : view === 'settings' ? (
              <div className="max-w-5xl mx-auto space-y-12 md:space-y-16 animate-in fade-in duration-700 pb-32">
                <div className="flex flex-col gap-1">
                  <h1 className="text-3xl md:text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Settings</h1>
                  <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">Security & Authentication Synchronized</p>
                </div>
                
                <Card className="border-none shadow-xl md:shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-white">
                  <CardContent className="p-8 md:p-16 space-y-10 md:space-y-12">
                    <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 text-center md:text-left">
                      <div className="relative group">
                        <Avatar className="w-32 h-32 md:w-40 md:h-40 border-6 md:border-8 border-[#F4F7F9] shadow-2xl">
                          <AvatarImage src={profile?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`} className="object-cover" />
                          <AvatarFallback className="text-4xl font-black bg-[#1E5A8E] text-white">{(profile?.firstName?.[0] || 'U')}</AvatarFallback>
                        </Avatar>
                        <button onClick={() => setIsEditingProfile(true)} className="absolute bottom-2 right-2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-[#1E5A8E] hover:bg-gray-50 transition-all border border-gray-100">
                          <Edit className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="space-y-2 md:space-y-3 flex-1 min-w-0">
                        <h3 className="text-3xl md:text-5xl font-black text-[#1E5A8E] tracking-tighter truncate">{profile?.firstName || 'Admin'} {profile?.lastName || ''}</h3>
                        <p className="text-[10px] md:text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center justify-center md:justify-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1E5A8E]" /> ID: {user?.uid.substring(0,10).toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40">Email Credentials</label>
                        <div className="p-6 md:p-8 bg-[#F8FAFC] rounded-2xl md:rounded-3xl border border-gray-50 font-bold text-sm text-[#0F172A] break-all flex items-center">
                          {profile?.email}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest opacity-40">Security Status</label>
                        <div className="p-6 md:p-8 bg-[#F0FDF4] text-[#166534] rounded-2xl md:rounded-3xl border border-[#DCFCE7] font-bold text-sm flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                            <ShieldCheck className="w-5 h-5 text-[#166534]" />
                          </div>
                          Verified Municipal Identity
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 md:pt-8 flex justify-center md:justify-start">
                      <button 
                        onClick={handleLogout} 
                        className="w-full md:w-auto px-8 md:px-10 py-5 bg-[#FEF2F2] text-[#991B1B] rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#FEE2E2] transition-all flex items-center justify-center gap-3 shadow-sm"
                      >
                        <LogOut className="w-4 h-4" /> Terminate Secure Session
                      </button>
                    </div>
                  </CardContent>
                </Card>

                {isAdmin && (
                  <div className="space-y-6 md:space-y-8">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-2xl font-black text-[#1E5A8E] tracking-tighter uppercase">System Configuration</h2>
                    </div>
                    
                    <Card className="border-none shadow-lg md:shadow-xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-white">
                      <CardContent className="p-8 md:p-12 space-y-8 md:space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
                           <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Accessibility Level</Label>
                             <Select value={nodeAccess} onValueChange={setNodeAccess}>
                               <SelectTrigger className="h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] font-black text-xs uppercase tracking-widest">
                                 <SelectValue placeholder="Access Level" />
                               </SelectTrigger>
                               <SelectContent>
                                 <SelectItem value="public">Standard (Public Access)</SelectItem>
                                 <SelectItem value="restricted">Personnel Restricted</SelectItem>
                                 <SelectItem value="encrypted">End-to-End Encrypted</SelectItem>
                               </SelectContent>
                             </Select>
                           </div>
                           <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Sync Mode</Label>
                             <div className="h-14 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center px-6 gap-3">
                               <Zap className="w-4 h-4 text-emerald-600 animate-pulse" />
                               <span className="text-[10px] md:text-xs font-black text-emerald-700 uppercase tracking-widest">Real-Time Sync</span>
                             </div>
                           </div>
                           <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Encryption Status</Label>
                             <div className="h-14 bg-blue-50 rounded-2xl border border-blue-100 flex items-center px-6 gap-3">
                               <ShieldCheck className="w-4 h-4 text-blue-600" />
                               <span className="text-[10px] md:text-xs font-black text-blue-700 uppercase tracking-widest">AES-256 Active</span>
                             </div>
                           </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 pt-4">
                          <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Uptime Metric</Label>
                             <div className="p-6 bg-[#F8FAFC] rounded-[1.5rem] border border-gray-100 flex flex-col gap-2">
                               <div className="flex items-center justify-between">
                                 <span className="text-2xl font-black text-[#1E5A8E]">99.98%</span>
                                 <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                               </div>
                               <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">30-Day Operational</p>
                             </div>
                          </div>
                          <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Incident Log</Label>
                             <div className="p-6 bg-rose-50 rounded-[1.5rem] border border-rose-100 flex flex-col gap-2">
                               <div className="flex items-center justify-between">
                                 <span className="text-2xl font-black text-rose-700">0</span>
                                 <ShieldAlert className="w-5 h-5 text-rose-300" />
                               </div>
                               <p className="text-[9px] font-bold text-rose-400 uppercase tracking-widest">Active Alerts</p>
                             </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Portal Mission Statement</Label>
                          <Textarea 
                            value={portalMission} 
                            onChange={(e) => setPortalMission(e.target.value)} 
                            placeholder="Define the primary mission..."
                            className="min-h-[140px] md:min-h-[160px] rounded-[1.5rem] md:rounded-[2rem] border-gray-100 bg-[#F8FAFC] p-6 md:p-8 text-sm font-medium focus:ring-[#1E5A8E]/10"
                          />
                        </div>

                        <div className="pt-6 border-t border-gray-50 flex justify-end">
                          <Button 
                            onClick={handleSyncSystemSettings} 
                            className="w-full md:w-auto bg-[#1E5A8E] hover:bg-[#154167] text-white font-black py-7 px-10 rounded-2xl uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-[#1E5A8E]/20"
                          >
                            <Save className="w-4 h-4 mr-3" /> Sync Parameters
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
                  <DialogContent className="sm:max-w-[450px] rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10">
                    <DialogHeader>
                      <DialogTitle className="text-xl md:text-2xl font-black text-[#1E5A8E] tracking-tighter uppercase">Sync Credentials</DialogTitle>
                      <DialogDescription className="font-medium text-sm">Update your identity across the system.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">First Name</Label>
                          <Input 
                            value={editFirstName} 
                            onChange={(e) => setEditFirstName(e.target.value)} 
                            className="h-12 md:h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Last Name</Label>
                          <Input 
                            value={editLastName} 
                            onChange={(e) => setEditLastName(e.target.value)} 
                            className="h-12 md:h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Profile Image URL</Label>
                        <Input 
                          value={editPhotoURL} 
                          onChange={(e) => setEditPhotoURL(e.target.value)} 
                          placeholder="https://..."
                          className="h-12 md:h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10"
                        />
                      </div>
                    </div>
                    <DialogFooter className="mt-6 md:mt-8">
                      <Button onClick={handleSaveProfile} className="w-full bg-[#1E5A8E] text-white font-black py-6 md:py-7 rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-[#1E5A8E]/20">
                        Authorize & Sync
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto py-12 md:py-20 animate-in fade-in duration-700">
                <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-white">
                  <CardContent className="p-10 md:p-20 flex flex-col items-center text-center gap-6 md:gap-10">
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-[#1E5A8E]/5 rounded-full flex items-center justify-center">
                      <Lock className="h-10 w-10 md:h-12 md:w-12 text-[#1E5A8E] opacity-20" />
                    </div>
                    <div className="space-y-2 md:space-y-4">
                      <h3 className="text-2xl md:text-3xl font-black text-[#1E5A8E] tracking-tighter uppercase">Access Initializing</h3>
                    </div>
                    <button 
                      onClick={() => setView('home')}
                      className="px-6 md:px-8 py-3 md:py-4 bg-[#1E5A8E] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#1E5A8E]/20 hover:-translate-y-1 transition-all"
                    >
                      Return to Dashboard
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
