'use client';

import React, { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe, Shield, Loader2, UserPlus, Eye, EyeOff, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function Login() {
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
        
        // Auto-assign admin role for the specific demo email
        const assignedRole = email.toLowerCase() === 'admin@gov.com' ? 'admin' : 'citizen';

        // Create UserProfile in Firestore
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
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-8 animate-in fade-in duration-500">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20 mb-6 group transition-transform hover:scale-105">
            <Globe className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">E-Governance Portal</h1>
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest opacity-70">Municipal Asset Management</p>
        </div>

        <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] overflow-hidden">
          <CardHeader className={isSignUp ? "bg-secondary/5 border-b border-secondary/10" : "bg-primary/5 border-b border-primary/10"}>
            <CardTitle className="flex items-center gap-2 text-xl">
              {isSignUp ? (
                <><Users className="w-5 h-5 text-secondary" /> User Registration</>
              ) : (
                <><Shield className="w-5 h-5 text-primary" /> Personnel Access</>
              )}
            </CardTitle>
            <CardDescription className="text-xs font-medium">
              {isSignUp 
                ? 'Register with admin@Gov.com for Personnel access privileges.' 
                : 'Enter your municipal credentials to access the Management Hub.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-[10px] font-bold uppercase tracking-widest opacity-70">First Name</Label>
                    <Input 
                      id="firstName" 
                      placeholder="Jane" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Last Name</Label>
                    <Input 
                      id="lastName" 
                      placeholder="Doe" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="h-11"
                    />
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Civic Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder={isSignUp ? "admin@Gov.com" : "admin@Gov.com"} 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 font-medium"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest opacity-70">Secure Password</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="admin123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10 h-11 font-medium tracking-widest"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-primary transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button 
                type="submit" 
                className={`w-full py-7 text-base font-black transition-all shadow-xl hover:-translate-y-0.5 active:scale-[0.98] ${isSignUp ? 'bg-secondary hover:bg-secondary/90 shadow-secondary/20 border-none' : 'bg-primary hover:bg-primary/90 shadow-primary/30 border-none uppercase tracking-[0.2em]'}`} 
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5" />
                    <span>{isSignUp ? 'Authorize Registration' : 'Sign In Now'}</span>
                  </div>
                )}
              </Button>
              
              <div className="pt-6 text-center">
                <button 
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors underline underline-offset-8"
                >
                  {isSignUp ? "Return to Sign In" : "Need to register? Create Personnel Account"}
                </button>
              </div>
            </form>
          </CardContent>
          <CardFooter className="bg-muted/50 py-4 flex justify-center border-t">
            <p className="text-[9px] text-muted-foreground flex items-center gap-2 uppercase font-black tracking-[0.2em]">
              <Shield className="w-3 h-3" /> Secure Government Access Node
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
