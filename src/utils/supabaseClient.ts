// Direct Supabase REST API client using fetch
// No external dependencies required

const SUPABASE_URL = "https://ccgppdgebuyawwvozslb.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjZ3BwZGdlYnV5YXd3dm96c2xiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwNTA4ODgsImV4cCI6MjA5NTYyNjg4OH0.0D3TeJTocwc6D2smgIYKjM_hjHdDBMIEAR2zK6aImOk";

const STORAGE_KEY = 'syrian_realestate_session';

// Helper function for API calls
const supabaseFetch = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${SUPABASE_URL}/rest/v1${endpoint}`;
  
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || error.error || 'Request failed');
  }

  return response.json();
};

// Auth functions using Supabase Auth API
export const signIn = async (email: string, password: string) => {
  try {
    const url = `${SUPABASE_URL}/auth/v1/token?grant_type=password`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Supabase auth error:', data);
      return { 
        success: false, 
        error: data.error_description || data.error?.message || data.message || 'فشل تسجيل الدخول' 
      };
    }

    // Store session
    const session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      user: data.user,
      expires_at: data.expires_at,
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    
    return { success: true, data: session };
  } catch (e) {
    console.error('Sign in error:', e);
    return { success: false, error: 'حدث خطأ في الاتصال بالخادم' };
  }
};

export const getCurrentUser = async () => {
  try {
    const sessionStr = localStorage.getItem(STORAGE_KEY);
    if (!sessionStr) return null;
    
    const session = JSON.parse(sessionStr);
    if (!session.access_token) return null;

    // Verify session with Supabase
    const url = `${SUPABASE_URL}/auth/v1/user`;
    
    const response = await fetch(url, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const user = await response.json();
    return user;
  } catch (e) {
    console.error('Get user error:', e);
    return null;
  }
};

export const signOut = async () => {
  try {
    const sessionStr = localStorage.getItem(STORAGE_KEY);
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      
      // Call Supabase sign out
      const url = `${SUPABASE_URL}/auth/v1/logout`;
      await fetch(url, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      });
    }
    
    localStorage.removeItem(STORAGE_KEY);
    return { success: true };
  } catch (e) {
    console.error('Sign out error:', e);
    localStorage.removeItem(STORAGE_KEY);
    return { success: true };
  }
};

export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  // Check initial state
  getCurrentUser().then(user => {
    callback('INITIAL', user ? { user } : null);
  });
  
  // Listen for storage changes (for multi-tab support)
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      getCurrentUser().then(user => {
        callback(e.newValue ? 'SIGNED_IN' : 'SIGNED_OUT', user ? { user } : null);
      });
    }
  };
  
  window.addEventListener('storage', handleStorageChange);
  
  return {
    data: {
      subscription: {
        unsubscribe: () => window.removeEventListener('storage', handleStorageChange)
      }
    }
  };
};

// Export supabase-like object for compatibility
export const supabase = {
  auth: {
    getUser: getCurrentUser,
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      const result = await signIn(email, password);
      if (result.success) {
        return { data: { user: result.data.user, session: result.data }, error: null };
      }
      return { data: { user: null, session: null }, error: { message: result.error } };
    },
    signOut: async () => {
      await signOut();
      return { error: null };
    },
    onAuthStateChange,
    getSession: async () => {
      const sessionStr = localStorage.getItem(STORAGE_KEY);
      if (!sessionStr) return { data: { session: null }, error: null };
      return { data: { session: JSON.parse(sessionStr) }, error: null };
    }
  }
};