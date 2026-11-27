import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebase';
import { apiRequest } from './api';

export const predictionService = {
  async requestAnalysis(complaintId, payload = {}) {
    return apiRequest(`/api/complaints/${encodeURIComponent(complaintId)}/analyze`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAiAnalysisForComplaint(complaintId, { uid, role } = {}) {
    if (!db || !uid || !complaintId) {
      return {
        status: 'Pending',
        recommendedCategory: null,
        confidenceScore: null,
        recommendedPriority: null,
        recommendedDepartment: null,
        duplicateWarning: null,
      };
    }

    let prediction = null;
    let duplicate = null;

    try {
      const predConstraints = [where('complaintId', '==', complaintId)];
      if (role !== 'admin') {
        predConstraints.push(where('userId', '==', uid));
      }
      const predSnap = await getDocs(query(collection(db, 'predictions'), ...predConstraints));
      if (!predSnap.empty) {
        prediction = predSnap.docs[0].data();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'predictions');
    }

    try {
      const dupConstraints = [where('complaintId', '==', complaintId)];
      if (role !== 'admin') {
        dupConstraints.push(where('userId', '==', uid));
      }
      const dupSnap = await getDocs(query(collection(db, 'duplicate_checks'), ...dupConstraints));
      if (!dupSnap.empty) {
        duplicate = dupSnap.docs[0].data();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'duplicate_checks');
    }

    if (!prediction && !duplicate) {
      return {
        status: 'Pending',
        recommendedCategory: null,
        confidenceScore: null,
        recommendedPriority: null,
        recommendedDepartment: null,
        duplicateWarning: null,
      };
    }

    return {
      status: 'Completed',
      recommendedCategory: prediction?.predictedCategory ?? null,
      confidenceScore: typeof prediction?.confidence === 'number' ? prediction.confidence : null,
      recommendedPriority: prediction?.severity ?? null,
      recommendedDepartment: prediction?.recommendedDepartment ?? null,
      duplicateWarning: duplicate
        ? {
            isPotentialDuplicate: duplicate.reviewStatus !== 'dismissed',
            matchedComplaintId: duplicate.possibleDuplicateId,
            similarityScore: duplicate.similarityScore,
            similarityNote: `Potential duplicate flagged (${Math.round(duplicate.similarityScore * 100)}% similarity).`,
          }
        : null,
    };
  },
};
