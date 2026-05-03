'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Send, Clock, CheckCircle2, AlertCircle, Loader2, ShieldCheck, ClipboardList } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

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

interface CitizenRequestViewProps {
  mode: 'request' | 'applications';
}

export function CitizenRequestView({ mode }: CitizenRequestViewProps) {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [submitting, setSubmitting] = useState(false);
  const [serviceType, setServiceType] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);
  const { data: profile } = useDoc(userProfileRef);

  const myRequestsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return collection(db, 'users', user.uid, 'requests');
  }, [db, user?.uid]);
  
  const { data: allRequests, isLoading: isRequestsLoading } = useCollection(myRequestsQuery);

  const currentServiceTypes = mode === 'applications' ? APPLICATION_TYPES : REQUEST_TYPES;
  
  const filteredRequests = allRequests?.filter(req => {
    if (mode === 'applications') {
      return APPLICATION_TYPES.includes(req.type);
    } else {
      return REQUEST_TYPES.includes(req.type);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user?.uid) return;
    if (!serviceType || !subject || !details) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in all fields before submitting."
      });
      return;
    }

    setSubmitting(true);
    try {
      // High-fidelity name capture: prioritized combined name, then first name, then email
      let requesterFullName = 'Resident Node';
      if (profile?.firstName || profile?.lastName) {
        requesterFullName = `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim();
      } else if (user.email) {
        requesterFullName = user.email;
      }

      await addDoc(collection(db, 'users', user.uid, 'requests'), {
        userId: user.uid,
        userEmail: user.email,
        requesterName: requesterFullName,
        type: serviceType,
        subject: subject,
        details: details,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setServiceType("");
      setSubject("");
      setDetails("");
      toast({
        title: mode === 'applications' ? "Application Logged" : "Request Submitted",
        description: `Your ${mode} has been entered into the municipal system.`
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: "Could not submit. Please try again later."
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-[#1E5A8E] tracking-tighter uppercase">
          {mode === 'applications' ? 'Municipal Application Hub' : 'Citizen Request Center'}
        </h1>
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs opacity-60">
          {mode === 'applications' ? 'Secure Permit & Document Processing' : 'Direct Civic Feedback & Assistance'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Submission Form */}
        <div className="lg:col-span-5">
          <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white sticky top-32">
            <CardHeader className="bg-[#1E5A8E] text-white p-10">
              <CardTitle className="text-xl font-black uppercase tracking-widest flex items-center gap-3">
                {mode === 'applications' ? <ClipboardList className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                {mode === 'applications' ? 'File Application' : 'New Request'}
              </CardTitle>
              <CardDescription className="text-white/60 font-medium">
                {mode === 'applications' 
                  ? 'Complete the following fields to start your formal document processing.' 
                  : 'Submit your civic inquiries or reports for municipal review.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Service Category</Label>
                  <Select value={serviceType} onValueChange={setServiceType}>
                    <SelectTrigger className="h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10">
                      <SelectValue placeholder={mode === 'applications' ? "Select a permit or certificate..." : "Select inquiry type..."} />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {currentServiceTypes.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Subject</Label>
                  <Input 
                    placeholder="Brief title" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Specific Details</Label>
                  <Textarea 
                    placeholder="Provide context..." 
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="min-h-[160px] rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10 p-4"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-[#1E5A8E] hover:bg-[#154167] text-white font-black py-8 rounded-2xl uppercase tracking-[0.2em] text-xs shadow-xl shadow-[#1E5A8E]/20"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : <Send className="w-5 h-5 mr-3" />}
                  Submit to Personnel
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Status Ledger */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black text-[#0F172A] tracking-tight uppercase">Authorized Ledger</h2>
            <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[#1E5A8E]/10 text-[#1E5A8E] border-none font-black text-[10px] uppercase tracking-widest">
              {filteredRequests?.length || 0} ACTIVE
            </div>
          </div>

          <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white min-h-[500px]">
            <CardContent className="p-0">
              {isRequestsLoading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-[#1E5A8E] opacity-20" />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Accessing Node...</p>
                </div>
              ) : !filteredRequests || filteredRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 gap-6 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                    <FileText className="h-10 w-10 text-gray-200" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">No active {mode} found.</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">Your formal documents will appear here once processed.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {filteredRequests.map((req) => (
                    <div key={req.id} className="p-8 hover:bg-gray-50/50 transition-all group">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center",
                            req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                            req.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 'bg-primary/5 text-primary'
                          )}>
                            {req.status === 'Approved' ? <CheckCircle2 className="w-5 h-5" /> : 
                             req.status === 'Pending' ? <Clock className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-gray-800 tracking-tight">{req.type}</h4>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Sync ID: {req.id.substring(0,8).toUpperCase()}</p>
                          </div>
                        </div>
                        <div className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border-none text-[8px] font-black uppercase tracking-widest",
                          req.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                          req.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-primary/10 text-primary'
                        )}>
                          {req.status}
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-medium">
                        {req.details}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
