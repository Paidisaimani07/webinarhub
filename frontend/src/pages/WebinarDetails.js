import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  Clock, 
  Play, 
  Download,
  Share2,
  Heart,
  BookOpen,
  ChevronLeft,
  Check,
  X,
  Video,
  FileText,
  Link as LinkIcon,
  Star,
  Award,
  User,
  MapPin
} from 'lucide-react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const WebinarDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [webinar, setWebinar] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  useEffect(() => {
    fetchWebinarDetails();
    if (isAuthenticated) {
      checkRegistration();
    }
  }, [id, isAuthenticated]);

  const fetchWebinarDetails = async () => {
    try {
      setLoading(true);
      const [webinarData, resourcesData] = await Promise.all([
        authService.getWebinarById(id),
        authService.getPublicResources(id)
      ]);
      
      setWebinar(webinarData);
      setResources(resourcesData);
    } catch (error) {
      console.log('Webinar details loading error:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const checkRegistration = async () => {
    try {
      const userRegistrations = await authService.getUserRegistrations();
      const registered = userRegistrations.some(reg => reg.webinar.id === parseInt(id));
      setIsRegistered(registered);
    } catch (error) {
      console.error('Failed to check registration:', error);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/webinar/${id}` } });
      return;
    }

    try {
      await authService.registerForWebinar(id);
      setIsRegistered(true);
      setShowRegistrationModal(true);
      toast.success('Successfully registered for webinar! 🎉');
      fetchWebinarDetails(); // Refresh to update participant count
    } catch (error) {
      toast.error(error.message || 'Registration failed');
    }
  };

  const handleCancelRegistration = async () => {
    try {
      await authService.cancelRegistration(id);
      setIsRegistered(false);
      toast.info('Registration cancelled');
      fetchWebinarDetails(); // Refresh to update participant count
    } catch (error) {
      toast.error('Failed to cancel registration');
    }
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateDuration = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = Math.round((end - start) / (1000 * 60)); // Duration in minutes
    return `${duration} minutes`;
  };

  const downloadResource = async (resourceId, fileName) => {
    try {
      const downloadUrl = await authService.getDownloadUrl(resourceId);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast.error('Failed to download resource');
    }
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'VIDEO': return Video;
      case 'PDF': return FileText;
      case 'DOCUMENT': return FileText;
      case 'LINK': return LinkIcon;
      default: return FileText;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!webinar) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading webinar details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link
              to="/"
              className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Webinars
            </Link>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="flex items-center space-x-3 mb-4">
                  {webinar.status === 'LIVE' && (
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold live-indicator flex items-center">
                      <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                      LIVE NOW
                    </span>
                  )}
                  {webinar.status === 'UPCOMING' && (
                    <span className="bg-accent-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      UPCOMING
                    </span>
                  )}
                  {webinar.status === 'COMPLETED' && (
                    <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      COMPLETED
                    </span>
                  )}
                </div>
                
                <h1 className="text-4xl font-bold mb-4">{webinar.title}</h1>
                <p className="text-xl text-white/90 mb-6">{webinar.description}</p>
                
                <div className="flex flex-wrap items-center gap-6 text-white/80">
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5" />
                    <span>{webinar.instructorName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5" />
                    <span>{formatDateTime(webinar.startTime)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span>{calculateDuration(webinar.startTime, webinar.endTime)}</span>
                  </div>
                </div>
              </div>
              
              <div className="lg:col-span-1">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold mb-2">
                      {webinar.isPaid ? `$${webinar.price}` : 'Free'}
                    </div>
                    <div className="text-white/80 text-sm">
                      {webinar.currentParticipants}/{webinar.maxParticipants} participants
                    </div>
                  </div>
                  
                  {isRegistered ? (
                    <div className="space-y-3">
                      <div className="bg-success-100 text-success-700 px-4 py-3 rounded-lg text-center font-semibold">
                        <Check className="w-5 h-5 inline mr-2" />
                        You're registered!
                      </div>
                      <button
                        onClick={handleCancelRegistration}
                        className="w-full bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                      >
                        Cancel Registration
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleRegister}
                      disabled={webinar.currentParticipants >= webinar.maxParticipants}
                      className="w-full bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-accent-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {webinar.currentParticipants >= webinar.maxParticipants 
                        ? 'Webinar Full' 
                        : 'Register Now'
                      }
                    </button>
                  )}
                  
                  <div className="flex space-x-4 mt-6">
                    <button className="flex-1 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors">
                      <Share2 className="w-4 h-4 inline mr-2" />
                      Share
                    </button>
                    <button className="flex-1 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors">
                      <Heart className="w-4 h-4 inline mr-2" />
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video/Image Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="relative rounded-2xl overflow-hidden bg-gray-900">
                {webinar.videoUrl ? (
                  <div className="aspect-video">
                    <img
                      src={webinar.thumbnailUrl || `https://picsum.photos/seed/${webinar.id}/800/450.jpg`}
                      alt={webinar.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      {webinar.status === 'COMPLETED' ? (
                        <Link to={`/video/${webinar.id}`} className="bg-white/90 hover:bg-white text-primary-600 px-6 py-3 rounded-full font-semibold transition-colors">
                          <Play className="w-6 h-6 inline mr-2" />
                          Watch Recording
                        </Link>
                      ) : (
                        <button className="bg-white/90 hover:bg-white text-primary-600 px-6 py-3 rounded-full font-semibold transition-colors">
                          <Play className="w-6 h-6 inline mr-2" />
                          Preview
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                    <div className="text-center">
                      <Video className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                      <p className="text-gray-600">Video preview will be available soon</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About this webinar</h2>
              <div className="prose prose-lg text-gray-600">
                <p>{webinar.description}</p>
              </div>
            </motion.div>

            {/* What you'll learn */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  'Fundamental concepts and principles',
                  'Practical applications and examples',
                  'Best practices and industry standards',
                  'Advanced techniques and strategies',
                  'Problem-solving approaches',
                  'Real-world case studies'
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-success-500 mt-1 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Resources */}
            {resources.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Resources</h2>
                <div className="space-y-3">
                  {resources.map((resource) => {
                    const Icon = getResourceIcon(resource.type);
                    return (
                      <div key={resource.id} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-primary-300 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                              <Icon className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{resource.name}</h4>
                              <p className="text-sm text-gray-500">{resource.fileSize} bytes</p>
                            </div>
                          </div>
                          <button
                            onClick={() => downloadResource(resource.id, resource.originalFileName)}
                            className="text-primary-600 hover:text-primary-700 transition-colors"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Instructor Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Your Instructor</h3>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{webinar.instructorName}</h4>
                  <p className="text-sm text-gray-600">Expert Instructor</p>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-accent-500" />
                  <span>15+ years experience</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-accent-500" />
                  <span>4.8 average rating</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-accent-500" />
                  <span>5000+ students taught</span>
                </div>
              </div>
            </motion.div>

            {/* Webinar Details */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Webinar Details</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Date & Time</div>
                    <div className="text-sm text-gray-600">{formatDateTime(webinar.startTime)}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Duration</div>
                    <div className="text-sm text-gray-600">{calculateDuration(webinar.startTime, webinar.endTime)}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Participants</div>
                    <div className="text-sm text-gray-600">{webinar.currentParticipants}/{webinar.maxParticipants}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">Location</div>
                    <div className="text-sm text-gray-600">Online - Zoom</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Registration Success Modal */}
      {showRegistrationModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowRegistrationModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-success-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h3>
              <p className="text-gray-600 mb-6">
                You've successfully registered for "{webinar.title}". Check your email for confirmation details.
              </p>
              <button
                onClick={() => setShowRegistrationModal(false)}
                className="btn-primary w-full"
              >
                Got it!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default WebinarDetails;
