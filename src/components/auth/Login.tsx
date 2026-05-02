'use client';

import React, { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Globe, Shield, Loader2, Key, UserPlus, LogIn, Eye, EyeOff, Users } from 'lucide-react';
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
        
        // Create UserProfile in Firestore
        const userDocRef = doc(db, 'users', user.uid);
        const profileData = {
          id: user.uid,
          email: user.email,
          firstName,
          lastName,
          role: 'citizen',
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
          title: "Registration Successful",
          description: "Welcome to the community, citizen.",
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

  const handleAnonymousLogin = async () => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Guest Access Failed",
        description: "Could not initiate guest session.",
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
                <><Users className="w-5 h-5 text-secondary" /> Citizen Registration</>
              ) : (
                <><Shield className="w-5 h-5 text-primary" /> Administrator Login</>
              )}
            </CardTitle>
            <CardDescription>
              {isSignUp 
                ? 'Join the portal to access services and track your community requests.' 
                : 'Authorized personnel only. Enter your credentials to manage civic assets.'}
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
                  placeholder={isSignUp ? "you@example.com" : "admin@city.gov"} 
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
              <Button type="submit" className={`w-full ${isSignUp ? 'bg-secondary hover:bg-secondary/90' : 'bg-primary hover:bg-primary/90'}`} disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isSignUp ? (
                  <><UserPlus className="w-4 h-4 mr-2" /> Register as Citizen</>
                ) : (
                  <><Shield className="w-4 h-4 mr-2" /> Admin Sign In</>
                )}
              </Button>
            </form>
          </CardContent>
          <div className="px-6 pb-6 text-center space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground">Verification</span>
              </div>
            </div>
            
            <Button 
              variant="ghost" 
              className="w-full text-xs hover:bg-muted" 
              onClick={() => setIsSignUp(!isSignUp)}
              disabled={loading}
            >
              {isSignUp ? (
                <><LogIn className="w-3 h-3 mr-2" /> Switching to Admin Login?</>
              ) : (
                <><Users className="w-3 h-3 mr-2" /> Not an admin? Register as a Citizen</>
              )}
            </Button>

            <Button variant="outline" className="w-full border-dashed" onClick={handleAnonymousLogin} disabled={loading}>
              <Key className="w-4 h-4 mr-2" />
              Quick Guest Access
            </Button>
          </div>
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
