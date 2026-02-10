import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSubjects, addSubject, deleteSubject } from '../services/firestore';
import { Book, Clock, Trash, Plus } from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSubject, setNewSubject] = useState({ name: '', targetHours: 10 });
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    // Use onSnapshot for real-time updates
    const unsubscribe = getSubjects(currentUser.uid, (subjectsData) => {
      setSubjects(subjectsData);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [currentUser]);

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (currentUser && newSubject.name.trim()) {
      try {
        const newSubjectData = {
          ...newSubject,
          userId: currentUser.uid,
          createdAt: new Date()
        };
        await addSubject(currentUser.uid, newSubjectData);
        setNewSubject({ name: '', targetHours: 10 });
      } catch (error) {
        console.error('Error adding subject:', error);
        alert('Failed to add subject');
      }
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    try {
      await deleteSubject(subjectId);
    } catch (error) {
      console.error('Error deleting subject:', error);
      alert('Failed to delete subject');
    }
  };

  // Generate random colors for subject cards
  const getRandomColor = () => {
    const colors = [
      'border-blue-400', 'border-purple-400', 'border-green-400', 
      'border-yellow-400', 'border-pink-400', 'border-indigo-400',
      'border-red-400', 'border-teal-400', 'border-cyan-400'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen bg-slate-50">
      <div className="text-xl">Loading...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-[#F3E8FF] p-4 sm:p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-8">
          <Book className="h-8 w-8 text-indigo-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">My Subjects</h1>
        </div>

        <form onSubmit={handleAddSubject} className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100 max-w-2xl">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Subject Name</label>
              <input
                type="text"
                id="name"
                value={newSubject.name}
                onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter subject name"
                required
              />
            </div>
            <div className="w-32">
              <label htmlFor="targetHours" className="block text-sm font-medium text-gray-700 mb-1">Target Hours</label>
              <div className="relative">
                <input
                  type="number"
                  id="targetHours"
                  value={newSubject.targetHours}
                  onChange={(e) => setNewSubject({...newSubject, targetHours: parseInt(e.target.value) || 0})}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  min="1"
                  required
                />
                <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full md:w-auto bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Subject
              </button>
            </div>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div 
              key={subject.id} 
              className={`bg-white rounded-xl shadow-md p-6 border-l-4 ${getRandomColor()} border border-gray-100`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{subject.name}</h3>
                  <div className="flex items-center text-sm text-gray-600 mb-3">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{subject.targetHours || 0} target hours</span>
                  </div>
                  <div className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-medium">
                    {subject.targetHours || 0}h Target
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSubject(subject.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {subjects.length === 0 && (
          <div className="text-center py-12">
            <Book className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No subjects added yet</p>
            <p className="text-gray-400 mt-2">Add your first subject to get started with your study plan</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subjects;