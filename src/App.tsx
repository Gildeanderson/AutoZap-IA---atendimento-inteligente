/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Messages } from './pages/Messages';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';

const MOCK_USER = { id: 'demo-user', email: 'demo@autozap.ai' } as any;

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [view, setView] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
      } catch (error) {
        console.error("Auth session check failed:", error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) setIsDemo(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (isDemo) {
      setIsDemo(false);
    } else {
      await supabase.auth.signOut();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session && !isDemo) {
    if (view === 'register') {
      return <Register onBackToLogin={() => setView('login')} />;
    }
    return (
      <Login 
        onDemoMode={() => setIsDemo(true)} 
        onGoToRegister={() => setView('register')}
      />
    );
  }

  const currentUser = session?.user || MOCK_USER;

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      onLogout={handleLogout}
    >
      {activeTab === 'dashboard' && <Dashboard isDemo={isDemo} />}
      {activeTab === 'settings' && <Settings user={currentUser} />}
      {activeTab === 'messages' && <Messages isDemo={isDemo} />}
    </Layout>
  );
}




