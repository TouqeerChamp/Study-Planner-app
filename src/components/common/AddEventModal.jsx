import React, { useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import toast from 'react-hot-toast';
import { X, Loader2 } from 'lucide-react';

const AddEventModal = ({ isOpen, onClose, subjects = [], selectedDate, onEventAdded, addingEvent }) => {
  console.log('Modal received subjects:', subjects);

  const [formData, setFormData] = useState({
    subjectId: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const newErrors = {};
    if (!formData.subjectId) {
      newErrors.subjectId = 'Please select a subject';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Prepare event data
    const startTime = selectedDate.start;
    const endTime = selectedDate.end || new Date(startTime.getTime() + 60 * 60 * 1000); // Default to 1 hour later

    const eventData = {
      subjectId: formData.subjectId,
      start: startTime,
      end: endTime,
      notes: formData.notes
    };

    try {
      await onEventAdded(eventData);
      // Reset form and close modal
      setFormData({ subjectId: '', notes: '' });
      setErrors({});
      onClose();
    } catch (error) {
      console.error('Error adding event:', error);
      toast.error('Failed to schedule study event');
    }
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Schedule Study Session
                  </Dialog.Title>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                    onClick={onClose}
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2">
                  <p className="text-sm text-gray-500 mb-4">
                    Selected time: {selectedDate && formatDate(selectedDate.start)} 
                    {selectedDate && selectedDate.end && ` - ${formatDate(selectedDate.end)}`}
                  </p>

                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label htmlFor="subjectId" className="block text-sm font-medium text-gray-700 mb-1">
                        Select Subject *
                      </label>
                      <select
                        id="subjectId"
                        name="subjectId"
                        value={formData.subjectId}
                        onChange={handleInputChange}
                        className={`mt-1 block w-full rounded-md border ${
                          errors.subjectId ? 'border-red-500' : 'border-gray-300'
                        } shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm`}
                      >
                        <option value="">Choose a subject</option>
                        {subjects && subjects.length > 0 ? (
                          subjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                              {subject.name}
                            </option>
                          ))
                        ) : (
                          <option disabled>No subjects found. Add them in Subjects page first.</option>
                        )}
                      </select>
                      {errors.subjectId && (
                        <p className="mt-1 text-sm text-red-600">{errors.subjectId}</p>
                      )}
                    </div>

                    <div className="mb-4">
                      <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                        Notes (Optional)
                      </label>
                      <textarea
                        id="notes"
                        name="notes"
                        rows="3"
                        value={formData.notes}
                        onChange={handleInputChange}
                        className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        placeholder="Add any notes about this study session..."
                      />
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none"
                        onClick={onClose}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={addingEvent}
                        className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none disabled:opacity-50"
                      >
                        {addingEvent ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            Scheduling...
                          </>
                        ) : 'Schedule Session'}
                      </button>
                    </div>
                  </form>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default AddEventModal;