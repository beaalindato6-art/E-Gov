'use client';

import React, { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe, Shield, Loader2, UserPlus, Eye, EyeOff, Users, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface LoginProps {
  onBackClick?: () => void;
}

export function Login({ onBackClick }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const assignedRole = email.toLowerCase() === 'admin@gov.com' ? 'admin' : 'citizen';

        const userDocRef = doc(db, 'users', user.uid);
        const profileData = {
          id: user.uid,
          email: user.email,
          firstName: firstName || (assignedRole === 'admin' ? 'Personnel' : 'Resident'),
          lastName: lastName || '',
          role: assignedRole,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        setDoc(userDocRef, profileData)
          .catch((error) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: userDocRef.path,
              operation: 'create',
              requestResourceData: profileData
            }));
          });
          
        toast({
          title: assignedRole === 'admin' ? "Personnel Authorized" : "Registration Successful",
          description: assignedRole === 'admin' ? "Welcome back to the management suite." : "Welcome to the community portal.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: isSignUp ? "Registration Failed" : "Authentication Failed",
        description: error.message || "Please check your credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F7F9] p-4 relative">
      {onBackClick && (
        <button 
          onClick={onBackClick}
          className="absolute top-10 left-10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#1E5A8E] hover:opacity-70 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Home
        </button>
      )}

      <div className="w-full max-w-md space-y-12 animate-in fade-in duration-700">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-[#1E5A8E] rounded-[1.5rem] flex items-center justify-center shadow-[0_20px_40px_rgba(30,90,142,0.25)] group transition-transform hover:scale-105">
            <Globe className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-[#1E5A8E] tracking-tight">E-Governance Portal</h1>
            <p className="text-[#94A3B8] text-[10px] font-black uppercase tracking-[0.3em]">Municipal Asset Management</p>
          </div>
        </div>

        <Card className="border-none shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-[#F8FAFC] border-b border-gray-100 p-10">
            <CardTitle className="flex items-center gap-3 text-lg font-black text-[#1E5A8E] tracking-tight">
              {isSignUp ? (
                <><Users className="w-5 h-5" /> User Registration</>
              ) : (
                <><Shield className="w-5 h-5" /> Personnel Access</>
              )}
            </CardTitle>
            <CardDescription className="text-xs font-medium text-[#64748B]">
              {isSignUp 
                ? 'Register to create your municipal identity.' 
                : 'Enter your municipal credentials to access the Management Hub.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-10 px-10 pb-8">
            <form onSubmit={handleAuth} className="space-y-6">
              {isSignUp && (
                <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="space-y-3">
                    <Label htmlFor="firstName" className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">First Name</Label>
                    <Input 
                      id="firstName" 
                      placeholder="Enter first name" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="lastName" className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">Last Name</Label>
                    <Input 
                      id="lastName" 
                      placeholder="Enter last name" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10"
                    />
                  </div>
                </div>
              )}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">Civic Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@government.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10 font-medium"
                  required
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8]">Secure Password</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-12 h-14 rounded-2xl border-gray-100 bg-[#F8FAFC] focus:ring-[#1E5A8E]/10 font-medium"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 hover:bg-transparent text-[#94A3B8] hover:text-[#1E5A8E] transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full py-8 bg-[#1E5A8E] hover:bg-[#154167] text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl shadow-[0_20px_40px_rgba(30,90,142,0.25)] border-none transition-all hover:-translate-y-0.5" 
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4" />
                    <span>{isSignUp ? 'Authorize Registration' : 'Sign In Now'}</span>
                  </div>
                )}
              </Button>
              
              <div className="pt-4 text-center">
                <button 
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] hover:text-[#1E5A8E] transition-colors underline underline-offset-8 decoration-gray-200"
                >
                  {isSignUp ? "Return to Sign In" : "Need to register? Create Account"}
                </button>
              </div>
            </form>
          </CardContent>
          <CardFooter className="bg-[#F8FAFC] py-5 flex justify-center border-t border-gray-100">
            <p className="text-[9px] text-[#94A3B8] flex items-center gap-2 uppercase font-black tracking-[0.2em]">
              <Shield className="w-3 h-3" /> Secure Government Access Node
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
