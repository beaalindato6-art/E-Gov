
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
          firstName,
          lastName,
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
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 mb-6">
            <Globe className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">CivicPromoter</h1>
          <p className="text-muted-foreground text-sm">Professional E-Governance Brochure Suite</p>
        </div>

        <Card className="border-none shadow-2xl overflow-hidden">
          <CardHeader className={isSignUp ? "bg-secondary/5 border-b border-secondary/10" : "bg-primary/5 border-b border-primary/10"}>
            <CardTitle className="flex items-center gap-2">
              {isSignUp ? (
                <><Users className="w-5 h-5 text-secondary" /> User Registration</>
              ) : (
                <><Shield className="w-5 h-5 text-primary" /> Personnel Sign In</>
              )}
            </CardTitle>
            <CardDescription>
              {isSignUp 
                ? 'Join the community portal to access digital government services.' 
                : 'Enter your city hall credentials (admin@Gov.com) to manage civic assets.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" 
                      placeholder="Jane" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required={isSignUp}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" 
                      placeholder="Doe" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required={isSignUp}
                    />
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder={isSignUp ? "you@example.com" : "admin@Gov.com"} 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Security Password</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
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
                className={`w-full py-7 text-base font-black transition-all shadow-xl ${isSignUp ? 'bg-secondary hover:bg-secondary/90 shadow-secondary/20 border-none' : 'bg-[#0a1a3a] hover:bg-primary shadow-primary/30 border-none uppercase tracking-widest'}`} 
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isSignUp ? (
                  <div className="flex items-center gap-3">
                    <UserPlus className="w-5 h-5" />
                    <span>Register Account</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5" />
                    <span>Admin Sign In</span>
                  </div>
                )}
              </Button>
              
              <div className="pt-4 text-center">
                <button 
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors underline underline-offset-4"
                >
                  {isSignUp ? "Personnel? Switch to Sign In" : "Not an admin? Create a citizen account"}
                </button>
              </div>
            </form>
          </CardContent>
          <CardFooter className="bg-muted/50 py-4 flex justify-center">
            <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 uppercase font-bold tracking-widest">
              <Shield className="w-3 h-3" /> Secure Government Access Protocol
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
