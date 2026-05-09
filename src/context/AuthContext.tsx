import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getToken, onMessage } from 'firebase/messaging';
import { auth, db, googleProvider, messaging } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        try {
          const userDoc = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userDoc);

          if (!docSnap.exists()) {
            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'User',
              photoURL: user.photoURL || '',
              balance: 30,
              referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
              referralCount: 0,
              referralIncome: 0,
              totalAdsWatched: 0,
              status: 'active',
              createdAt: new Date().toISOString(),
              isAdmin: user.email === 'earningmoony@gmail.com',
            };
            await setDoc(userDoc, {
              ...newProfile,
              createdAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'earnings', `${user.uid}_signup`), {
              userId: user.uid,
              amount: 30,
              source: 'signup',
              details: 'Welcome bonus for signing up',
              createdAt: serverTimestamp()
            });
            setProfile(newProfile);
          } else {
            setProfile(docSnap.data() as UserProfile);
          }

          // Set up real-time listener
          if (unsubscribeProfile) unsubscribeProfile();
          unsubscribeProfile = onSnapshot(userDoc, (doc) => {
            if (doc.exists()) {
              setProfile(doc.data() as UserProfile);
            }
          }, (err) => {
            console.error("Profile sync error:", err);
            // If we have a user but sync fails, try to show something to unblock
            setProfile(prev => prev || ({ uid: user.uid, displayName: user.displayName || 'User', balance: 0, status: 'active', isAdmin: false } as UserProfile));
          });

        } catch (error) {
          console.error("Profile initialization error:", error);
          // Set essential profile to unblock UI if firestore fails
          setProfile({ uid: user.uid, displayName: user.displayName || 'User', balance: 0, status: 'active', isAdmin: false } as UserProfile);
        }
      } else {
        setProfile(null);
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = undefined;
        }
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  // Separate effect for FCM to avoid blocking initial load
  useEffect(() => {
    if (!user || !messaging) return;

    const setupFCM = async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          const userDoc = doc(db, 'users', user.uid);
          const token = await getToken(messaging, { 
            vapidKey: 'BD8T8_pM9_Z7_U-J7_C_I6_F_L_A_S_H_N_O_T_I_F_I_C_A_T_I_O_N_S' 
          }).catch(e => {
             console.warn("FCM Token error:", e);
             return null;
          });
          
          if (token) {
            await updateDoc(userDoc, { fcmToken: token });
          }
        }
      } catch (err) {
        console.warn("Notification setup error:", err);
      }

      onMessage(messaging, (payload) => {
        console.log('Message received. ', payload);
        if (payload.notification) {
          alert(`📢 ${payload.notification.title}\n${payload.notification.body}`);
        }
      });
    };

    setupFCM();
  }, [user]);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const logout = async () => {
    await auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
