import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  Video, 
  Users, 
  Download, 
  TrendingUp,
  Award,
  BookOpen,
  Play,
  ChevronRight,
  Filter,
  Search,
  Star,
  BarChart3,
  User,
  Settings
} from 'lucide-react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [upcomingWebinars, setUpcomingWebinars] = useState([]);
  const [pastWebinars, setPastWebinars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [userRegistrations, upcoming, past] = await Promise.all([
        authService.getUserRegistrations(),
        authService.getUpcomingWebinars(),
        authService.getPastWebinars()
      ]);
      
      setRegistrations(userRegistrations);
      setUpcomingWebinars(upcoming);
      setPastWebinars(past);
    } catch (error) {
      console.log('Dashboard data loading error:', error);
    } finally {
      setLoading(false);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'REGISTERED': return 'bg-blue-100 text-blue-700';
      case 'ATTENDED': return 'bg-green-100 text-green-700';
      case 'CANCELLED': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const WebinarCard = ({ webinar, registration }) => (
    <motion.div
      whileHover={{ y: -5 }}
      className="card group cursor-pointer"
    >
      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0">
          <img
            src={webinar.thumbnailUrl || `https://picsum.photos/seed/${webinar.id}/200/128.jpg`}
            alt={webinar.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </div>
        
        <div className="flex-grow space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
              {webinar.title}
            </h3>
            {registration && (
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(registration.status)}`}>
                {registration.status}
              </span>
            )}
          </div>
          
          <p className="text-gray-600 text-sm line-clamp-2">{webinar.description}</p>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDateTime(webinar.startTime)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{Math.round((new Date(webinar.endTime) - new Date(webinar.startTime)) / (1000 * 60))} min</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{webinar.currentParticipants}/{webinar.maxParticipants}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">{webinar.instructorName}</span>
            </div>
            <div className="flex items-center space-x-2">
              {webinar.status === 'COMPLETED' ? (
                <Link to={`/video/${webinar.id}`} className="btn-primary btn-sm">
                  <Play className="w-4 h-4 mr-1" />
                  Watch
                </Link>
              ) : (
                <Link to={`/webinar/${webinar.id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                  View Details
                </Link>
              )}
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const StatCard = ({ icon: Icon, label, value, color, trend }) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`bg-gradient-to-br from-${color}-50 to-${color}-100 rounded-2xl p-6 border border-${color}-200`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-${color}-500 rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center text-${trend > 0 ? 'success' : 'danger'}-600 text-sm font-medium`}>
            <TrendingUp className={`w-4 h-4 mr-1 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className={`text-3xl font-bold text-${color}-700 mb-1`}>{value}</div>
      <div className={`text-${color}-600 text-sm`}>{label}</div>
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
                Welcome back, {user?.firstName}! 👋
              </h1>
              <p className="text-gray-600">
                Here's what's happening with your webinars today
              </p>
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <Link to="/webinars" className="btn-primary">
                Browse Webinars
              </Link>
              <Link to="/settings" className="btn-secondary">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={Calendar}
            label="Registered Webinars"
            value={registrations.length}
            color="primary"
            trend={12}
          />
          <StatCard
            icon={Play}
            label="Completed Sessions"
            value={registrations.filter(r => r.status === 'ATTENDED').length}
            color="success"
            trend={8}
          />
          <StatCard
            icon={Clock}
            label="Learning Hours"
            value="24.5"
            color="accent"
            trend={15}
          />
          <StatCard
            icon={Award}
            label="Certificates"
            value={registrations.filter(r => r.status === 'ATTENDED').length}
            color="secondary"
            trend={5}
          />
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Webinars Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="bg-white rounded-2xl shadow-lg p-6">
                {/* Tabs */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">My Webinars</h2>
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setActiveTab('upcoming')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === 'upcoming'
                          ? 'bg-white text-primary-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Upcoming
                    </button>
                    <button
                      onClick={() => setActiveTab('past')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === 'past'
                          ? 'bg-white text-primary-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Past
                    </button>
                  </div>
                </div>

                {/* Webinars List */}
                <div className="space-y-4">
                  {activeTab === 'upcoming' ? (
                    registrations
                      .filter(reg => ['REGISTERED'].includes(reg.status))
                      .map((registration) => (
                        <WebinarCard
                          key={registration.id}
                          webinar={registration.webinar}
                          registration={registration}
                        />
                      ))
                  ) : (
                    registrations
                      .filter(reg => ['ATTENDED', 'CANCELLED'].includes(reg.status))
                      .map((registration) => (
                        <WebinarCard
                          key={registration.id}
                          webinar={registration.webinar}
                          registration={registration}
                        />
                      ))
                  )}

                  {registrations.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No webinars yet</h3>
                      <p className="text-gray-600 mb-4">
                        Start learning by registering for your first webinar
                      </p>
                      <Link to="/webinars" className="btn-primary">
                        Browse Webinars
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/webinars"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Search className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Find Webinars</div>
                    <div className="text-sm text-gray-500">Explore new topics</div>
                  </div>
                </Link>
                <Link
                  to="/calendar"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-secondary-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">View Calendar</div>
                    <div className="text-sm text-gray-500">Check your schedule</div>
                  </div>
                </Link>
                <Link
                  to="/certificates"
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                    <Award className="w-5 h-5 text-accent-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Certificates</div>
                    <div className="text-sm text-gray-500">View achievements</div>
                  </div>
                </Link>
              </div>
            </motion.div>

            {/* Recommended Webinars */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recommended for You</h3>
              <div className="space-y-3">
                {upcomingWebinars.slice(0, 3).map((webinar) => (
                  <Link
                    key={webinar.id}
                    to={`/webinar/${webinar.id}`}
                    className="block p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <img
                        src={webinar.thumbnailUrl || `https://picsum.photos/seed/${webinar.id}/60/60.jpg`}
                        alt={webinar.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-grow">
                        <h4 className="font-medium text-gray-900 line-clamp-1">{webinar.title}</h4>
                        <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(webinar.startTime).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Learning Progress */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-6 text-white"
            >
              <h3 className="text-lg font-bold mb-4">Learning Progress</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Monthly Goal</span>
                    <span>75%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white rounded-full h-2 w-3/4"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Completed Courses</span>
                    <span>8/10</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white rounded-full h-2 w-4/5"></div>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/20">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Learning Hours</span>
                    <span className="font-bold">24.5h</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
