export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  balance: number;
  referralCode: string;
  referredBy?: string;
  referralCount: number;
  referralIncome: number;
  totalAdsWatched: number;
  status: 'active' | 'blocked';
  createdAt: string;
  isAdmin: boolean;
  fcmToken?: string;
}

export interface AdReward {
  id: string;
  type: 'video' | 'banner' | 'link' | 'popup' | 'rewarded_video' | 'playable';
  reward: number;
  duration: number;
  url?: string;
}

export interface Task {
  id: string;
  type: 'youtube' | 'telegram' | 'web';
  title: string;
  reward: number;
  url: string;
  duration?: number;
}

export interface WithdrawalRecord {
  id: string;
  userId: string;
  amount: number;
  method: 'bkash' | 'nagad' | 'mobile_recharge';
  accountNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface AdminNotice {
  id: string;
  text: string;
  createdAt: string;
}

export interface EarningRecord {
  id: string;
  userId: string;
  amount: number;
  source: 'ad' | 'task' | 'referral' | 'bonus' | 'signup';
  details: string;
  createdAt: any;
}
