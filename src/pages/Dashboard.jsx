import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { getStudyEvents, getSubjects, addStudyEvent } from '../services/firestore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [studyData, setStudyData] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sessionSubject, setSessionSubject] = useState('');
  const [sessionDuration, setSessionDuration] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;

    // Subscribe to both study events and subjects for real-time updates
    const studyEventsUnsubscribe = getStudyEvents(currentUser.uid, (data) => {
      setStudyData(data);
    });

    const subjectsUnsubscribe = getSubjects(currentUser.uid, (subjectsData) => {
      setSubjects(subjectsData);
    });

    return () => {
      studyEventsUnsubscribe(); // Unsubscribe from study events
      subjectsUnsubscribe(); // Unsubscribe from subjects
    };
  }, [currentUser]);

  const handleAddSession = async (e) => {
    e.preventDefault();

    if (!sessionSubject || !sessionDuration) {
      alert('Please fill in all fields');
      return;
    }

    if (!currentUser) {
      alert('User not authenticated');
      return;
    }

    try {
      // Calculate start and end times based on duration
      // For simplicity, we'll use the selected date with a default time range (e.g., 9:00 AM to duration later)
      const startTime = new Date(`${sessionDate}T09:00:00`);
      const endTime = new Date(startTime.getTime() + parseInt(sessionDuration) * 60000); // Add duration in minutes

      // Find the subject object from the subjects array
      const subjectObj = subjects.find(subject => subject.id === sessionSubject);

      if (!subjectObj) {
        alert('Subject not found');
        return;
      }

      // Prepare event data in the same format as Calendar.jsx
      const eventData = {
        subjectId: subjectObj.id,
        subjectName: subjectObj.name,
        start: startTime.toISOString(),
        end: endTime.toISOString(),
        notes: ''
      };

      await addStudyEvent(currentUser.uid, eventData);

      // Reset form
      setSessionSubject('');
      setSessionDuration('');
      setSessionDate(new Date().toISOString().split('T')[0]);

      alert('Study session added successfully!');
    } catch (error) {
      console.error('Error adding study session:', error);
      alert('Error: ' + error.message);
    }
  };

  // Safe stats calculation to prevent crashes
  const totalMinutes = studyData?.reduce((acc, event) => {
    const start = new Date(event.start);
    const end = new Date(event.end);
    const diff = (end - start) / (1000 * 60); // minutes
    return acc + (isNaN(diff) ? 0 : diff);
  }, 0) || 0;

  const totalHours = (totalMinutes / 60);

  const totalSessions = studyData?.length || 0;
  const totalSubjects = subjects?.length || 0;

  // Generate mock data for the chart
  const weeklyData = [
    { day: 'Mon', hours: 2 },
    { day: 'Tue', hours: 4 },
    { day: 'Wed', hours: 3 },
    { day: 'Thu', hours: 5 },
    { day: 'Fri', hours: 6 },
    { day: 'Sat', hours: 4 },
    { day: 'Sun', hours: 3 },
  ];

  if (authLoading) {
    return <div className="flex justify-center items-center h-screen bg-slate-50">
      <div className="text-xl">Loading...</div>
    </div>;
  }

  if (!currentUser) {
    // Redirect to login if not authenticated
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F3E8FF] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Study Dashboard</h1>

        {/* Top Row - Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="text-lg font-medium text-gray-600 mb-2">Total Hours</h3>
            <p className="text-4xl font-bold text-blue-600">{Number(totalHours || 0).toFixed(1)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="text-lg font-medium text-gray-600 mb-2">Subjects</h3>
            <p className="text-4xl font-bold text-purple-600">{totalSubjects}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex items-center">
            <div className="mr-4 text-orange-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">Current Streak</h3>
              <p className="text-4xl font-bold text-orange-500">7 days</p>
            </div>
          </div>
        </div>

        {/* Middle Section - Weekly Study Progress Chart */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Weekly Study Progress</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#4f46e5"
                  fill="url(#colorGradient)"
                  strokeWidth={2}
                  activeDot={{ r: 6, fill: '#4f46e5' }}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#c7d2fe" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Row - Activity & Quick Log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Side - Recent Study Sessions */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Study Sessions</h2>

            {studyData.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No study sessions logged yet</p>
                <p className="text-gray-400 mt-2">Start logging your study sessions to see them here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <ul className="divide-y divide-gray-100">
                  {studyData.slice(0, 5).map((event, index) => (
                    <li key={index} className="py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center mr-4">
                          <span className="text-indigo-600 font-medium">
                            {event.subjectName?.charAt(0)?.toUpperCase() || 'S'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{event.subjectName || 'N/A'}</p>
                          <p className="text-sm text-gray-500 truncate">{event.start ? new Date(event.start).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Side - Quick Log Form */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Log</h2>
            <form onSubmit={handleAddSession}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <select
                    value={sessionSubject}
                    onChange={(e) => setSessionSubject(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Select a subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                  <input
                    type="number"
                    value={sessionDuration}
                    onChange={(e) => setSessionDuration(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Minutes studied"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  Log Session
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;