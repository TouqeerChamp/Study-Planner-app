import { collection, addDoc, getDocs, query, where, doc, deleteDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

export const addSubject = async (userId, subjectData) => {
  try {
    const docRef = await addDoc(collection(db, 'subjects'), {
      ...subjectData,
      userId,
      createdAt: new Date()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding subject:', error);
    throw error;
  }
};

export const getSubjects = (userId, callback) => {
  const q = query(collection(db, 'subjects'), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const subjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(subjects);
  });
};

export const deleteSubject = async (subjectId) => {
  try {
    await deleteDoc(doc(db, 'subjects', subjectId));
  } catch (error) {
    console.error('Error deleting subject:', error);
    throw error;
  }
};

export const addStudyEvent = async (userId, eventData) => {
  try {
    // Sanitize dates and prepare event data as specified
    const eventToSave = {
      subjectId: eventData.subjectId,
      subjectName: eventData.subjectName,
      start: new Date(eventData.start).toISOString(), // Save as ISO String
      end: new Date(eventData.end).toISOString(),
      userId: userId,
      createdAt: new Date(),
      notes: eventData.notes || ''
    };

    const docRef = await addDoc(collection(db, 'studyEvents'), eventToSave);
    return docRef.id;
  } catch (error) {
    console.error('Firestore Error:', error);
    throw error;
  }
};

export const getStudyEvents = (userId, callback) => {
  const q = query(collection(db, 'studyEvents'), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(events);
  });
};

export const updateStreak = async (userId, streakData) => {
  try {
    // Assuming we store streak data in a 'users' collection
    const userDocRef = doc(db, 'users', userId);

    // Update the streak data
    await updateDoc(userDocRef, {
      currentStreak: streakData.currentStreak,
      longestStreak: streakData.longestStreak,
      lastStudyDate: streakData.lastStudyDate
    });
  } catch (error) {
    console.error('Error updating streak:', error);
    throw error;
  }
};