/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  PlayCircle, 
  ClipboardList, 
  Wallet, 
  User as UserIcon, 
  Trophy, 
  Bell, 
  LogOut, 
  ShieldCheck,
  Smartphone,
  ExternalLink,
  MessageSquare,
  Youtube,
  Send,
  AlertCircle,
  Menu,
  X,
  CreditCard,
  History,
  Lock,
  Gamepad2,
  Copy
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { doc, updateDoc, increment, collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from './lib/firebase';
import { AdminNotice, Task, UserProfile, WithdrawalRecord } from './types';
import { showMonetageAd, openAdstraLink } from './lib/ads';

// Components
const Navbar = () => {
  const { profile, login } = useAuth();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 glass flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center font-bold text-lg">
          A
        </div>
        <span className="font-bold text-xl tracking-tight">Ads Dekho</span>
      </div>
      
      <div className="flex items-center gap-4">
        {profile ? (
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-full border border-white/10 bg-white/5">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="font-semibold text-sm">{profile.balance.toFixed(0)} Coins</span>
          </div>
        ) : (
          <button 
            onClick={login}
            className="px-4 py-1.5 rounded-full bg-gradient-primary text-sm font-bold shadow-lg shadow-primary/20"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
};

const BottomNav = () => {
  const location = useLocation();
  const tabs = [
    { id: 'dashboard', icon: Home, label: 'Home', path: '/' },
    { id: 'ads', icon: PlayCircle, label: 'Ads', path: '/ads' },
    { id: 'tasks', icon: ClipboardList, label: 'Tasks', path: '/tasks' },
    { id: 'invite', icon: Send, label: 'Invite', path: '/invite' },
    { id: 'wallet', icon: Wallet, label: 'Wallet', path: '/wallet' },
    { id: 'profile', icon: UserIcon, label: 'Profile', path: '/profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 glass-dark flex items-center justify-around px-1 z-50 pb-safe">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.path;
        return (
          <Link key={tab.id} to={tab.path} className="flex flex-col items-center gap-1 min-w-[56px]">
            <motion.div
              animate={{
                scale: isActive ? 1.2 : 1,
                color: isActive ? '#ec4899' : '#94a3b8'
              }}
              className="relative"
            >
              <tab.icon className="w-6 h-6" />
              {isActive && (
                <motion.div
                  layoutId="indicator"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-pink-500"
                />
              )}
            </motion.div>
            <span className={`text-[10px] font-medium ${isActive ? 'text-pink-500' : 'text-slate-400'}`}>
              {tab.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

// Pages
const Dashboard = () => {
  const { profile } = useAuth();
  const [notices, setNotices] = useState<AdminNotice[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'), limit(1));
    return onSnapshot(q, (snap) => {
      setNotices(snap.docs.map(d => ({ id: d.id, ...d.data() } as AdminNotice)));
    });
  }, []);

  if (!profile) return (
    <div className="flex items-center justify-center p-12">
      <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in transition-all duration-500">
      {/* Notice Section */}
      <AnimatePresence>
        {notices.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl glass border-primary/20 flex gap-4 items-start"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1 neon-text">Notice</p>
              <p className="text-sm text-slate-300 leading-relaxed">{notices[0].text}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stats Card */}
      <div className="p-6 rounded-3xl glass border-white/10 relative overflow-hidden gradient-border">
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest opacity-60">Total Balance</p>
              <h2 className="text-4xl font-black mt-1 tracking-tight neon-text flex items-baseline gap-2">
                {profile.balance.toFixed(0)} <span className="text-xs font-bold text-white opacity-40 uppercase tracking-widest">Coins</span>
              </h2>
              <p className="text-[10px] text-primary/80 font-bold uppercase tracking-wider mt-1">≈ ৳{(profile.balance * 0.015).toFixed(2)} Taka</p>
            </div>
            <div className="px-3 py-1 rounded-full glass-dark border-white/5 text-[10px] font-bold text-slate-400">
              ID: {profile.uid.slice(0, 8)}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between h-20">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Referral Income</p>
              <p className="text-xl font-bold tracking-tight">{profile.referralIncome.toFixed(0)} <span className="text-[10px] opacity-40">Coins</span></p>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between h-20">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Total Ads Watched</p>
              <p className="text-xl font-bold tracking-tight">{profile.totalAdsWatched}</p>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/20 blur-[60px] rounded-full -ml-16 -mb-16" />
      </div>

      {/* Grid Menu */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { icon: Trophy, label: 'Leaderboard', path: '/leaderboard', color: 'bg-yellow-500/10 text-yellow-500' },
          { icon: History, label: 'Earning History', path: '/history', color: 'bg-emerald-500/10 text-emerald-500' },
          { icon: Send, label: 'Invite Friends', path: '/invite', color: 'bg-blue-500/10 text-blue-500' },
          { icon: ShieldCheck, label: 'Official Group', path: '/tasks', color: 'bg-green-500/10 text-green-500' },
          { icon: MessageSquare, label: 'Support', path: '/profile', color: 'bg-pink-500/10 text-pink-500' },
          { icon: UserIcon, label: 'My Profile', path: '/profile', color: 'bg-indigo-500/10 text-indigo-500' }
        ].map((item, idx) => (
          <Link 
            key={idx} 
            to={item.path}
            className="flex flex-col items-center justify-center p-6 rounded-3xl glass border-white/5 gap-3 hover:border-primary/50 transition-all gradient-border"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color}`}>
              <item.icon className="w-6 h-6" />
            </div>
            <span className="text-sm font-semibold tracking-tight">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

// Pages
const AdsPage = () => {
  const { profile } = useAuth();
  const [watching, setWatching] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);

  const watchAd = async (type: string, rewardValue: number, duration: number) => {
    if (watching) return;
    
    setWatching(type);
    setTimer(duration);
    
    try {
      if (type === 'video' || type === 'rewarded_video') {
        await showMonetageAd('video');
      } else if (type === 'smart') {
        openAdstraLink();
      } else if (type === 'banner' || type === 'playable') {
        await showMonetageAd('pop');
      }

      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            completeAd(rewardValue);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      console.error(e);
      setWatching(null);
    }
  };

  const completeAd = async (rewardValue: number) => {
    if (!profile) return;
    
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        balance: increment(rewardValue),
        totalAdsWatched: increment(1)
      });
      await addDoc(collection(db, 'earnings'), {
        userId: profile.uid,
        amount: rewardValue,
        source: 'ad',
        details: `Watched advertisement`,
        createdAt: serverTimestamp()
      });
      alert(`🎉 Congratulations! You earned ${rewardValue} coins!`);
    } catch (e) {
      console.error(e);
    } finally {
      setWatching(null);
    }
  };

  const adSlots = [
    { title: 'Video Ad Slot 1', type: 'video', reward: 335, duration: 15, icon: PlayCircle, accent: 'bg-purple-500/10 text-purple-500' },
    { title: 'Premium Rewarded Ad', type: 'rewarded_video', reward: 750, duration: 30, icon: PlayCircle, accent: 'bg-emerald-500/10 text-emerald-500' },
    { title: 'Playable Ad Demo', type: 'playable', reward: 600, duration: 20, icon: Gamepad2, accent: 'bg-orange-500/10 text-orange-500' },
    { title: 'Smart Ad Slot 2', type: 'smart', reward: 335, duration: 25, icon: Smartphone, accent: 'bg-cyan-500/10 text-cyan-500' },
    { title: 'Banner Ad Reward', type: 'banner', reward: 200, duration: 10, icon: AlertCircle, accent: 'bg-amber-500/10 text-amber-500' },
    { title: 'Interstitial Ad', type: 'popup', reward: 500, duration: 30, icon: ShieldCheck, accent: 'bg-rose-500/10 text-rose-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black tracking-tight">Earn by Ads</h2>
        <div className="px-3 py-1 rounded-full glass border-white/10 text-xs font-bold text-slate-400">
          Daily Limit: {profile?.totalAdsWatched}/10
        </div>
      </div>

      <div className="grid gap-4">
        {adSlots.map((ad, idx) => (
          <div key={idx} className="p-4 rounded-3xl glass-dark border-white/5 flex items-center justify-between gap-4 hover:border-primary/50 transition-all cursor-pointer">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${ad.accent}`}>
                <ad.icon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight neon-text">{ad.title}</h3>
                <p className="text-xs text-slate-500 font-medium tracking-tight">Earn +{ad.reward} Coins • {ad.duration}s</p>
              </div>
            </div>
            
            <button
              onClick={() => watchAd(ad.type, ad.reward, ad.duration)}
              disabled={watching !== null || (profile?.totalAdsWatched || 0) >= 10}
              className={`px-6 py-2.5 rounded-full font-black text-sm transition-all ${
                watching === ad.type 
                  ? 'bg-white/10 text-white animate-pulse' 
                  : (profile?.totalAdsWatched || 0) >= 10
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-primary text-white active:scale-95'
              }`}
            >
              {watching === ad.type ? `${timer}s` : (profile?.totalAdsWatched || 0) >= 10 ? 'Limit Reached' : 'Watch Ad'}
            </button>
          </div>
        ))}
      </div>
      
      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-xs flex gap-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p>Watching ads with VPN is strictly prohibited. Your account will be blocked instantly if detected.</p>
      </div>
    </div>
  );
};

const TasksPage = () => {
  const { profile } = useAuth();
  
  const tasks: Task[] = [
    { id: '1', type: 'telegram', title: 'Join Official Telegram', reward: 1000, url: 'https://t.me/example' },
    { id: '2', type: 'youtube', title: 'Subscribe to Channel', reward: 860, url: 'https://youtube.com' },
    { id: '3', type: 'web', title: 'Visit Website (15s)', reward: 660, url: 'https://example.com', duration: 15 },
    { id: '4', type: 'web', title: 'Visit Partner Site (30s)', reward: 1600, url: 'https://example.com', duration: 30 },
  ];

  const doTask = async (task: Task) => {
    window.open(task.url, '_blank');
    // In a real app, you'd verify this better
    if (confirm(`Did you complete: ${task.title}?`)) {
      if (profile) {
        await updateDoc(doc(db, 'users', profile.uid), {
          balance: increment(task.reward)
        });
        await addDoc(collection(db, 'earnings'), {
          userId: profile.uid,
          amount: task.reward,
          source: 'task',
          details: `Completed task: ${task.title}`,
          createdAt: serverTimestamp()
        });
        alert('Reward added!');
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black tracking-tight">Bonus Tasks</h2>
      <div className="grid gap-4">
        {tasks.map((task) => (
          <div key={task.id} className="p-4 rounded-3xl glass-dark border-white/5 flex items-center justify-between gap-4 hover:border-primary/50 transition-all cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 border border-white/5">
                {task.type === 'telegram' && <Send className="w-6 h-6 text-sky-400" />}
                {task.type === 'youtube' && <Youtube className="w-6 h-6 text-rose-500" />}
                {task.type === 'web' && <ExternalLink className="w-6 h-6 text-indigo-400" />}
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight neon-text">{task.title}</h3>
                <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">+{task.reward} Coins Reward</p>
              </div>
            </div>
            <button 
              onClick={() => doTask(task)}
              className="w-12 h-12 rounded-full border-2 border-primary/30 flex items-center justify-center hover:bg-primary/10 transition-colors"
            >
              <ExternalLink className="w-5 h-5 text-primary" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const WalletPage = () => {
  const { profile } = useAuth();
  const [method, setMethod] = useState<'bkash' | 'nagad' | 'mobile_recharge'>('bkash');
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState('');
  const [history, setHistory] = useState<WithdrawalRecord[]>([]);

  useEffect(() => {
    if (!profile) return;
    const q = query(
      collection(db, 'withdrawals'), 
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc'), 
      limit(10)
    );
    return onSnapshot(q, (snap) => {
      setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() } as WithdrawalRecord)));
    }, (error) => {
      console.error("Withdrawal list error:", error);
    });
  }, [profile]);

  const requestPayout = async () => {
    if (!profile || !amount || !account) return;
    const coins = parseInt(amount);
    if (isNaN(coins) || coins < 1000) {
      alert('Minimum withdrawal is 1000 coins (৳15)');
      return;
    }
    if (coins > profile.balance) {
      alert('Insufficient balance');
      return;
    }

    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId: profile.uid,
        amount: coins,
        method,
        accountNumber: account,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', profile.uid), {
        balance: increment(-coins)
      });
      alert('Withdrawal request submitted successfully!');
      setAmount('');
      setAccount('');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="space-y-6">
        <h2 className="text-2xl font-black tracking-tight">Withdraw Funds</h2>
        
        {/* balance preview */}
        <div className="p-6 rounded-3xl bg-gradient-primary text-white shadow-xl shadow-primary/30 gradient-border">
          <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Available for Withdrawal</p>
          <h2 className="text-4xl font-black mt-2 tracking-tight neon-text">৳{(profile?.balance || 0) * 0.015}</h2>
          <p className="text-white/50 text-xs mt-1 font-medium">From {profile?.balance || 0} Coins</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'bkash', label: 'bKash' },
              { id: 'nagad', label: 'Nagad' },
              { id: 'mobile_recharge', label: 'Recharge' }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id as any)}
                className={`py-3 rounded-2xl border transition-all text-xs font-bold uppercase tracking-widest ${
                  method === m.id 
                    ? 'bg-gradient-primary border-transparent text-white shadow-lg' 
                    : 'glass border-white/5 text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="relative">
              <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Account Number"
                value={account}
                onChange={e => setAccount(e.target.value)}
                className="w-full pl-12 pr-6 py-4 rounded-2xl glass border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50"
              />
            </div>
            <div className="relative">
              <Trophy className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="number"
                placeholder="Coins to Withdraw (Min 1000)"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full pl-12 pr-6 py-4 rounded-2xl glass border-white/10 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>

          <button
            onClick={requestPayout}
            className="w-full py-4 rounded-2xl bg-gradient-primary font-black text-white shadow-xl shadow-primary/20 tracking-widest uppercase text-sm mt-2"
          >
            Submit Payout
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Payout History</h3>
          <History className="w-5 h-5 text-slate-500" />
        </div>
        
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="p-8 text-center glass rounded-3xl border-dashed border-white/10">
              <p className="text-slate-500 text-sm">No payout history yet</p>
            </div>
          ) : (
            history.map(req => (
              <div key={req.id} className="p-4 rounded-2xl glass-dark border-white/5 flex items-center justify-between gradient-border">
                <div>
                  <p className="font-bold uppercase text-[10px] tracking-widest text-slate-500 mb-1">{req.method}</p>
                  <p className="font-bold neon-text text-lg">৳{(req.amount * 0.015).toFixed(2)}</p>
                  <p className="text-[10px] text-slate-600 font-medium">{req.accountNumber}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                  req.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                  req.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                  'bg-rose-500/10 text-rose-500'
                }`}>
                  {req.status}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { profile, logout } = useAuth();
  const [refCode, setRefCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const redeemCode = async () => {
    if (!profile || !refCode) return;
    const cleanCode = refCode.trim().toUpperCase();
    if (cleanCode === profile.referralCode) {
      alert("You cannot redeem your own code!");
      return;
    }
    setRedeeming(true);
    try {
      const q = query(collection(db, 'users'), where('referralCode', '==', cleanCode), limit(1));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        alert("Invalid referral code!");
        setRedeeming(false);
        return;
      }

      const referrerDoc = querySnapshot.docs[0];
      const referrerData = referrerDoc.data();
      
      if (profile.referredBy) {
        alert("You have already redeemed a referral code!");
        setRedeeming(false);
        return;
      }

      // Bonus amount in coins
      const bonusForReferrer = 2666; // ৳40
      const bonusForUser = 2000; // ৳30

      // Update current user
      await updateDoc(doc(db, 'users', profile.uid), {
        referredBy: cleanCode,
        balance: increment(bonusForUser)
      });
      await addDoc(collection(db, 'earnings'), {
        userId: profile.uid,
        amount: bonusForUser,
        source: 'referral',
        details: `Redeemed referral code: ${cleanCode}`,
        createdAt: serverTimestamp()
      });

      // Update referrer
      await updateDoc(doc(db, 'users', referrerDoc.id), {
        referralCount: increment(1),
        referralIncome: increment(bonusForReferrer),
        balance: increment(bonusForReferrer)
      });
      await addDoc(collection(db, 'earnings'), {
        userId: referrerDoc.id,
        amount: bonusForReferrer,
        source: 'referral',
        details: `Referral bonus from: ${profile.displayName}`,
        createdAt: serverTimestamp()
      });

      alert("🎉 Referral bonus claimed successfully!");
      setRefCode('');
    } catch (e) {
      console.error(e);
      alert("Something went wrong. Please try again.");
    } finally {
      setRedeeming(false);
    }
  };

  if (!profile) return (
    <div className="flex items-center justify-center p-12">
      <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col items-center text-center space-y-4 pt-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl overflow-hidden ring-4 ring-primary/20 ring-offset-4 ring-offset-slate-950">
            <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center text-white border-4 border-slate-950">
            <Trophy className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-black">{profile.displayName}</h2>
          <p className="text-slate-500 text-sm">{profile.email}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="px-3 py-1 rounded-full glass border-white/10 text-xs font-bold text-slate-400">UID: {profile.uid.slice(0, 10)}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${profile.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
              {profile.status}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="p-6 rounded-3xl glass-dark border-white/5 space-y-4 gradient-border">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg neon-text">Refer & Earn</h3>
            <Send className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm text-slate-400">Share your referral link with friends and get 40 Taka for every user who joins!</p>
          
          <div className="flex gap-2">
            <div className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm flex items-center text-primary">
              {profile.referralCode}
            </div>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(profile.referralCode);
                alert('Code copied!');
              }}
              className="px-6 py-3 rounded-2xl bg-gradient-primary text-sm font-black"
            >
              Copy
            </button>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <div className="text-center">
              <p className="text-2xl font-black">{profile.referralCount}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Total Referred</p>
            </div>
            <div className="h-8 w-[1px] bg-white/10" />
            <div className="text-center">
              <p className="text-2xl font-black">৳{profile.referralIncome}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Total Earned</p>
            </div>
          </div>
        </div>

        {!profile.referredBy && (
          <div className="p-6 rounded-3xl glass-dark border-emerald-500/20 space-y-4 gradient-border">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg neon-text">Redeem Code</h3>
              <Trophy className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm text-slate-400">Enter a referral code to get an instant ৳30 bonus!</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="ENTER CODE"
                className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 font-mono text-sm uppercase placeholder:text-slate-600 focus:outline-none focus:border-primary/50"
              />
              <button
                onClick={redeemCode}
                disabled={redeeming || !refCode}
                className="px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 text-sm font-black disabled:opacity-50"
              >
                {redeeming ? '...' : 'Claim'}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Link to="/history" className="p-4 rounded-3xl glass-dark flex flex-col items-center gap-2 border border-white/5 hover:border-emerald-500/30 transition-all transition-transform active:scale-95 group">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <History className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">History</span>
          </Link>
          <Link to="/wallet" className="p-4 rounded-3xl glass-dark flex flex-col items-center gap-2 border border-white/5 hover:border-primary/30 transition-all transition-transform active:scale-95 group">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">My Wallet</span>
          </Link>
        </div>

        <div className="grid gap-3">
          {[
            { label: 'Official Telegram', icon: Send, color: 'text-sky-400' },
            { label: 'YouTube Tutorials', icon: Youtube, color: 'text-rose-500' },
            { label: 'Terms of Service', icon: Lock, color: 'text-slate-400' }
          ].map((item, idx) => (
            <button key={idx} className="w-full p-4 rounded-3xl glass border-white/5 flex items-center gap-4 text-left">
              <item.icon className={`w-5 h-5 ${item.color}`} />
              <span className="flex-1 font-bold">{item.label}</span>
              <ExternalLink className="w-4 h-4 text-slate-600" />
            </button>
          ))}
        </div>

        <button 
          onClick={logout}
          className="w-full p-4 rounded-3xl glass border-rose-500/10 flex items-center justify-center gap-4 text-rose-500 font-black tracking-widest uppercase text-sm"
        >
          <LogOut className="w-5 h-5" />
          Logout Account
        </button>
      </div>
    </div>
  );
};

const LeaderboardPage = () => {
  const [leaders, setLeaders] = useState<UserProfile[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('balance', 'desc'), limit(20));
    return onSnapshot(q, (snap) => {
      setLeaders(snap.docs.map(d => d.data() as UserProfile));
    }, (error) => {
      console.error("Leaderboard error:", error);
    });
  }, []);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <Trophy className="w-8 h-8 text-yellow-500" />
        <h2 className="text-3xl font-black tracking-tight">Top Earners</h2>
      </div>

      <div className="space-y-3">
        {leaders.map((leader, idx) => (
          <div key={leader.uid} className={`p-4 rounded-2xl glass-dark border-white/5 flex items-center gap-4 hover:border-primary/50 transition-all ${idx === 0 ? 'border-yellow-500/20' : ''} gradient-border`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${idx === 0 ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/30' : 'bg-white/5 text-slate-500'}`}>
              #{idx + 1}
            </div>
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800">
              <img src={leader.photoURL} alt={leader.displayName} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm truncate">{leader.displayName}</p>
              <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Rank {idx + 1}</p>
            </div>
            <div className="text-right">
              <p className="font-black text-primary tracking-tight neon-text">{leader.balance.toFixed(0)}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Coins</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminPanel = () => {
  const { profile } = useAuth();
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [newNotice, setNewNotice] = useState('');

  useEffect(() => {
    if (!profile?.isAdmin) return;
    const qUsers = query(collection(db, 'users'), limit(50));
    const unsubscribeUsers = onSnapshot(qUsers, (snap) => {
      setAllUsers(snap.docs.map(d => d.data() as UserProfile));
    });

    const qNotices = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribeNotices = onSnapshot(qNotices, (snap) => {
      setNotices(snap.docs.map(d => ({ id: d.id, ...d.data() } as AdminNotice)));
    });

    return () => {
      unsubscribeUsers();
      unsubscribeNotices();
    };
  }, [profile]);

  const addNotice = async () => {
    if (!newNotice) return;
    await addDoc(collection(db, 'notices'), {
      text: newNotice,
      createdAt: serverTimestamp()
    });
    setNewNotice('');
  };

  const toggleBlock = async (userId: string, currentStatus: string) => {
    await updateDoc(doc(db, 'users', userId), {
      status: currentStatus === 'active' ? 'blocked' : 'active'
    });
  };

  if (!profile?.isAdmin) return <div className="p-10 text-center">Unauthorized</div>;

  return (
    <div className="space-y-10 pb-20">
      <div className="space-y-4">
        <h2 className="text-2xl font-black">Admin Controls</h2>
        
        <div className="p-6 rounded-3xl glass-dark border-indigo-500/20 space-y-4 gradient-border">
          <h3 className="font-bold neon-text">Post New Notice</h3>
          <textarea
            value={newNotice}
            onChange={e => setNewNotice(e.target.value)}
            className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none"
            rows={3}
            placeholder="Type notice message..."
          />
          <button onClick={addNotice} className="w-full py-3 rounded-2xl bg-indigo-500 font-bold text-sm">Post Notice</button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg">User Management</h3>
        <div className="space-y-3">
          {allUsers.map(u => (
            <div key={u.uid} className="p-4 rounded-2xl glass border-white/5 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm">{u.displayName}</p>
                <p className="text-xs text-slate-500">{u.balance} Coins</p>
              </div>
              <button 
                onClick={() => toggleBlock(u.uid, u.status)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${
                  u.status === 'active' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                }`}
              >
                {u.status === 'active' ? 'Block' : 'Unblock'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, login } = useAuth();
  
  // Only show the spinner during initial auth check
  if (loading && !user) return (
    <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#05070a]">
       <div className="w-16 h-16 rounded-3xl bg-gradient-primary flex items-center justify-center animate-pulse rotate-12">
          <PlayCircle className="w-8 h-8 text-white -rotate-12" />
        </div>
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      <p className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-600">Initializing Secure Session</p>
    </div>
  );

  if (!user) return (
    <div className="h-screen w-full flex flex-col items-center justify-center p-8 space-y-10 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full -mr-32 -mt-32" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 blur-[100px] rounded-full -ml-32 -mb-32" />

      <div className="relative z-10 flex flex-col items-center text-center space-y-8">
        <div className="relative">
          <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-primary flex items-center justify-center shadow-2xl shadow-primary/40 rotate-12 transition-transform hover:rotate-0 duration-500">
            <PlayCircle className="w-16 h-16 text-white -rotate-12" />
          </div>
          <div className="absolute -top-4 -right-4 w-12 h-12 rounded-2xl glass flex items-center justify-center -rotate-12 shadow-xl">
            <Trophy className="w-6 h-6 text-yellow-500" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h1 className="text-5xl font-black tracking-tighter neon-text">Ads Dekho</h1>
          <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">
            The most trusted platform to earn <span className="text-primary font-bold">Real Cash</span> by watching ads and completing simple tasks.
          </p>
        </div>

        <div className="w-full max-w-sm space-y-4 pt-4">
          <button 
            onClick={login}
            className="w-full p-4 rounded-3xl bg-white text-black font-black flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-white/10"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Continue with Google
          </button>
          
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px w-8 bg-white/10"></div>
            <p className="text-[10px] text-primary font-black uppercase tracking-widest"> Joining Bonus: ৳30 </p>
            <div className="h-px w-8 bg-white/10"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return <>{children}</>;
};

const InvitePage = () => {
  const { profile } = useAuth();
  
  if (!profile) return (
    <div className="flex items-center justify-center p-12">
      <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  const shareText = `Hey! Join Ads Dekho, watch ads and earn easy money. Use my referral code: ${profile.referralCode} to get 30 Taka bonus! Download now: ${window.location.origin}`;

  const shareHandler = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Ads Dekho',
          text: shareText,
          url: window.location.origin,
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error("Share failed:", err);
          // Fallback to copy if share fails for other reasons
          navigator.clipboard.writeText(shareText);
          alert('Invite link copied to clipboard!');
        }
      }
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Invite link copied to clipboard!');
    }
  };

  const shareOnWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const shareOnTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Referral code copied!');
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black tracking-tight neon-text uppercase">Invite & Earn</h2>
        <p className="text-slate-500 text-sm font-medium">Get rewarded for every friend you bring</p>
      </div>

      <div className="p-8 rounded-[2.5rem] glass border-white/10 flex flex-col items-center space-y-6 gradient-border relative overflow-hidden group">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        
        <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500">
          <Send className="w-12 h-12" />
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Your Referral Code</h3>
          <div className="flex gap-2">
            <div className="flex-1 p-3 bg-white/5 rounded-2xl border border-white/10 font-mono text-xl font-black text-primary tracking-widest neon-text flex items-center justify-center">
              {profile.referralCode}
            </div>
            <button 
              onClick={() => copyToClipboard(profile.referralCode)}
              className="px-6 rounded-2xl bg-gradient-primary text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              Copy
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full">
          <div className="p-4 rounded-2xl glass-dark border-white/5 text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">You Get</p>
            <p className="text-xl font-black text-emerald-400">৳40.00</p>
          </div>
          <div className="p-4 rounded-2xl glass-dark border-white/5 text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">They Get</p>
            <p className="text-xl font-black text-blue-400">৳30.00</p>
          </div>
        </div>

        <div className="w-full space-y-3">
          <button 
            onClick={shareHandler}
            className="w-full py-4 rounded-2xl bg-gradient-primary text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Share Invite Link
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={shareOnWhatsApp}
              className="py-3 rounded-2xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#25D366]/20 transition-all"
            >
              WhatsApp
            </button>
            <button 
              onClick={shareOnTelegram}
              className="py-3 rounded-2xl bg-[#0088cc]/10 border border-[#0088cc]/20 text-[#0088cc] font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#0088cc]/20 transition-all"
            >
              Telegram
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg px-2">How it works</h3>
        <div className="space-y-3">
          {[
            { step: '01', text: 'Share your referral code with friends' },
            { step: '02', text: 'Friend signs up using your link' },
            { step: '03', text: 'Friend watches at least 5 ads' },
            { step: '04', text: 'Both of you get instant bonuses!' },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl glass-dark border-white/5">
              <span className="text-2xl font-black text-primary/20">{item.step}</span>
              <p className="text-sm font-medium text-slate-300">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const HistoryPage = () => {
  const { profile } = useAuth();
  const [earnings, setEarnings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const q = query(
      collection(db, 'earnings'),
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    return onSnapshot(q, (snap) => {
      setEarnings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, [profile]);

  if (!profile) return null;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Link to="/profile" className="p-2 rounded-xl glass-dark">
          <X className="w-5 h-5" />
        </Link>
        <h2 className="text-2xl font-black tracking-tight">Earning History</h2>
      </div>

      {loading ? (
        <div className="flex justify-center p-10">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : earnings.length === 0 ? (
        <div className="p-10 text-center glass rounded-3xl border-white/5 space-y-4">
          <History className="w-12 h-12 text-slate-600 mx-auto opacity-20" />
          <p className="text-slate-500 font-medium">No earnings recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {earnings.map((e) => (
            <div key={e.id} className="p-4 rounded-2xl glass-dark border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  e.source === 'ad' ? 'bg-purple-500/10 text-purple-500' :
                  e.source === 'task' ? 'bg-blue-500/10 text-blue-500' :
                  e.source === 'referral' ? 'bg-emerald-500/10 text-emerald-500' :
                  'bg-pink-500/10 text-pink-500'
                }`}>
                  {e.source === 'ad' ? <PlayCircle className="w-5 h-5" /> :
                   e.source === 'task' ? <ClipboardList className="w-5 h-5" /> :
                   e.source === 'referral' ? <Send className="w-5 h-5" /> :
                   <Trophy className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-bold text-sm leading-none mb-1">{e.details}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-wider">
                    {e.createdAt?.toDate ? e.createdAt.toDate().toLocaleDateString() : 'Just now'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-emerald-400 font-black">+{e.amount}</p>
                <p className="text-[8px] text-slate-600 uppercase font-bold tracking-widest">{e.source}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen relative pb-24 pt-20">
          <Navbar />
          <div className="max-w-xl mx-auto px-6">
            <AuthGate>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/ads" element={<AdsPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/wallet" element={<WalletPage />} />
                <Route path="/invite" element={<InvitePage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/admin" element={<AdminPanel />} />
              </Routes>
            </AuthGate>
          </div>
          <AuthGate>
            <BottomNav />
          </AuthGate>
        </div>
      </Router>
    </AuthProvider>
  );
}
