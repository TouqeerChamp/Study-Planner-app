import React, { useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, BookOpen, Clock, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const AddSubjectModal = ({ isOpen, onClose, onAddSubject }) => {
  const [formData, setFormData] = useState({
    name: '',
    totalHours: '',
    completedHours: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Subject name is required';
    }
    
    if (!formData.totalHours || formData.totalHours <= 0) {
      newErrors.totalHours = 'Total hours must be greater than 0';
    }
    
    if (formData.completedHours < 0 || formData.completedHours > formData.totalHours) {
      newErrors.completedHours = 'Completed hours must be between 0 and total hours';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onAddSubject({
        name: formData.name,
        totalHours: parseFloat(formData.totalHours),
        completedHours: parseFloat(formData.completedHours) || 0,
        createdAt: new Date().toISOString()
      });
      
      setFormData({ name: '', totalHours: '', completedHours: '' });
      onClose();
    }
  };

  const handleChange = (e) => {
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

  return (
    <Transition appear show={isOpen} as={React.Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={React.Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={React.Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 p-6 text-left align-middle shadow-2xl transition-all">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"></div>
                
                <Dialog.Title
                  as="h3"
                  className="text-2xl font-bold leading-6 text-white flex justify-between items-center"
                >
                  Add New Subject
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </Dialog.Title>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2 flex items-center">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Subject Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl bg-white/10 border ${
                        errors.name ? 'border-red-500' : 'border-white/20'
                      } text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200`}
                      placeholder="Enter subject name"
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2 flex items-center">
                      <Target className="h-4 w-4 mr-2" />
                      Total Hours
                    </label>
                    <input
                      type="number"
                      name="totalHours"
                      value={formData.totalHours}
                      onChange={handleChange}
                      min="0.1"
                      step="0.1"
                      className={`w-full px-4 py-3 rounded-xl bg-white/10 border ${
                        errors.totalHours ? 'border-red-500' : 'border-white/20'
                      } text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200`}
                      placeholder="Total study hours"
                    />
                    {errors.totalHours && <p className="mt-1 text-sm text-red-400">{errors.totalHours}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2 flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      Completed Hours
                    </label>
                    <input
                      type="number"
                      name="completedHours"
                      value={formData.completedHours}
                      onChange={handleChange}
                      min="0"
                      step="0.1"
                      max={formData.totalHours}
                      className={`w-full px-4 py-3 rounded-xl bg-white/10 border ${
                        errors.completedHours ? 'border-red-500' : 'border-white/20'
                      } text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200`}
                      placeholder="Hours completed (optional)"
                    />
                    {errors.completedHours && <p className="mt-1 text-sm text-red-400">{errors.completedHours}</p>}
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-6 py-3 rounded-xl bg-gray-600 hover:bg-gray-700 text-white font-medium transition-colors duration-200"
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-medium shadow-lg transition-all duration-200"
                    >
                      Add Subject
                    </motion.button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default AddSubjectModal;