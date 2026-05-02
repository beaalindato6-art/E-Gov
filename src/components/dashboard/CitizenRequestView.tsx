'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Send, Clock, CheckCircle2, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const SERVICE_TYPES = [
  "Business Permit Application",
  "Birth Certificate Request",
  "Marriage Certificate Request",
  "Death Certificate Request",
  "Building Permit Application",
  "Property Tax Inquiry",
  "Community Tax Certificate (Cedula)",
  "Waste Management Feedback",
  "Infrastructure Report",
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
  "Burial/Financial Assistance (AICS)",
  "Tricycle Operator's Permit (MTOP)",
  "Special Use Permit"
];

export function CitizenRequestView() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [submitting, setSubmitting] = useState(false);
  const [serviceType, setServiceType] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  const myRequestsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return collection(db, 'users', user.uid, 'requests');
  }, [db, user?.uid]);
  
  const { data: requests, isLoading: isRequestsLoading } = useCollection(myRequestsQuery);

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
      await addDoc(collection(db, 'users', user.uid, 'requests'), {
        userId: user.uid,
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
        title: "Request Submitted",
        description: "Your municipal application has been logged and is pending review."
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: "Could not submit request. Please try again later."
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-[#1E5A8E] tracking-tighter">Municipal Request Center</h1>
        <p className="text-muted-foreground font-medium">Submit and monitor your local government service applications with ease.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Submission Form */}
        <div className="lg:col-span-5">
          <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white sticky top-32">
            <CardHeader className="bg-[#1E5A8E] text-white p-10">
              <CardTitle className="text-xl font-black uppercase tracking-widest flex items-center gap-3">
                <Send className="w-5 h-5" /> New Application
              </CardTitle>
              <CardDescription className="text-white/60 font-medium">
                Fill out the details below to start a formal municipal request.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Service Category</Label>
                  <Select value={serviceType} onValueChange={setServiceType}>
                    <SelectTrigger className="h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10">
                      <SelectValue placeholder="Select a municipal service..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {SERVICE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Subject</Label>
                  <Input 
                    placeholder="Brief title of your request" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="h-14 rounded-2xl border-gray-100 focus:ring-[#1E5A8E]/10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Request Details</Label>
                  <Textarea 
                    placeholder="Provide specific information or context for your request..." 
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
                  Submit Application
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Status Ledger */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black text-[#0F172A] tracking-tight">Recent Submissions</h2>
            <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[#1E5A8E]/10 text-[#1E5A8E] border-none font-black text-[10px] uppercase tracking-widest">
              {requests?.length || 0} Total
            </div>
          </div>

          <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white min-h-[500px]">
            <CardContent className="p-0">
              {isRequestsLoading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-[#1E5A8E] opacity-20" />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Accessing Ledger...</p>
                </div>
              ) : !requests || requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 gap-6 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                    <FileText className="h-10 w-10 text-gray-200" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">No active applications found.</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">Your formal requests will appear here once submitted.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {requests.map((req) => (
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
                            <h4 className="text-sm font-black text-gray-800 tracking-tight">{req.subject}</h4>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{req.type}</p>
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
                      {req.remarks && (
                        <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10">
                          <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1 flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3" /> Personnel Remarks
                          </p>
                          <p className="text-[11px] text-primary/80 font-bold">{req.remarks}</p>
                        </div>
                      )}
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
