import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../config/firebase';
import { predictionService } from './predictionService';

function toIsoString(ts) {
  if (!ts) return null;
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  if (ts instanceof Date) {
    return ts.toISOString();
  }
  if (typeof ts === 'string') {
    return ts;
  }
  return null;
}

export function buildTimelineFromHistory(complaint, historyEntries = [], aiAnalysis = null) {
  const statusOrder = {
    Submitted: 0,
    'Under Review': 1,
    Assigned: 2,
    'In Progress': 3,
    Resolved: 4,
    Rejected: 4,
  };

  const targetIdx = statusOrder[complaint.status] ?? 0;
  const findByStatus = (statuses) =>
    historyEntries.find((h) => statuses.includes(h.newStatus)) || null;

  const submittedEntry = findByStatus(['Submitted']);
  const reviewEntry = findByStatus(['Under Review']);
  const assignedEntry = findByStatus(['Assigned']);
  const progressEntry = findByStatus(['In Progress']);
  const resolvedEntry = findByStatus(['Resolved', 'Rejected']);
  const aiDone = aiAnalysis?.status && aiAnalysis.status !== 'Pending';

  const step1 = {
    step: 'Complaint Submitted',
    state: 'completed',
    timestamp: toIsoString(submittedEntry?.timestamp) || complaint.reportedAt,
    detail:
      submittedEntry?.remarks || 'Complaint registered by citizen with geo-coordinates.',
  };

  let step2;
  if (aiDone) {
    step2 = {
      step: 'AI Analysis Completed',
      state: 'completed',
      timestamp: complaint.reportedAt,
      detail: `Classified as ${aiAnalysis.recommendedCategory || complaint.category}.`,
    };
  } else if (reviewEntry || targetIdx >= 1) {
    step2 = {
      step: 'AI Analysis & Triage Review',
      state: targetIdx > 1 ? 'completed' : 'current',
      timestamp: toIsoString(reviewEntry?.timestamp),
      detail:
        reviewEntry?.remarks ||
        'Awaiting automated ML inference; queued for municipal review.',
    };
  } else {
    step2 = {
      step: 'AI Analysis Completed',
      state: 'current',
      timestamp: null,
      detail: 'Pending AI/ML service integration.',
    };
  }

  const hasDept = complaint.department && complaint.department !== 'Unassigned';
  const step3 = {
    step: 'Forwarded to Department',
    state: targetIdx > 2 ? 'completed' : targetIdx === 2 ? 'current' : 'pending',
    timestamp: toIsoString(assignedEntry?.timestamp),
    detail:
      assignedEntry?.remarks ||
      (hasDept ? `Assigned to ${complaint.department}.` : 'Awaiting municipal department assignment.'),
  };

  const step4 = {
    step: 'Work In Progress',
    state: targetIdx > 3 ? 'completed' : targetIdx === 3 ? 'current' : 'pending',
    timestamp: toIsoString(progressEntry?.timestamp),
    detail:
      progressEntry?.remarks ||
      (targetIdx >= 3 ? 'Field engineering crew dispatched.' : 'Awaiting field team dispatch.'),
  };

  const step5 =
    complaint.status === 'Rejected'
      ? {
          step: 'Closed / Rejected',
          state: 'completed',
          timestamp: toIsoString(resolvedEntry?.timestamp) || complaint.updatedAt,
          detail: resolvedEntry?.remarks || 'Marked as closed/rejected by municipal reviewer.',
        }
      : {
          step: 'Resolved',
          state: complaint.status === 'Resolved' ? 'completed' : 'pending',
          timestamp:
            complaint.status === 'Resolved'
              ? toIsoString(resolvedEntry?.timestamp) || complaint.updatedAt
              : null,
          detail:
            resolvedEntry?.remarks ||
            (complaint.status === 'Resolved'
              ? 'Issue resolved and closed by municipal authority.'
              : 'Pending resolution and closure verification.'),
        };

  return [step1, step2, step3, step4, step5];
}

export function mapComplaintDoc(docData, historyEntries = [], aiAnalysis = null) {
  const reportedAt = toIsoString(docData.createdAt) || new Date().toISOString();
  const updatedAt = toIsoString(docData.updatedAt) || reportedAt;
  const normalized = {
    id: docData.complaintId,
    complaintId: docData.complaintId,
    userId: docData.userId,
    citizenId: docData.userId,
    citizenName: docData.citizenName,
    title: docData.title,
    category: docData.category,
    description: docData.description,
    imageUrl: docData.imageUrl,
    location: {
      address: docData.address,
      ward: docData.ward || 'Municipal Zone',
      lat: docData.latitude,
      lng: docData.longitude,
    },
    reportedAt,
    updatedAt,
    priority: docData.priority || 'Medium',
    status: docData.status || 'Submitted',
    department: docData.department || 'Unassigned',
    adminNotes: Array.isArray(docData.adminNotes) ? docData.adminNotes : [],
    aiAnalysis: aiAnalysis || {
      status: 'Pending',
      recommendedCategory: null,
      confidenceScore: null,
      recommendedPriority: null,
      recommendedDepartment: null,
      duplicateWarning: null,
    },
  };

  normalized.timeline = buildTimelineFromHistory(
    normalized,
    historyEntries,
    normalized.aiAnalysis
  );
  normalized.statusHistory = historyEntries.map((h) => ({
    ...h,
    timestamp: toIsoString(h.timestamp),
  }));

  return normalized;
}

function generateComplaintId() {
  const year = new Date().getFullYear();
  const timePart = Date.now().toString().slice(-6);
  const randPart = Math.floor(10 + Math.random() * 89);
  return `CP-${year}-${timePart}${randPart}`;
}

export const complaintService = {
  subscribeToComplaints({ uid, role }, onData, onError) {
    if (!isFirebaseConfigured || !db || !uid) {
      onData([]);
      return () => {};
    }

    const q =
      role === 'admin'
        ? query(collection(db, 'complaints'), orderBy('createdAt', 'desc'))
        : query(
            collection(db, 'complaints'),
            where('userId', '==', uid),
            orderBy('createdAt', 'desc')
          );

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => mapComplaintDoc(d.data()));
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'complaints');
        } catch (structuredError) {
          if (onError) onError(structuredError);
        }
      }
    );
  },

  async getComplaints({ uid, role } = {}) {
    if (!isFirebaseConfigured || !db || !uid) return [];
    const path = 'complaints';
    try {
      const q =
        role === 'admin'
          ? query(collection(db, 'complaints'), orderBy('createdAt', 'desc'))
          : query(
              collection(db, 'complaints'),
              where('userId', '==', uid),
              orderBy('createdAt', 'desc')
            );
      const snap = await getDocs(q);
      return snap.docs.map((d) => mapComplaintDoc(d.data()));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async getComplaintById(complaintId, { uid, role } = {}) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    if (!uid) {
      throw new Error('Authentication required to inspect complaint details.');
    }

    const docPath = `complaints/${complaintId}`;
    let snap;
    try {
      snap = await getDoc(doc(db, 'complaints', complaintId));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
    }

    if (!snap.exists()) {
      throw new Error(`Complaint ${complaintId} was not found.`);
    }

    let historyEntries = [];
    try {
      const historyConstraints = [where('complaintId', '==', complaintId)];
      if (role !== 'admin') {
        historyConstraints.push(where('userId', '==', uid));
      }
      const historySnap = await getDocs(
        query(collection(db, 'status_history'), ...historyConstraints)
      );
      historyEntries = historySnap.docs
        .map((d) => d.data())
        .sort((a, b) => {
          const tA = new Date(toIsoString(a.timestamp) || 0).getTime();
          const tB = new Date(toIsoString(b.timestamp) || 0).getTime();
          return tA - tB;
        });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'status_history');
    }

    const aiAnalysis = await predictionService.getAiAnalysisForComplaint(complaintId, {
      uid,
      role,
    });

    return mapComplaintDoc(snap.data(), historyEntries, aiAnalysis);
  },

  async createComplaint(payload) {
    if (!isFirebaseConfigured || !db || !auth?.currentUser) {
      throw new Error('Please sign in to submit a civic complaint.');
    }

    const currentUser = auth.currentUser;
    const complaintId = generateComplaintId();
    const historyId = `hist-${complaintId}-01`;
    const citizenName = String(
      payload.citizenName || currentUser.displayName || currentUser.email || 'Citizen Reporter'
    )
      .trim()
      .slice(0, 120);

    const complaintDoc = {
      complaintId,
      userId: currentUser.uid,
      citizenName,
      title: String(payload.title || '').trim(),
      description: String(payload.description || '').trim(),
      category: payload.category || 'Other',
      imageUrl: payload.imageUrl,
      latitude: Number(payload.lat),
      longitude: Number(payload.lng),
      address: String(payload.address || '').trim(),
      ward: String(payload.ward || 'Municipal Zone').trim().slice(0, 120),
      priority: 'Medium',
      status: 'Submitted',
      department: 'Unassigned',
      adminNotes: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const initialHistoryDoc = {
      historyId,
      complaintId,
      userId: currentUser.uid,
      previousStatus: 'None',
      newStatus: 'Submitted',
      updatedBy: currentUser.uid,
      updatedByName: citizenName,
      remarks: 'Complaint registered with photograph and geospatial coordinates.',
      timestamp: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'complaints', complaintId), complaintDoc);
      batch.set(doc(db, 'status_history', historyId), initialHistoryDoc);
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `complaints/${complaintId}`);
    }

    const nowIso = new Date().toISOString();
    return mapComplaintDoc(
      {
        ...complaintDoc,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      [
        {
          ...initialHistoryDoc,
          timestamp: nowIso,
        },
      ]
    );
  },

  async updateComplaintStatus(complaintId, updates) {
    if (!isFirebaseConfigured || !db || !auth?.currentUser) {
      throw new Error('Administrator authentication is required.');
    }

    const currentUser = auth.currentUser;
    const docRef = doc(db, 'complaints', complaintId);

    let existingSnap;
    try {
      existingSnap = await getDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `complaints/${complaintId}`);
    }

    if (!existingSnap.exists()) {
      throw new Error(`Complaint ${complaintId} was not found.`);
    }

    const existing = existingSnap.data();
    const nextStatus = updates.status || existing.status;
    const nextDepartment = updates.department ?? existing.department;
    const nextPriority = updates.priority || existing.priority;
    const authorName = String(
      updates.author || currentUser.displayName || currentUser.email || 'Municipal Administrator'
    ).slice(0, 120);

    const nextNotes = updates.note?.trim()
      ? [
          {
            id: `note-${Date.now()}`,
            author: authorName,
            createdAt: new Date().toISOString(),
            text: updates.note.trim().slice(0, 1000),
          },
          ...(Array.isArray(existing.adminNotes) ? existing.adminNotes : []),
        ].slice(0, 50)
      : Array.isArray(existing.adminNotes)
      ? existing.adminNotes
      : [];

    const historyId = `hist-${complaintId}-${Date.now()}`;
    const remarks =
      updates.note?.trim() ||
      `Status set to ${nextStatus}; Priority: ${nextPriority}; Department: ${nextDepartment}.`;

    try {
      const batch = writeBatch(db);
      batch.update(docRef, {
        status: nextStatus,
        priority: nextPriority,
        department: nextDepartment,
        adminNotes: nextNotes,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'status_history', historyId), {
        historyId,
        complaintId,
        userId: existing.userId,
        previousStatus: existing.status,
        newStatus: nextStatus,
        updatedBy: currentUser.uid,
        updatedByName: authorName,
        remarks: remarks.slice(0, 500),
        timestamp: serverTimestamp(),
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`);
    }

    return this.getComplaintById(complaintId, {
      uid: currentUser.uid,
      role: 'admin',
    });
  },

  async analyzeComplaint(complaintId, complaintData = {}) {
    return predictionService.requestAnalysis(complaintId, complaintData);
  },
};
