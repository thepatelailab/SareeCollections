'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { doc, setDoc, getDocs, collection, query, where, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldCheck, AlertCircle, UserCheck, ArrowRight, LogOut } from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import Link from 'next/link';

export function PartnerLoginForm() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user: currentUser, isUserLoading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { refetchUserProfile, isWholesaler, isAdmin } = useAppContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const redirectUrl = searchParams.get('redirect') || '/partner/dashboard';

  const getApprovedRequest = async (emailToCheck: string) => {
    if (!firestore) return null;
    const cleanEmail = emailToCheck.trim().toLowerCase();
    
    const q = query(
      collection(firestore, 'wholesalerRequests'), 
      where('email', 'in', [cleanEmail, emailToCheck.trim()]),
      where('status', '==', 'approved')
    );
    
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data();
    }
    return null;
  };

  const handleVerifyCurrentSession = async () => {
    if (!firestore || !currentUser || !currentUser.email) return;
    setIsLoading(true);
    try {
      const approvedRequest = await getApprovedRequest(currentUser.email);
      if (!approvedRequest) {
        toast({
          variant: 'destructive',
          title: 'Approval Not Found',
          description: 'Your application is not approved yet. Please check your email or apply now.',
        });
        return;
      }

      const userRef = doc(firestore, 'users', currentUser.uid);
      await setDoc(userRef, { 
        role: 'wholesaler',
        businessName: approvedRequest.name,
        email: currentUser.email,
        updatedAt: new Date()
      }, { merge: true });

      await refetchUserProfile();
      toast({ title: 'Partner Status Verified!', description: 'Redirecting to your dashboard...' });
      router.push(redirectUrl);
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Verification Error', description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!auth || !email) {
      toast({ variant: 'destructive', title: 'Email Required', description: 'Please enter your email address to reset your password.' });
      return;
    }
    setIsLoading(true);
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, email);
      toast({ title: 'Reset Email Sent', description: 'Check your inbox for password reset instructions.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthAction = async (action: 'login' | 'signup') => {
    if (!auth || !firestore) return;
    setIsLoading(true);

    try {
      const { signInWithEmailAndPassword, createUserWithEmailAndPassword } = await import('firebase/auth');
      const approvedRequest = await getApprovedRequest(email);

      if (!approvedRequest) {
        toast({
          variant: 'destructive',
          title: 'Verification Failed',
          description: 'This email is not authorized. Please apply for partner approval first.',
        });
        setIsLoading(false);
        return;
      }

      let finalUser;
      try {
        if (action === 'signup') {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          finalUser = userCredential.user;
        } else {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          finalUser = userCredential.user;
        }
      } catch (authErr: any) {
        if (authErr.code === 'auth/email-already-in-use') {
          toast({
            variant: 'destructive',
            title: 'Account Exists',
            description: 'You already have an account. Please switch to "Sign In" and use your existing password.',
          });
          setIsLoading(false);
          return;
        }
        
        if (authErr.code === 'auth/invalid-credential' || authErr.code === 'auth/wrong-password') {
          throw new Error("Invalid password. If you previously registered as a customer, use that password.");
        }
        
        throw authErr;
      }

      const userRef = doc(firestore, 'users', finalUser.uid);
      await setDoc(userRef, { 
        role: 'wholesaler',
        businessName: approvedRequest.name,
        email: finalUser.email,
        updatedAt: new Date()
      }, { merge: true });
      
      await refetchUserProfile();
      toast({ title: 'Authentication Successful!', description: 'Accessing your partner dashboard...' });
      router.push(redirectUrl);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  // If user is already logged in (e.g. as a customer)
  if (currentUser && !currentUser.isAnonymous) {
    return (
      <div className="w-full max-w-md mx-auto space-y-6">
        <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white/80 backdrop-blur-sm p-2">
          <CardHeader className="text-center pt-10 pb-6">
            <div className="mx-auto bg-green-100 p-5 rounded-full w-fit mb-6">
              <UserCheck className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-headline text-primary">Welcome Back</CardTitle>
            <CardDescription className="text-muted-foreground font-medium pt-2">
              You are signed in as <span className="text-primary font-bold">{currentUser.email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10 space-y-4">
            {(isWholesaler || isAdmin) ? (
              <Button asChild className="w-full h-16 rounded-2xl text-xl font-headline bg-primary hover:bg-primary/90 shadow-lg">
                <Link href="/partner/dashboard">Enter Dashboard <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-xs text-blue-700 leading-relaxed mb-4">
                  Existing account detected. If your partnership application was approved for this email, click below to activate your boutique.
                </div>
                <Button 
                  onClick={handleVerifyCurrentSession} 
                  disabled={isLoading}
                  className="w-full h-16 rounded-2xl text-xl font-headline bg-primary hover:bg-primary/90 shadow-lg"
                >
                  {isLoading ? <Loader2 className="animate-spin h-6 w-6" /> : 'Verify & Access Dashboard'}
                </Button>
                <div className="text-center pt-2">
                  <Link href="/become-a-partner" className="text-xs text-muted-foreground hover:text-primary transition-colors underline underline-offset-4">
                    Not approved yet? Apply for partnership
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="bg-muted/30 p-4 flex justify-center">
            <Button variant="ghost" size="sm" onClick={() => auth?.signOut()} className="text-destructive hover:bg-destructive/5 font-bold uppercase tracking-widest text-[10px]">
              <LogOut className="h-3 w-3 mr-2" /> Sign Out from {currentUser.email}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-8">
      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-transparent h-auto p-0 mb-8 gap-4">
          <TabsTrigger 
            value="login" 
            className="rounded-xl h-12 text-sm font-bold tracking-wider bg-[#E5E7EB]/50 data-[state=active]:bg-primary data-[state=active]:text-white transition-all shadow-none"
          >
            Sign In
          </TabsTrigger>
          <TabsTrigger 
            value="signup" 
            className="rounded-xl h-12 text-sm font-bold tracking-wider bg-[#E5E7EB]/50 data-[state=active]:bg-primary data-[state=active]:text-white transition-all shadow-none"
          >
            Register
          </TabsTrigger>
        </TabsList>

        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden bg-white/80 backdrop-blur-sm">
          <TabsContent value="login" className="m-0">
             <CardHeader className="p-8 pb-4">
              <CardTitle className="text-3xl font-headline text-primary flex items-center gap-3">
                 Welcome Back
              </CardTitle>
              <CardDescription className="text-muted-foreground font-medium pt-1">
                Access your partner dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
               <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-primary font-bold ml-1">Work Email</Label>
                  <Input 
                    type="email" 
                    placeholder="your@email.com"
                    className="bg-[#EBF1FF] border-none h-14 rounded-xl px-4 text-primary focus-visible:ring-primary/20" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-bold ml-1">Password</Label>
                    <Button variant="link" onClick={handleResetPassword} className="px-0 font-bold text-[10px] uppercase tracking-widest text-primary h-auto py-0">Forgot password?</Button>
                  </div>
                  <Input 
                    type="password" 
                    className="bg-[#EBF1FF] border-none h-14 rounded-xl px-4 text-primary focus-visible:ring-primary/20" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>
              </div>
              <Button 
                onClick={() => handleAuthAction('login')} 
                className="w-full h-16 rounded-2xl text-xl font-headline bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20" 
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="animate-spin h-6 w-6" /> : 'Sign In'}
              </Button>
            </CardContent>
          </TabsContent>

          <TabsContent value="signup" className="m-0">
            <CardHeader className="p-8 pb-2">
              <CardTitle className="text-3xl font-headline text-[#2D1B2E] flex items-center gap-3">
                <div className="bg-green-100 p-1.5 rounded-md">
                  <ShieldCheck className="h-6 w-6 text-green-600" />
                </div>
                Onboarding
              </CardTitle>
              <CardDescription className="text-muted-foreground font-medium pt-1">
                Create your account using your approved email.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-8 pt-4 space-y-6">
              <div className="bg-[#F0FDF4] p-5 rounded-2xl border border-[#DCFCE7]">
                <p className="text-[10px] font-black tracking-widest text-[#166534] leading-relaxed uppercase">
                  Verification Required: Only approved email addresses can finalize registration.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[#2D1B2E] font-bold ml-1 text-sm">Approved Email</Label>
                  <Input 
                    type="email" 
                    placeholder="partner@mycrochethub.in"
                    className="bg-[#EBF1FF] border-none h-14 rounded-xl px-4 text-[#2D1B2E] focus-visible:ring-primary/20 placeholder:text-[#2D1B2E]/30" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[#2D1B2E] font-bold ml-1 text-sm">Choose Password</Label>
                  <Input 
                    type="password" 
                    className="bg-[#EBF1FF] border-none h-14 rounded-xl px-4 text-[#2D1B2E] focus-visible:ring-primary/20" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>
              </div>

              <Button 
                onClick={() => handleAuthAction('signup')} 
                className="w-full h-16 rounded-2xl text-xl font-headline bg-[#4CAF50] hover:bg-[#43A047] shadow-lg shadow-green-600/20 text-white transition-all transform active:scale-[0.98]" 
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="animate-spin h-6 w-6" /> : 'Verify & Register'}
              </Button>
            </CardContent>
          </TabsContent>
        </Card>
      </Tabs>
      
      <div className="text-center pt-4">
        <Link href="/" className="text-sm font-bold text-[#8D7B7B] hover:text-primary transition-colors uppercase tracking-widest border-b border-transparent hover:border-[#8D7B7B]">
          Return to Marketplace
        </Link>
      </div>
    </div>
  );
}
