import { createContext, useContext, useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const token = await currentUser.getIdToken();
        setUserToken(token);
        // Save user info to MongoDB
        try {
          await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              firebaseUID: currentUser.uid,
              email: currentUser.email,
            }),
          });
        } catch (error) {
          console.error('Error syncing user to MongoDB:', error);
        }
      } else {
        setUser(null);
        setUserToken(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [auth]);

  const logout = async () => {
    await auth.signOut();
    setUser(null);
    setUserToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, userToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
