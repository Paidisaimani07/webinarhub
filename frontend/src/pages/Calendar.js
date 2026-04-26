import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  Video, 
  Plus,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Edit,
  Trash2,
  Mail,
  Eye,
  Filter,
  Search,
  X
} from 'lucide-react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const CalendarPage = () => {
  const { user } = useAuth();
  const [webinars, setWebinars] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // month, week, day
  const [loading, setLoading] = useState(true);
  const [selectedWebinar, setSelectedWebinar] = useState(null);
  const [showWebinarModal, setShowWebinarModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchWebinars();
  }, []);

  const fetchWebinars = async () => {
    try {
      setLoading(true);
      const [upcoming, past, all] = await Promise.all([
        authService.getUpcomingWebinars(),
        authService.getPastWebinars(),
        authService.getWebinars(0, 100)
      ]);
      
      setWebinars([...upcoming, ...past]);
    } catch (error) {
      console.log('Webinars loading error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWebinarsForDate = (date) => {
    return webinars.filter(webinar => {
      const webinarDate = new Date(webinar.startTime);
      return webinarDate.toDateString() === date.toDateString();
    });
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    const dayWebinars = getWebinarsForDate(date);
    if (dayWebinars.length > 0) {
      setSelectedWebinar(dayWebinars[0]);
      setShowWebinarModal(true);
    }
  };

  const handleSendReminder = async (webinarId) => {
    try {
      await authService.sendReminder(webinarId);
      toast.success('Reminder sent successfully!');
    } catch (error) {
      toast.error('Failed to send reminder');
    }
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'LIVE': return 'bg-red-100 text-red-700 border-red-200';
      case 'UPCOMING': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'COMPLETED': return 'bg-green-100 text-green-700 border-green-200';
      case 'CANCELLED': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayWebinars = getWebinarsForDate(date);
      if (dayWebinars.length > 0) {
        return (
          <div className="relative">
            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
              {dayWebinars.slice(0, 2).map((webinar, index) => (
                <div
                  key={webinar.id}
                  className={`w-2 h-2 rounded-full ${
                    webinar.status === 'LIVE' ? 'bg-red-500' :
                    webinar.status === 'UPCOMING' ? 'bg-blue-500' :
                    webinar.status === 'COMPLETED' ? 'bg-green-500' :
                    'bg-gray-500'
                  }`}
                />
              ))}
              {dayWebinars.length > 2 && (
                <div className="w-2 h-2 bg-gray-400 rounded-full text-xs flex items-center justify-center">
                  <span className="text-white">+</span>
                </div>
              )}
            </div>
          </div>
        );
      }
    }
    return null;
  };

  const WebinarCard = ({ webinar }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white rounded-xl p-4 border ${getStatusColor(webinar.status)} cursor-pointer`}
      onClick={() => {
        setSelectedWebinar(webinar);
        setShowWebinarModal(true);
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-grow">
          <h3 className="font-semibold text-gray-900 line-clamp-2">{webinar.title}</h3>
          <p className="text-sm text-gray-600 mt-1">{webinar.instructorName}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(webinar.status)}`}>
          {webinar.status}
        </span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex items-center space-x-2 text-gray-600">
          <Clock className="w-4 h-4" />
          <span>{formatTime(webinar.startTime)} - {formatTime(webinar.endTime)}</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-600">
          <Users className="w-4 h-4" />
          <span>{webinar.currentParticipants}/{webinar.maxParticipants}</span>
        </div>
        <div className="flex items-center space-x-2 text-gray-600">
          <MapPin className="w-4 h-4" />
          <span>Online - Zoom</span>
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          {webinar.isPaid && (
            <span className="text-accent-600 font-semibold">${webinar.price}</span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Handle view action
            }}
            className="text-primary-600 hover:text-primary-700"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSendReminder(webinar.id);
            }}
            className="text-secondary-600 hover:text-secondary-700"
          >
            <Mail className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Handle edit action
            }}
            className="text-accent-600 hover:text-accent-700"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Calendar
              </h1>
              <p className="text-gray-600">
                Manage and schedule your webinars
              </p>
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Webinar
              </button>
              <button className="btn-secondary">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Webinar Calendar</h2>
                <div className="flex items-center space-x-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="font-medium text-gray-700">
                    {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="react-calendar-wrapper">
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  onClickDay={handleDateClick}
                  tileContent={tileContent}
                  className="custom-calendar"
                  tileClassName={({ date }) => {
                    const dayWebinars = getWebinarsForDate(date);
                    if (dayWebinars.length > 0) {
                      return 'has-webinars';
                    }
                    return '';
                  }}
                />
              </div>

              {/* Legend */}
              <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-600">Live</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600">Upcoming</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Completed</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Selected Date Webinars */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </h3>
              
              <div className="space-y-3">
                {getWebinarsForDate(selectedDate).length > 0 ? (
                  getWebinarsForDate(selectedDate).map((webinar) => (
                    <WebinarCard key={webinar.id} webinar={webinar} />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No webinars scheduled</p>
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="btn-primary mt-4"
                    >
                      Schedule Webinar
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-6 text-white"
            >
              <h3 className="text-lg font-bold mb-4">This Month</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Webinars</span>
                  <span className="font-bold">
                    {webinars.filter(w => {
                      const webinarDate = new Date(w.startTime);
                      return webinarDate.getMonth() === selectedDate.getMonth() &&
                             webinarDate.getFullYear() === selectedDate.getFullYear();
                    }).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Live Sessions</span>
                  <span className="font-bold">
                    {webinars.filter(w => w.status === 'LIVE').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Upcoming</span>
                  <span className="font-bold">
                    {webinars.filter(w => w.status === 'UPCOMING').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Completed</span>
                  <span className="font-bold">
                    {webinars.filter(w => w.status === 'COMPLETED').length}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Upcoming Webinars */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Webinars</h3>
              <div className="space-y-3">
                {webinars
                  .filter(w => w.status === 'UPCOMING')
                  .slice(0, 3)
                  .map((webinar) => (
                    <div key={webinar.id} className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-gray-900 line-clamp-1">{webinar.title}</h4>
                      <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDateTime(webinar.startTime)}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Webinar Details Modal */}
      {showWebinarModal && selectedWebinar && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowWebinarModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{selectedWebinar.title}</h2>
              <button
                onClick={() => setShowWebinarModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-gray-600 mb-4">{selectedWebinar.description}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">{formatDateTime(selectedWebinar.startTime)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">
                      {formatTime(selectedWebinar.startTime)} - {formatTime(selectedWebinar.endTime)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">
                      {selectedWebinar.currentParticipants}/{selectedWebinar.maxParticipants} participants
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">Online - Zoom</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <div className="flex items-center space-x-4">
                  <button className="btn-primary">
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={() => handleSendReminder(selectedWebinar.id)}
                    className="btn-secondary"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Send Reminder
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-accent-600 hover:text-accent-700">
                    <Edit className="w-5 h-5" />
                  </button>
                  <button className="text-danger-600 hover:text-danger-700">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Create Webinar Modal */}
      {showCreateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowCreateModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Schedule New Webinar</h2>
            {/* Add webinar creation form here */}
            <div className="text-center py-8">
              <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Webinar creation form would go here</p>
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-primary"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <style>{`
        .react-calendar-wrapper .react-calendar {
          border: none;
          font-family: inherit;
        }
        
        .react-calendar-wrapper .react-calendar__tile {
          border-radius: 8px;
          position: relative;
        }
        
        .react-calendar-wrapper .react-calendar__tile:hover {
          background-color: #f3f4f6;
        }
        
        .react-calendar-wrapper .react-calendar__tile--active {
          background-color: #3b82f6 !important;
          color: white !important;
        }
        
        .react-calendar-wrapper .has-webinars {
          background-color: #eff6ff !important;
          border: 2px solid #3b82f6;
        }
        
        .react-calendar-wrapper .react-calendar__month-view__days__day--weekend {
          color: #ef4444;
        }
      `}</style>
    </div>
  );
};

export default CalendarPage;
