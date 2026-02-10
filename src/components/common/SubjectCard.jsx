import React from 'react';
import { Trash2, Edit, BookOpen } from 'lucide-react';

const SubjectCard = ({ subject, onDelete }) => {
  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      onDelete(subject.id);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-gray-50 p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 backdrop-blur-sm bg-opacity-80">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <BookOpen className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800">{subject.name}</h3>
          </div>
          <div className="flex gap-2">
            <button className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex justify-between">
            <span className="text-slate-700">Total Topics:</span>
            <span className="font-medium text-slate-800">{subject.topics?.length || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-700">Completed:</span>
            <span className="font-medium text-slate-800">
              {subject.topics?.filter(topic => topic.completed).length || 0}
            </span>
          </div>
          <div className="pt-2">
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${subject.topics?.length ?
                    ((subject.topics.filter(topic => topic.completed).length || 0) / subject.topics.length) * 100
                    : 0}%`
                }}
              ></div>
            </div>
            <div className="text-xs text-slate-600 mt-1 text-right">
              {Math.round(subject.topics?.length ?
                ((subject.topics.filter(topic => topic.completed).length || 0) / subject.topics.length) * 100
                : 0)}% completed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectCard;