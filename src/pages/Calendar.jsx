import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAuth } from '../hooks/useAuth';
import { getStudyEvents, addStudyEvent, getSubjects } from '../services/firestore';
import AddEventModal from '../components/common/AddEventModal';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

const Calendar = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const calendarRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;

    // Real-time listener for subjects
    const subjectsUnsubscribe = getSubjects(currentUser.uid, (subjectsData) => {
      console.log("Calendar synced subjects:", subjectsData);
      setSubjects(subjectsData);
    });

    // Fetch study events
    const eventsUnsubscribe = getStudyEvents(currentUser.uid, (eventsData) => {
      // Format events for FullCalendar
      const formattedEvents = eventsData.map(event => ({
        id: event.id,
        title: event.subjectName || 'Study Session',
        start: event.startTime ? new Date(event.startTime.seconds * 1000) : null,
        end: event.endTime ? new Date(event.endTime.seconds * 1000) : null,
        backgroundColor: event.subjectColor || '#3B82F6', // Default blue color
        borderColor: event.subjectColor || '#3B82F6',
        extendedProps: {
          notes: event.notes || '',
          subjectId: event.subjectId
        }
      }));
      setEvents(formattedEvents);
    });

    // Cleanup
    return () => {
      subjectsUnsubscribe();
      eventsUnsubscribe();
    };
  }, [currentUser]);

  const handleDateSelect = (selectInfo) => {
    setSelectedDate(selectInfo);
    setIsModalOpen(true);
  };

  const handleEventAdded = async (eventData) => {
    if (currentUser) {
      setAddingEvent(true);
      try {
        const selectedSubject = subjects.find(subj => subj.id === eventData.subjectId);

        // Prepare event data with sanitized dates as specified
        const eventToSave = {
          subjectId: selectedSubject?.id,
          subjectName: selectedSubject?.name || 'Study Session',
          start: new Date(eventData.start).toISOString(), // Sanitize dates as specified
          end: new Date(eventData.end).toISOString(),
          notes: eventData.notes || ''
        };

        await addStudyEvent(currentUser.uid, eventToSave);

        toast.success('Event Saved!');
        setIsModalOpen(false); // Close modal on success
      } catch (error) {
        console.error('Save Error:', error);
        toast.error('Error: ' + error.message); // Show actual error message as specified
      } finally {
        setAddingEvent(false);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDate(null);
  };

  const handlePrevMonth = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.prev();
  };

  const handleNextMonth = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.next();
  };

  const handleToday = () => {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.today();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="p-4 sm:p-6 bg-[#F3E8FF] min-h-screen"
    >
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Calendar Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 border-b border-slate-200 bg-gradient-to-r from-indigo-600 to-indigo-700">
          <div className="flex items-center mb-4 sm:mb-0">
            <CalendarIcon className="h-8 w-8 text-white mr-3" />
            <h1 className="text-2xl font-bold text-white">Study Calendar</h1>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 sm:mt-0">
            <button
              onClick={handleToday}
              className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              Today
            </button>
            <div className="flex space-x-1">
              <button
                onClick={handlePrevMonth}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Body */}
        <div className="p-4 min-h-[500px]">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            initialView="dayGridMonth"
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            events={events}
            select={handleDateSelect}
            eventContent={(arg) => (
              <div className="truncate px-1">{arg.event.title}</div>
            )}
            height="auto"
          />
        </div>
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <AddEventModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          subjects={subjects}
          selectedDate={selectedDate}
          onEventAdded={handleEventAdded}
          addingEvent={addingEvent}
        />
      )}
    </motion.div>
  );
};

export default Calendar;