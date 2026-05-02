
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, FileText, Info, Bell, MapPin, MessageCircle, ArrowRight, ExternalLink, CheckCircle2, Loader2, X, FileCheck, Newspaper, BookOpen, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CitizenDashboard() {
  const { toast } = useToast();
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [activeDocType, setActiveDocType] = useState<'handbook' | 'privacy' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<string>("");
  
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

  const permitTypes = [
    "Business Permit Renewal",
    "New Business Permit",
    "Building Permit",
    "Occupancy Permit",
    "Sanitary Permit",
    "Fire Safety Certificate",
    "Zoning Clearance"
  ];

  const certificateTypes = [
    "Barangay Clearance",
    "Community Tax Certificate (Cedula)",
    "Certificate of Indigency",
    "Certificate of Residency",
    "Birth Certificate (CTC)",
    "Marriage Certificate (CTC)",
    "Death Certificate (CTC)"
  ];

  const feedbackTypes = [
    "General Inquiry",
    "Service Complaint",
    "Staff Commendation",
    "Website Technical Issue",
    "Community Suggestion"
  ];

  const handleQuickAction = (name: string) => {
    if (name === 'Apply for Permits' || name === 'Feedback Hub' || name === 'Request Certificates') {
      setActiveService(name);
      setRequestType("");
      setIsServiceModalOpen(true);
    } else if (name === 'Latest Announcements' || name === 'View All Announcements') {
      setSelectedNews(communityNews[0]);
      setIsNewsModalOpen(true);
    } else if (name === 'Locate Offices') {
      toast({
        title: "City Directory",
        description: "Mapping city offices... Viewing Central City Hall, District 1, and Health Hub locations.",
      });
    }
  };

  const handleDocOpen = (type: 'handbook' | 'privacy') => {
    setActiveDocType(type);
    setIsDocModalOpen(true);
  };

  const handleNewsClick = (news: any) => {
    setSelectedNews(news);
    setIsNewsModalOpen(true);
  };

  const getDropdownOptions = () => {
    if (activeService === 'Apply for Permits') return permitTypes;
    if (activeService === 'Request Certificates') return certificateTypes;
    return feedbackTypes;
  };

  const handleSubmitService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestType) {
      toast({
        variant: "destructive",
        title: "Selection Required",
        description: "Please select a request type from the dropdown.",
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsServiceModalOpen(false);
      toast({
        title: "Submission Received",
        description: `Your ${requestType} request has been logged. Tracking ID: #${Math.floor(Math.random() * 100000)}`,
      });
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-primary tracking-tight">Citizen Portal</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome to your community hub for government services.</p>
        </div>
        <Button 
          onClick={() => {
            window.open('https://www.google.com/search?q=official+government+portal', '_blank');
          }}
          className="bg-secondary hover:bg-secondary/90 flex items-center gap-2 shadow-lg shadow-secondary/20 border-none px-6 py-6 text-sm font-bold"
        >
          <Globe className="w-4 h-4" />
          Visit Official Portal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {quickLinks.map((link, i) => (
          <Card key={i} className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md border-border/40" onClick={() => handleQuickAction(link.name)}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-50">Action</span>
              <link.icon className={`w-5 h-5 ${link.color} opacity-80`} />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold group-hover:text-primary transition-colors leading-tight">{link.name}</div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
                {link.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-border/40 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold text-primary">Community Feed</CardTitle>
            <CardDescription className="text-sm">Stay updated with the latest news and announcements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {communityNews.map((news) => (
              <div key={news.id} className="flex items-center justify-between p-5 bg-muted/20 rounded-xl hover:bg-muted/40 transition-colors cursor-pointer border border-transparent hover:border-border/30 group" onClick={() => handleNewsClick(news)}>
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 group-hover:scale-110 transition-transform">
                    <Newspaper className="w-5 h-5 text-primary opacity-60" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-primary group-hover:text-secondary transition-colors">{news.title}</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{news.date}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest px-3 py-0.5 border-primary/10 bg-primary/5">
                  {news.category}
                </Badge>
              </div>
            ))}
            <div className="flex justify-center pt-6">
              <Button 
                variant="ghost" 
                className="text-xs text-muted-foreground hover:text-primary hover:bg-transparent font-bold flex items-center gap-2" 
                onClick={() => handleQuickAction('View All Announcements')}
              >
                View All Announcements <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-secondary/20 bg-secondary/5 shadow-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/10 rounded-bl-full -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
            <CardHeader>
              <CardTitle className="text-sm font-black text-secondary flex items-center gap-2 tracking-tight">
                <Globe className="w-4 h-4" />
                Did you know?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[13px] text-secondary/80 leading-relaxed font-medium">
                You can now request <strong className="text-secondary font-black">Official Documents</strong> online through this portal. No more waiting in long queues at the city hall!
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-black uppercase tracking-widest opacity-70">Helpful Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-2">
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-bold h-12 group bg-white border-border/40 hover:bg-muted/30" 
                onClick={() => handleDocOpen('handbook')}
              >
                <span className="flex items-center"><FileText className="w-4 h-4 mr-3 text-primary opacity-60" /> Citizen Handbook</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-between text-xs font-bold h-12 group bg-white border-border/40 hover:bg-muted/30" 
                onClick={() => handleDocOpen('privacy')}
              >
                <span className="flex items-center"><Info className="w-4 h-4 mr-3 text-primary opacity-60" /> Privacy Policy</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Service Request Modal */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-primary">
              <CheckCircle2 className="w-6 h-6 text-secondary" />
              {activeService}
            </DialogTitle>
            <DialogDescription className="text-sm">
              Please fill out the details for your {activeService?.toLowerCase()} below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitService} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="requestType" className="text-sm font-bold">Subject / Type of Request</Label>
              <Select onValueChange={setRequestType} value={requestType} required>
                <SelectTrigger id="requestType" className="h-11">
                  <SelectValue placeholder="Select type of request" />
                </SelectTrigger>
                <SelectContent>
                  {getDropdownOptions().map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="details" className="text-sm font-bold">Additional Details</Label>
              <Textarea id="details" placeholder="Provide any relevant information or context..." className="min-h-[120px]" required />
            </div>
            <DialogFooter className="pt-4 gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsServiceModalOpen(false)} className="font-bold">Cancel</Button>
              <Button type="submit" className="bg-primary text-white font-bold h-11 px-8" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* News Detail Modal */}
      <Dialog open={isNewsModalOpen} onOpenChange={setIsNewsModalOpen}>
        <DialogContent className="sm:max-w-[550px]">
          {selectedNews && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-widest">{selectedNews.category}</Badge>
                  <span className="text-[10px] text-muted-foreground font-medium">{selectedNews.date}</span>
                </div>
                <DialogTitle className="text-2xl font-black text-primary leading-tight">
                  {selectedNews.title}
                </DialogTitle>
              </DialogHeader>
              <div className="py-6 border-y my-2">
                <p className="text-sm text-foreground/80 leading-relaxed font-medium">
                  {selectedNews.content}
                </p>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsNewsModalOpen(false)} className="bg-primary text-white font-bold">Close View</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Document Viewer Modal (Handbook / Privacy) */}
      <Dialog open={isDocModalOpen} onOpenChange={setIsDocModalOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-primary uppercase tracking-tight">
              {activeDocType === 'handbook' ? (
                <><BookOpen className="w-6 h-6 text-secondary" /> Resident Handbook</>
              ) : (
                <><ShieldCheck className="w-6 h-6 text-secondary" /> Privacy Protocol</>
              )}
            </DialogTitle>
            <DialogDescription className="font-bold text-primary opacity-60">
              Official Digital Publication • City Government Archives
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
            {activeDocType === 'handbook' ? (
              <>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">CHAPTER 1: PORTAL NAVIGATION</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    Welcome to the digital frontier of our city. This portal is designed for accessibility. Residents can navigate through 'Permits', 'Certificates', and 'Announcements' with a single click. Our AI-driven search assists in finding specific civic services instantly.
                  </p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">CHAPTER 2: SERVICE TIMELINES</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    Most standard requests are processed within 3-5 business days. Real-time tracking allows you to see the exact department handling your request. If a request exceeds the timeline, you may use the 'Feedback Hub' for immediate escalation.
                  </p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">CHAPTER 3: COMMUNITY ENGAGEMENT</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    The 'Announcements' section is the pulse of our city. Stay updated on town halls, health initiatives, and community development projects. Your participation drives our transparency mission.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">1. DATA ENCRYPTION STANDARDS</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    CivicPromoter utilizes AES-256 bit encryption for all data at rest and TLS 1.3 for data in transit. Your personal identification numbers and sensitive documents are stored in a secure, isolated vault environment.
                  </p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">2. INFORMATION USAGE</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    The city government uses collected data exclusively for service processing and community statistics. We do not share resident information with third-party commercial entities. All data access is strictly logged and audited.
                  </p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-primary border-b pb-2">3. YOUR RIGHTS</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    Residents have the right to review their digital records, request corrections, and understand how their data influences civic decision-making. Access requests can be made via the 'Account Settings' portal.
                  </p>
                </div>
              </>
            )}
          </div>
          <DialogFooter className="bg-muted/30 p-4 -mx-6 -mb-6 border-t">
            <Button onClick={() => setIsDocModalOpen(false)} className="bg-primary text-white font-black px-12">Close Document</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
