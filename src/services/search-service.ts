import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { SearchHistoryItem, FeedbackItem } from '../types';

export const searchService = {
  async saveSearchHistory(userId: string, searchQuery: string): Promise<void> {
    try {
      if (!userId) return;

      await addDoc(collection(db, 'search_history'), {
        userId,
        query: searchQuery,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  },

  async getSearchHistory(userId: string): Promise<SearchHistoryItem[]> {
    try {
      if (!userId) return [];

      const q = query(
        collection(db, 'search_history'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(50)
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate().toISOString() || new Date().toISOString()
      })) as any[];
    } catch (error) {
      console.error('Error fetching search history:', error);
      return [];
    }
  },

  async saveFeedback(feedback: any): Promise<void> {
    try {
      await addDoc(collection(db, 'feedback'), {
        ...feedback,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error saving feedback:', error);
      throw error;
    }
  },

  async saveAnonymousFeedback(feedback: any): Promise<void> {
    return this.saveFeedback(feedback);
  },

  async getFeedback(): Promise<FeedbackItem[]> {
    try {
      const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        created_at: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString()
      })) as any[];
    } catch (error) {
      console.error('Error fetching feedback:', error);
      throw error;
    }
  },

  async updateFeedbackStatus(id: string, status: string, isAdmin: boolean): Promise<void> {
    // Placeholder
  },

  async deleteFeedback(id: string, isAdmin: boolean): Promise<void> {
    // Placeholder
  }
};