'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, FileText, Info, Bell, MapPin, MessageCircle, ArrowRight, ExternalLink, CheckCircle2, Loader2, FileCheck, Newspaper, BookOpen, ShieldCheck, Clock, RotateCcw, XCircle, MessageSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { cn } from '@/lib/utils';

export function CitizenDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [activeDocType, setActiveDocType] = useState<'handbook' | 'privacy' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<string>("");
  
  // Real-time My Requests Fetching
  const myRequestsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return collection(db, 'users', user.uid, 'requests');
  }, [db, user?.uid]);
  const { data: myRequests } = useCollection(myRequestsQuery);

  const communityNews = [
    { id: 1, title: 'New E-Governance Portal Live', date: 'Oct 25, 2023', category: 'Announcement', content: 'Our city is proud to announce the official launch of the new E-Governance Portal. Citizens can now access 50+ services online including permits, certificates, and community feedback tools. This initiative aims to reduce processing time by 60%.' },
    { id: 2, title: 'Health Center Service Hours', date: 'Oct 22, 2023', category: 'Public Service', content: 'Starting next week, the Central City Health Center will extend its operating hours from 8:00 AM to 8:00 PM on weekdays to accommodate more residents. Weekend hours remain 9:00 AM to 1:00 PM.' },
    { id: 3, title: 'Upcoming Town Hall Meeting', date: 'Oct 18, 2023', category: 'Community', content: 'Join Mayor Johnson and the City Council for a town hall meeting regarding the new urban park project. Your input is vital for the development of our green spaces. Wednesday, 6:00 PM at City Hall Auditorium.' },
  ];

  const quickLinks = [
    { name: 'Apply for Permits', icon: FileText, color: 'text-blue-600', description: 'Access services instantly' },
    { name: 'Request Certificates', icon: FileCheck, color: 'text-indigo-600', description: 'Convenient online documents' },
    { name: 'Latest Announcements', icon: Bell, color: 'text-amber-600', description: 'Stay informed on news' },
    { name: 'Feedback Hub', icon: MessageCircle, color: 'text-green-600', description: 'Share your thoughts' },
    { name: 'Locate Offices', icon: MapPin, color: 'text-purple-600', description: 'Find nearby centers' },
  ];

  const getDropdownOptions = () => {
    if (activeService === 'Apply for Permits') return ["Business Permit", "Building Permit", "Occupancy Permit", "Sanitary Permit"];
    if (activeService === 'Request Certificates') return ["Barangay Clearance", "Cedula", "Birth Certificate", "Residency Certificate"];
    return ["General Inquiry", "Complaint", "Suggestion", "Technical Support"];
  };

  const handleQuickAction = (name: string) => {
    if (name === 'Apply for Permits' || name === 'Feedback Hub' || name === 'Request Certificates') {
      setActiveService(name);
      setRequestType("");
      setIsServiceModalOpen(true);
    } else if (name === 'Latest Announcements') {
      setSelectedNews(communityNews[0]);
      setIsNewsModalOpen(true);
    } else if (name === 'Locate Offices') {
      toast({ title: "City Directory", description: "Mapping city offices... Accessing municipal coordinates." });
    }
  };

  const handleSubmitService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestType || !user || !db) return;

    setIsSubmitting(true);
    
    const requestData = {
      type: activeService,
      subject: requestType,
      userId: user.uid,
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const colRef = collection(db, 'users', user.uid, 'requests');
    addDocumentNonBlocking(colRef, requestData);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsServiceModalOpen(false);
      toast({
        title: "Request Submitted",
        description: `Your ${requestType} has been logged in the municipal ledger.`,
      });
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black text-[#0F172A] tracking-tighter">Citizen Hub</h1>
          <p className="text-muted-foreground font-medium text-lg">Welcome to your community service portal.</p>
        </div>
        <Button className="bg-secondary hover:bg-secondary/90 text-white font-black px-8 py-7 rounded-2xl shadow-xl shadow-secondary/20 border-none uppercase tracking-widest text-xs">
          <Globe className="w-4 h-4 mr-3" /> Visit Official Portal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {quickLinks.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-2xl border-border/40 bg-white rounded-3xl p-2" onClick={() => handleQuickAction(link.name)}>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em]">Service</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-60 group-hover:opacity-100 transition-all`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-black text-[#0F172A] group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-2 font-medium leading-tight">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* My Submissions Ledger */}
          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">My Submissions</CardTitle>
              <CardDescription className="text-sm font-medium">Track your active requests and official feedback.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {!myRequests || myRequests.length === 0 ? (
                <div className="p-20 text-center flex flex-col items-center gap-4">
                  <FileText className="w-12 h-12 text-muted-foreground/20" />
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">No active requests in ledger</p>
                </div>
              ) : (
                <div className="divide-y divide-border/5">
                  {myRequests.sort((a, b) => b.updatedAt?.seconds - a.updatedAt?.seconds).map((req) => (
                    <div key={req.id} className="p-8 hover:bg-muted/30 transition-all group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center border border-border/10",
                            req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                            req.status === 'Processing' ? 'bg-blue-50 text-blue-600' :
                            req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                            'bg-rose-50 text-rose-600'
                          )}>
                            {req.status === 'Pending' ? <Clock className="w-6 h-6" /> : 
                             req.status === 'Processing' ? <RotateCcw className="w-6 h-6" /> :
                             req.status === 'Approved' ? <CheckCircle2 className="w-6 h-6" /> : 
                             <XCircle className="w-6 h-6" />}
                          </div>
                          <div>
                            <h4 className="text-lg font-black text-[#0F172A] tracking-tight">{req.type}</h4>
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-0.5 opacity-60">{req.subject}</p>
                          </div>
                        </div>
                        <Badge className={cn(
                          "border-none text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm",
                          req.status === 'Pending' ? 'bg-[#FEF3C7] text-[#92400E]' : 
                          req.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                          req.status === 'Approved' ? 'bg-[#D1FAE5] text-[#065F46]' : 
                          'bg-[#FEE2E2] text-[#991B1B]'
                        )}>
                          {req.status}
                        </Badge>
                      </div>
                      {req.remarks && (
                        <div className="mt-6 p-6 bg-primary/5 rounded-2xl border border-primary/10 animate-in slide-in-from-top-2 duration-500">
                          <div className="flex items-center gap-3 mb-2">
                            <MessageSquare className="w-4 h-4 text-primary opacity-40" />
                            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Personnel Remarks</span>
                          </div>
                          <p className="text-sm font-medium text-primary/80 leading-relaxed italic">
                            "{req.remarks}"
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black text-[#0F172A] tracking-tight">Community Newsfeed</CardTitle>
              <CardDescription className="text-sm font-medium">Stay updated with the latest city announcements.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {communityNews.map((news) => (
                <div key={news.id} className="flex items-center justify-between p-8 hover:bg-muted/30 transition-all cursor-pointer group" onClick={() => { setSelectedNews(news); setIsNewsModalOpen(true); }}>
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center border border-border/10 group-hover:bg-white transition-all">
                      <Newspaper className="w-5 h-5 text-primary opacity-40 group-hover:opacity-100" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-[#0F172A] tracking-tight group-hover:text-secondary transition-colors">{news.title}</h4>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-60">{news.date} • {news.category}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground/20 group-hover:text-primary transition-all group-hover:translate-x-1" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none bg-[#E6F4EA] shadow-none relative overflow-hidden group rounded-[2.5rem] p-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-secondary flex items-center gap-2 tracking-[0.2em] uppercase">
                <ShieldCheck className="w-4 h-4" />
                Security Notice
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 pb-6">
              <p className="text-xl text-secondary leading-relaxed font-bold">
                Your data is protected by <strong className="font-black underline underline-offset-4 decoration-2">Gov-Vault</strong> encryption standards.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white rounded-[2.5rem] overflow-hidden">
            <CardHeader className="px-10 py-8 border-b border-border/20">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Civic Resources</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-4">
              <Button variant="outline" className="w-full justify-between h-14 rounded-2xl font-black text-xs uppercase tracking-widest px-8 border-border/40 hover:bg-muted/50" onClick={() => { setActiveDocType('handbook'); setIsDocModalOpen(true); }}>
                Handbook <BookOpen className="w-4 h-4 text-primary opacity-40" />
              </Button>
              <Button variant="outline" className="w-full justify-between h-14 rounded-2xl font-black text-xs uppercase tracking-widest px-8 border-border/40 hover:bg-muted/50" onClick={() => { setActiveDocType('privacy'); setIsDocModalOpen(true); }}>
                Privacy <ShieldCheck className="w-4 h-4 text-primary opacity-40" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] p-10">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black text-[#0F172A] tracking-tighter uppercase">{activeService}</DialogTitle>
            <DialogDescription className="font-medium">Submit your details for official processing.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitService} className="space-y-6 pt-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Request Type</Label>
              <Select onValueChange={setRequestType} required>
                <SelectTrigger className="h-14 rounded-2xl border-border/40 font-bold">
                  <SelectValue placeholder="Select specific service" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {getDropdownOptions().map((opt) => (
                    <SelectItem key={opt} value={opt} className="rounded-xl font-bold">{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Message / Context</Label>
              <Textarea className="min-h-[120px] rounded-2xl border-border/40 p-6 font-medium" placeholder="Provide any relevant information for the municipal office..." required />
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full bg-primary text-white font-black py-7 rounded-2xl uppercase tracking-widest text-xs shadow-2xl shadow-primary/30" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Submission"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewsModalOpen} onOpenChange={setIsNewsModalOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          {selectedNews && (
            <>
              <div className="p-12 bg-[#0F172A] text-white">
                <Badge className="bg-secondary text-white border-none uppercase font-black px-4 py-1 mb-6">{selectedNews.category}</Badge>
                <DialogTitle className="text-4xl font-black tracking-tighter leading-tight">{selectedNews.title}</DialogTitle>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-4">Official Publication • {selectedNews.date}</p>
              </div>
              <div className="p-12 bg-white">
                <p className="text-lg font-medium leading-relaxed text-[#0F172A]/80">{selectedNews.content}</p>
                <div className="mt-12 pt-8 border-t flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white"><ShieldCheck className="w-5 h-5" /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#0F172A]">Verified Gov Source</span>
                  </div>
                  <Button onClick={() => setIsNewsModalOpen(false)} variant="ghost" className="font-black uppercase tracking-widest text-[10px]">Close Announcement</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isDocModalOpen} onOpenChange={setIsDocModalOpen}>
        <DialogContent className="sm:max-w-[700px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="p-12 bg-[#0F172A] text-white">
            <DialogTitle className="text-4xl font-black tracking-tighter uppercase leading-none">
              {activeDocType === 'handbook' ? "Resident Handbook" : "Privacy Protocol"}
            </DialogTitle>
            <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-4">Digital Archive v2.1.0</p>
          </div>
          <div className="p-12 bg-white space-y-8 max-h-[500px] overflow-y-auto">
             <div className="space-y-4">
               <h4 className="text-sm font-black text-primary border-b-2 border-primary/10 pb-2 tracking-widest uppercase">System Overview</h4>
               <p className="text-base font-medium leading-relaxed text-muted-foreground">This official document outlines the protocols for municipal interaction. Residents are expected to adhere to civic standards when using the digital portal.</p>
             </div>
             <div className="space-y-4">
               <h4 className="text-sm font-black text-primary border-b-2 border-primary/10 pb-2 tracking-widest uppercase">Data Privacy</h4>
               <p className="text-base font-medium leading-relaxed text-muted-foreground">All interactions are encrypted and stored in the secure municipal ledger. Your data will never be shared with non-authorized entities.</p>
             </div>
          </div>
          <div className="p-12 pt-0 bg-white">
            <Button onClick={() => setIsDocModalOpen(false)} className="w-full bg-primary text-white font-black py-7 rounded-2xl uppercase tracking-widest text-xs">Acknowledge Document</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
