'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  PieChart, Pie, Cell, ResponsiveContainer 
} from 'recharts';
import { 
  FileText, Users, Clock, CheckCircle2, 
  MapPin, Settings, LayoutDashboard, 
  Calendar, Shield, ChevronRight, 
  Smile, ClipboardList, Zap, Layers, Info,
  Check, X, RotateCcw, MessageSquare, Loader2,
  ShieldCheck, FileBadge
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collectionGroup, doc, serverTimestamp } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

const BUDGET_DATA = [
  { name: 'Budget Status', value: 65, color: '#1E5A8E' },
  { name: 'Allocated', value: 20, color: '#4FB0AE' },
  { name: 'Progress', value: 15, color: '#BDE4E4' },
];

const APPLICATION_TYPES = [
  "Business Permit Application",
  "Birth Certificate Request",
  "Marriage Certificate Request",
  "Death Certificate Request",
  "Building Permit Application",
  "Community Tax Certificate (Cedula)",
  "Zoning Clearance",
  "Occupational/Working Permit",
  "Health/Sanitary Permit",
  "Senior Citizen ID Application",
  "PWD ID Application",
  "Solo Parent ID Application",
  "Mayor's Clearance",
  "Locational Clearance",
  "Transfer of Tax Declaration",
  "Fire Safety Inspection Certificate",
  "Tricycle Operator's Permit (MTOP)",
  "Special Use Permit"
];

const REQUEST_TYPES = [
  "Property Tax Inquiry",
  "Waste Management Feedback",
  "Infrastructure Report",
  "Burial/Financial Assistance (AICS)",
  "General Feedback & Inquiries"
];

export function ProjectDashboard({ viewMode = 'analytics' }: { viewMode?: 'analytics' | 'requests' | 'applications' }) {
  const db = useFirestore();
  const { toast } = useToast();
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [selectedRequestPath, setSelectedRequestPath] = useState<string | null>(null);
  const [remarks, setRemarks] = useState('');

  const allRequestsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collectionGroup(db, 'requests');
  }, [db]);

  const { data: rawRequests, isLoading: isRequestsLoading } = useCollection(allRequestsQuery);

  const filteredRequests = rawRequests?.filter(req => {
    if (viewMode === 'applications') {
      return APPLICATION_TYPES.includes(req.type);
    } else if (viewMode === 'requests') {
      return REQUEST_TYPES.includes(req.type);
    }
    return true;
  });

  const handleUpdateStatus = (request: any, newStatus: string) => {
    if (!db) return;
    const path = `/users/${request.userId}/requests/${request.id}`;
    const docRef = doc(db, path);
    
    updateDocumentNonBlocking(docRef, { 
      status: newStatus, 
      updatedAt: serverTimestamp() 
    });

    toast({
      title: "Status Updated",
      description: `Entry ${request.id} is now ${newStatus}.`,
    });
  };

  const handleOpenRemarks = (request: any) => {
    setSelectedRequestId(request.id);
    setSelectedRequestPath(`/users/${request.userId}/requests/${request.id}`);
    setRemarks(request.remarks || '');
    setIsRemarksOpen(true);
  };

  const handleSaveRemarks = () => {
    if (!db || !selectedRequestPath) return;
    const docRef = doc(db, selectedRequestPath);
    updateDocumentNonBlocking(docRef, { 
      remarks: remarks,
      updatedAt: serverTimestamp()
    });
    setIsRemarksOpen(false);
    toast({
      title: "Remarks Saved",
      description: "Personnel feedback has been added.",
    });
  };

  if (viewMode === 'requests' || viewMode === 'applications') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-1">
            <h1 className="text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">
              {viewMode === 'applications' ? 'Authorized Permit Ledger' : 'Citizen Request Tracker'}
            </h1>
            <p className="text-muted-foreground font-bold uppercase tracking-[0.3em] text-[10px] opacity-40">
              {viewMode === 'applications' ? 'Manage Formal document applications' : 'Review community feedback and reports'}
            </p>
          </div>
          <Badge variant="outline" className="px-6 py-2 border-[#1E5A8E]/10 bg-white text-[#1E5A8E] font-black text-[10px] uppercase tracking-widest rounded-full shadow-sm">
            {filteredRequests?.length || 0} ACTIVE ENTRIES
          </Badge>
        </div>

        <Card className="border-none shadow-[0_40px_80px_-15px_rgba(0,0,0,0.05)] rounded-[3rem] overflow-hidden bg-white">
          <CardContent className="p-0">
            {isRequestsLoading ? (
              <div className="flex flex-col items-center justify-center p-32 gap-6">
                <Loader2 className="h-12 w-12 animate-spin text-[#1E5A8E] opacity-20" />
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Accessing Node Ledger...</p>
              </div>
            ) : !filteredRequests || filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-32 gap-8">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                  <FileText className="h-10 w-10 text-gray-200" />
                </div>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No entries pending review</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filteredRequests.map((req) => (
                  <div key={req.id} className="p-10 hover:bg-gray-50/50 transition-all group flex items-center justify-between">
                    <div className="flex items-center gap-8">
                      <div className={cn(
                        "w-16 h-16 rounded-[1.25rem] flex items-center justify-center border shadow-inner transition-transform duration-500 group-hover:scale-105",
                        req.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                        req.status === 'Processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        'bg-rose-50 text-rose-600 border-rose-100'
                      )}>
                        {viewMode === 'applications' ? <ClipboardList className="w-8 h-8" /> : <Info className="w-8 h-8" />}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-4">
                          <h4 className="text-3xl font-black text-[#1E5A8E] tracking-tight leading-tight">{req.type}</h4>
                          <Badge className={cn(
                            "border-none text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-md",
                            req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 
                            req.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                            req.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                            'bg-rose-100 text-rose-700'
                          )}>
                            {req.status}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[12px] text-gray-400 font-black uppercase tracking-widest">
                            Resident: <span className="text-gray-800 font-extrabold">{req.requesterName || req.userEmail || 'Resident Node'}</span>
                          </p>
                          <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">
                            Subject: <span className="text-gray-600 font-black">{req.subject}</span> • ID: <span className="font-mono text-[10px] text-[#1E5A8E]/40">{req.id.substring(0, 8).toUpperCase()}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-10 text-emerald-600 hover:bg-emerald-50 font-black text-[9px] uppercase tracking-widest px-5 rounded-xl"
                        onClick={() => handleUpdateStatus(req, 'Approved')}
                      >
                        <Check className="w-3 h-3 mr-2" /> Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-10 text-blue-600 hover:bg-blue-50 font-black text-[9px] uppercase tracking-widest px-5 rounded-xl"
                        onClick={() => handleUpdateStatus(req, 'Processing')}
                      >
                        <RotateCcw className="w-3 h-3 mr-2" /> Process
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-10 text-rose-600 hover:bg-rose-50 font-black text-[9px] uppercase tracking-widest px-5 rounded-xl"
                        onClick={() => handleUpdateStatus(req, 'Rejected')}
                      >
                        <X className="w-3 h-3 mr-2" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-10 text-gray-400 hover:bg-gray-100 font-black text-[9px] uppercase tracking-widest px-5 rounded-xl"
                        onClick={() => handleOpenRemarks(req)}
                      >
                        <MessageSquare className="w-3 h-3 mr-2" /> Remarks
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isRemarksOpen} onOpenChange={setIsRemarksOpen}>
          <DialogContent className="sm:max-w-[450px] rounded-[3rem] p-10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-[#1E5A8E] tracking-tighter uppercase">Authorized Remarks</DialogTitle>
              <DialogDescription className="font-medium text-gray-500">Update the resident on their current status node.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 pt-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Personnel Message</Label>
                <Input 
                  value={remarks} 
                  onChange={(e) => setRemarks(e.target.value)} 
                  placeholder="Enter official feedback..."
                  className="h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10"
                />
              </div>
            </div>
            <DialogFooter className="mt-8">
              <Button onClick={handleSaveRemarks} className="w-full bg-[#1E5A8E] text-white font-black py-7 rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-[#1E5A8E]/20">
                Update Remarks
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">Overview</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Row 1: Left - Budget Status */}
        <div className="md:col-span-4">
          <Card className="dashboard-card h-full rounded-[2.5rem] bg-white border-none shadow-sm">
            <CardHeader className="p-8 pb-0">
              <CardTitle className="text-lg font-black text-gray-800 tracking-tight">Current Budget Status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center p-8 pt-0">
              <div className="h-[240px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={BUDGET_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={6}
                      dataKey="value"
                    >
                      {BUDGET_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-4xl font-black text-[#1E5A8E]">65%</span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mt-1">allocated</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 w-full mt-4">
                {BUDGET_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-tight">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 1: Middle/Right - Satisfaction & Active Apps */}
        <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-[#1E5A8E] text-white border-none rounded-[2.5rem] p-10 flex items-center justify-between shadow-xl">
            <div className="space-y-3">
              <h3 className="text-xl font-black tracking-tight">Citizen Request Satisfaction</h3>
              <div className="flex items-center gap-6">
                <Smile className="w-16 h-16 opacity-80" />
                <span className="text-6xl font-black">92%</span>
              </div>
            </div>
          </Card>
          
          <Card className="bg-[#22C55E] text-white border-none rounded-[2.5rem] p-10 flex items-center justify-between shadow-xl">
            <div className="space-y-3">
              <h3 className="text-xl font-black tracking-tight">Active Applications</h3>
              <div className="flex items-center gap-6">
                <ClipboardList className="w-16 h-16 opacity-80" />
                <span className="text-6xl font-black">14</span>
              </div>
            </div>
          </Card>

          {/* Map Section */}
          <div className="md:col-span-2 relative">
            <Card className="dashboard-card overflow-hidden h-[450px] rounded-[3rem] bg-white border border-[#BDE4E4]/30 shadow-sm">
              <div className="absolute inset-0 bg-[#D8F0FA]/20" />
              <div className="absolute inset-0 p-10 flex items-center justify-center">
                <div className="relative w-full h-full border-2 border-dashed border-[#1E5A8E]/10 rounded-[3rem] flex items-center justify-center">
                  <div className="absolute top-10 left-10 w-48 h-40 bg-[#A8D9F2]/60 rounded-[40%] flex items-center justify-center border-2 border-white shadow-inner">
                    <span className="text-xs font-black text-[#1E5A8E]/40 uppercase tracking-widest">Zone A</span>
                  </div>
                  <div className="absolute top-8 right-24 w-40 h-48 bg-[#C2E8BA]/60 rounded-[50%] flex items-center justify-center border-2 border-white shadow-inner">
                    <span className="text-xs font-black text-[#1E5A8E]/40 uppercase tracking-widest">Zone B</span>
                    <Badge className="absolute -top-3 bg-white text-[#22C55E] border-none shadow-md flex gap-2 items-center px-4 py-1 rounded-full">
                      <CheckCircle2 className="w-4 h-4" /> <span className="text-[10px] font-black uppercase">Services Active</span>
                    </Badge>
                  </div>
                  <div className="absolute bottom-12 right-12 w-56 h-40 bg-[#B5C9EB]/60 rounded-[30%] flex items-center justify-center border-2 border-white shadow-inner">
                    <span className="text-xs font-black text-[#1E5A8E]/40 uppercase tracking-widest">Zone C</span>
                    <div className="absolute -bottom-3 -left-3 bg-white rounded-2xl px-4 py-2 shadow-xl flex items-center gap-3 border-none">
                      <MapPin className="w-4 h-4 text-[#1E5A8E]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Civic Hub</span>
                    </div>
                  </div>
                  <div className="z-10 bg-white shadow-2xl rounded-full px-8 py-4 flex items-center gap-4 border-none scale-110">
                    <div className="w-8 h-8 rounded-full bg-[#1E5A8E] flex items-center justify-center text-white"><LayoutDashboard className="w-4 h-4" /></div>
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-[#1E5A8E]">Live Projects</span>
                  </div>
                </div>
              </div>
              <div className="absolute top-6 right-6 flex flex-col gap-3">
                <Button variant="outline" size="icon" className="w-10 h-10 rounded-xl shadow-sm bg-white border-gray-100"><Layers className="w-5 h-5 text-gray-400" /></Button>
                <Button variant="outline" size="icon" className="w-10 h-10 rounded-xl shadow-sm bg-white border-gray-100"><Users className="w-5 h-5 text-gray-400" /></Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Row 2: Left - Application Tracking */}
        <div className="md:col-span-8">
          <Card className="dashboard-card rounded-[2.5rem] p-10 shadow-sm border-none bg-white h-full">
            <CardHeader className="p-0 mb-10">
              <CardTitle className="text-xl font-black text-[#1E5A8E] tracking-tight">Track Your Application</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col gap-10">
                <div className="flex items-center gap-8 group w-full">
                  <div className="w-16 h-16 rounded-2xl bg-[#E8F3FA] flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-500">
                    <FileBadge className="w-8 h-8 text-[#4FB0AE]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-lg font-black text-[#1E5A8E] tracking-tight">Business Permit</span>
                      <span className="text-sm font-bold text-gray-300 tracking-tight italic opacity-60">Processing...</span>
                    </div>
                    <div className="relative h-2 w-full bg-gray-100 rounded-full">
                      <div className="absolute h-full bg-[#4FB0AE] rounded-full transition-all duration-1000 ease-out" style={{ width: '85%' }} />
                      <div className="absolute top-1/2 left-[85%] -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-white border-[4px] border-[#4FB0AE] rounded-full shadow-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: Right - Recent Updates & Quick Services */}
        <div className="md:col-span-4 space-y-8">
          <Card className="dashboard-card rounded-[2.5rem] p-10 shadow-sm border-none bg-white">
            <CardHeader className="p-0 mb-8">
              <CardTitle className="text-xl font-black text-[#1E5A8E] tracking-tight">Recent Transparency Updates</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-8">
              {[
                { title: 'Road Repair Project Status', sub: 'Updated 1 hr ago', icon: MapPin, color: 'bg-blue-50 text-blue-600' },
                { title: 'City Council Meeting Minutes', sub: 'Published today', icon: FileText, color: 'bg-purple-50 text-purple-600' },
                { title: 'Budget Allocation Report Q1', sub: 'Available', icon: ShieldCheck, color: 'bg-emerald-50 text-emerald-600' }
              ].map((update, i) => (
                <div key={i} className="flex gap-6 group cursor-pointer items-center">
                  <div className={cn("shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all group-hover:rotate-6", update.color)}>
                    <update.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <h4 className="text-sm font-black text-gray-800 leading-snug group-hover:text-[#1E5A8E] transition-colors">{update.title}</h4>
                    <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest leading-none">{update.sub}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="dashboard-card rounded-[2.5rem] p-10 shadow-sm border-none bg-white">
            <CardHeader className="p-0 mb-8">
              <CardTitle className="text-xl font-black text-[#1E5A8E] tracking-tight">Quick Access Services</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              {[
                { label: 'Pay Property Tax', icon: Zap },
                { label: 'Report a Issue', icon: Info },
                { label: 'Register Vaccine', icon: Shield },
                { label: 'Download Permits', icon: FileText }
              ].map((service, i) => (
                <Button key={i} variant="ghost" className="w-full justify-start gap-4 h-16 bg-[#F4F7F9] hover:bg-[#E8F3FA] text-[#1E5A8E] font-black rounded-full border-none transition-all hover:translate-x-1 group px-4">
                  <div className="w-10 h-10 rounded-full bg-[#1E5A8E] flex items-center justify-center text-white shadow-lg shadow-[#1E5A8E]/20 shrink-0">
                    <service.icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm tracking-tight font-black">{service.label}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
