import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { complaintService } from '../services/complaintService';

const ComplaintContext = createContext(null);

export function ComplaintProvider({ children }) {
  const { user, authReady } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshComplaints = useCallback(async () => {
    if (!authReady) return;
    if (!user?.uid) {
      setComplaints([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.getComplaints({
        uid: user.uid,
        role: user.role,
      });
      setComplaints(data);
    } catch (err) {
      setError(err.message || 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [authReady, user?.uid, user?.role]);

  useEffect(() => {
    if (!authReady) return;

    if (!user?.uid) {
      setComplaints([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = complaintService.subscribeToComplaints(
      { uid: user.uid, role: user.role },
      (items) => {
        setComplaints(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        let message = 'Unable to load complaints from Firestore.';
        try {
          const parsed = JSON.parse(err.message);
          message = parsed.error || message;
        } catch {
          if (err?.message) message = err.message;
        }
        setError(message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [authReady, user?.uid, user?.role]);

  const submitComplaint = useCallback(async (payload) => {
    const created = await complaintService.createComplaint(payload);
    setComplaints((prev) => {
      if (prev.some((c) => c.id === created.id)) return prev;
      return [created, ...prev];
    });
    return created;
  }, []);

  const updateComplaint = useCallback(async (id, updates) => {
    const updated = await complaintService.updateComplaintStatus(id, updates);
    setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        loading,
        error,
        refreshComplaints,
        submitComplaint,
        updateComplaint,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
}

export function useComplaints() {
  const ctx = useContext(ComplaintContext);
  if (!ctx) {
    throw new Error('useComplaints must be used within a ComplaintProvider');
  }
  return ctx;
}
