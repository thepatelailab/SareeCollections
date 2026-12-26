
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirebase, useStorage } from '@/firebase';
import { useAppContext } from '@/components/providers/app-provider';
import { PartnerInventory } from './components/partner-inventory';
import { PartnerOrders } from './components/partner-orders';
import { RestockRequests } from './components/restock-requests';
import { WholesalerAddSareeDialog } from './components/add-saree-dialog';
import { LayoutDashboard, Store, LogOut, Copy, CheckCircle2, Settings, Loader2, Package, Bell, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { signOut } from 'firebase/auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { UserProfile } from '@/lib/types';
import Image from 'next/image';

// Increase timeout for AI generation tasks triggered from this page on Vercel
export const maxDuration = 60;

export default function PartnerDashboardPage() {
  const { user, isUserLoading } = useUser();
  const { firestore, auth } = useFirebase();
  const storage = useStorage();
  const { isWholesaler, isAdmin, refetchUserProfile, userProfile } = useAppContext();
  const router = useRouter();
  const { toast } = useToast();
  
  const [copied, setCopied] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [defaultLifestylePrompt, setDefaultLifestylePrompt] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isUserLoading && !isWholesaler && !isAdmin) {
      router.push('/');
    }
  }, [user, isUserLoading, isWholesaler, isAdmin, router]);

  useEffect(() => {
    if (userProfile) {
      setBusinessName(userProfile.businessName || (isAdmin ? 'Admin Boutique' : ''));
      setBannerPreview(userProfile.bannerUrl || null);
      setDefaultLifestylePrompt(userProfile.defaultLifestylePrompt || 'on a minimalist marble surface with soft natural sunlight and deep shadows');
    }
  }, [userProfile, isAdmin]);

  const handleLogout = () => {
    if (auth) {
      signOut(auth);
      router.push('/');
    }
  };

  const copyBoutiqueLink = () => {
    if (typeof window !== 'undefined' && user?.uid) {
      const link = `${window.location.origin}/partners/${user.uid}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      toast({ title: 'Boutique Link Copied!' });
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleUpdateBoutique = async () => {
    if (!firestore || !user?.uid || !storage) return;

    setIsUpdatingProfile(true);
    try {
      let bannerUrl = bannerPreview;
      if (bannerFile) {
        const bannerRef = ref(storage, `users/${user.uid}/banner.jpg`);
        const uploadSnapshot = await uploadBytes(bannerRef, bannerFile);
        bannerUrl = await getDownloadURL(uploadSnapshot.ref);
      }

      await setDoc(doc(firestore, 'users', user.uid), {
        businessName: businessName.trim(),
        bannerUrl,
        defaultLifestylePrompt: defaultLifestylePrompt.trim(),
        role: isAdmin ? 'admin' : 'wholesaler',
        updatedAt: serverTimestamp()
      }, { merge: true });

      await refetchUserProfile();
      toast({ title: 'Boutique Updated' });
      setBannerFile(null);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setBannerFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setBannerPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  if (isUserLoading || (!isWholesaler && !isAdmin)) {
    return <div className="container mx-auto px-4 py-20 text-center">Loading dashboard...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl space-y-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-primary p-3 rounded-2xl text-white shadow-xl">
            <LayoutDashboard className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-headline text-primary">{businessName || (isAdmin ? 'Admin Boutique' : 'Wholesale Center')}</h1>
            <p className="text-muted-foreground font-medium italic text-xs">{isAdmin ? 'Master Administrator' : 'Wholesale Partner'} • ID: {user?.uid.slice(-6)}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
           <button onClick={copyBoutiqueLink} className={`flex items-center gap-2 px-6 h-12 rounded-xl transition-all font-bold text-sm ${copied ? "bg-primary text-white" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}>
             {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy URL'}
           </button>
           <WholesalerAddSareeDialog />
           <Button variant="outline" size="icon" onClick={handleLogout} className="rounded-full h-12 w-12 text-destructive">
             <LogOut className="h-5 w-5" />
           </Button>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="space-y-8">
        <TabsList className="grid w-full grid-cols-4 lg:w-[800px] h-14 bg-muted/40 p-1.5 rounded-2xl border">
          <TabsTrigger value="inventory" className="flex items-center gap-2 rounded-xl font-headline text-lg">
            <Store className="h-5 w-5" /> Boutique
          </TabsTrigger>
          <TabsTrigger value="orders" className="flex items-center gap-2 rounded-xl font-headline text-lg">
            <Package className="h-5 w-5" /> Orders
          </TabsTrigger>
          <TabsTrigger value="waitlist" className="flex items-center gap-2 rounded-xl font-headline text-lg">
            <Bell className="h-5 w-5" /> Waitlist
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2 rounded-xl font-headline text-lg">
            <Settings className="h-5 w-5" /> Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <PartnerInventory />
        </TabsContent>

        <TabsContent value="orders">
          <PartnerOrders />
        </TabsContent>

        <TabsContent value="waitlist">
          <RestockRequests />
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] shadow-xl border-primary/5 overflow-hidden">
              <CardHeader className="p-8 bg-primary text-primary-foreground">
                <CardTitle className="font-headline text-2xl">Boutique Identity</CardTitle>
                <CardDescription className="text-primary-foreground/70">Manage your public brand information.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="business-name" className="text-sm font-bold text-primary">Business Name</Label>
                  <Input 
                    id="business-name" 
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="h-12 rounded-xl border-primary/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary">Banner Image</Label>
                  <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border bg-muted mb-4">
                    {bannerPreview && <Image src={bannerPreview} alt="Banner" fill className="object-cover" />}
                    <Input type="file" accept="image/*" onChange={handleBannerChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                </div>
                <Button onClick={handleUpdateBoutique} disabled={isUpdatingProfile} className="w-full h-14 rounded-2xl shadow-lg">
                  {isUpdatingProfile ? <Loader2 className="animate-spin h-5 w-5" /> : 'Save Identity Changes'}
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-[2.5rem] shadow-xl border-primary/5 overflow-hidden">
              <CardHeader className="p-8 bg-accent text-accent-foreground">
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                   <Sparkles className="h-6 w-6" /> AI Automation
                </CardTitle>
                <CardDescription className="text-accent-foreground/70">Set default values for AI generation tasks.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="default-lifestyle" className="text-sm font-bold text-primary">Default Lifestyle Background</Label>
                  <Textarea 
                    id="default-lifestyle" 
                    value={defaultLifestylePrompt}
                    onChange={(e) => setDefaultLifestylePrompt(e.target.value)}
                    className="min-h-[120px] rounded-xl border-primary/10 leading-relaxed text-sm"
                    placeholder="e.g. on a minimalist marble surface with soft natural sunlight and deep shadows"
                  />
                  <p className="text-[10px] text-muted-foreground italic">
                    This prompt will be pre-filled whenever you upload a new Crochet item.
                  </p>
                </div>
                <Button onClick={handleUpdateBoutique} disabled={isUpdatingProfile} className="w-full h-14 rounded-2xl bg-primary text-white shadow-lg">
                   {isUpdatingProfile ? <Loader2 className="animate-spin h-5 w-5" /> : 'Update Automation Rules'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
