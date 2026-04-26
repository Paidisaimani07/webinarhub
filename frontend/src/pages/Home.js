import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  Play, 
  Clock, 
  Search,
  Filter,
  Star,
  TrendingUp,
  Award,
  BookOpen,
  Video,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import authService from '../services/authService';
import { toast } from 'react-toastify';

const Home = () => {
  const [webinars, setWebinars] = useState([]);
  const [upcomingWebinars, setUpcomingWebinars] = useState([]);
  const [liveWebinars, setLiveWebinars] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchWebinars();
  }, []);

  const fetchWebinars = async () => {
    try {
      setLoading(true);
      const [upcoming, live, all] = await Promise.all([
        authService.getUpcomingWebinars(),
        authService.getLiveWebinars(),
        authService.getWebinars(0, 6)
      ]);
      
      setUpcomingWebinars(upcoming);
      setLiveWebinars(live);
      setWebinars(all.content || []);
    } catch (error) {
      console.log('Webinars loading error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchWebinars();
      return;
    }

    try {
      setLoading(true);
      const results = await authService.searchWebinars(searchTerm);
      setWebinars(results);
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (webinarId) => {
    try {
      await authService.registerForWebinar(webinarId);
      toast.success('Successfully registered for the webinar!');
      fetchWebinars(); // Refresh data to show updated participant count
    } catch (error) {
      toast.error(error.message || 'Registration failed. Please login first.');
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

  const WebinarCard = ({ webinar, isLive = false }) => (
    <motion.div
      whileHover={{ y: -5 }}
      className="card-gradient group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-xl mb-4">
        <img
          src={webinar.thumbnailUrl || `https://picsum.photos/seed/${webinar.id}/400/200.jpg`}
          alt={webinar.title}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {isLive && (
          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold live-indicator flex items-center">
            <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
            LIVE
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 flex items-end p-4">
          <div className="text-white w-full">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-sm">
                <Users className="w-4 h-4" />
                <span>{webinar.currentParticipants}/{webinar.maxParticipants}</span>
              </div>
              <div className="flex space-x-2">
                <Link to={`/webinar/${webinar.id}`} className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all">
                  Details
                </Link>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRegister(webinar.id);
                  }}
                  className="bg-accent-500 hover:bg-accent-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-lg transform active:scale-95 transition-all"
                >
                  Register Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
          {webinar.title}
        </h3>
        
        <p className="text-gray-600 text-sm line-clamp-2">
          {webinar.description}
        </p>
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>{formatDateTime(webinar.startTime)}</span>
          </div>
          {webinar.isPaid && (
            <span className="text-accent-600 font-semibold">${webinar.price}</span>
          )}
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700">{webinar.instructorName}</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-shadow-lg">
              Learn from the
              <span className="block text-accent-300">Best Instructors</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-accent-100 max-w-3xl mx-auto">
              Join thousands of learners in interactive webinars and workshops. 
              Transform your skills with expert-led sessions.
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
              <div className="flex bg-white/20 backdrop-blur-md rounded-full p-2">
                <input
                  type="text"
                  placeholder="Search for webinars, topics, or instructors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 bg-transparent text-white placeholder-accent-200 px-4 py-2 outline-none"
                />
                <button
                  type="submit"
                  className="bg-white text-primary-600 px-6 py-2 rounded-full font-semibold hover:bg-accent-50 transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </form>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="btn-accent text-lg px-8">
                Get Started Free
              </Link>
              <Link to="/webinars" className="bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-full font-semibold hover:bg-white/30 transition-colors">
                Browse Webinars
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center"
          >
            {[
              { icon: Users, label: 'Active Learners', value: '50,000+', color: 'primary' },
              { icon: Video, label: 'Webinars Hosted', value: '1,000+', color: 'secondary' },
              { icon: Award, label: 'Expert Instructors', value: '100+', color: 'accent' },
              { icon: Star, label: 'Satisfaction Rate', value: '98%', color: 'success' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group"
              >
                <div className={`w-16 h-16 bg-${stat.color}-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
                </div>
                <div className={`text-3xl font-bold text-${stat.color}-600 mb-2`}>{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Live Webinars */}
      {liveWebinars.length > 0 && (
        <section className="py-16 bg-gradient-to-br from-red-50 to-orange-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                🔴 Live Now
              </h2>
              <p className="text-lg text-gray-600">
                Join these live sessions happening right now!
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {liveWebinars.map((webinar) => (
                <WebinarCard key={webinar.id} webinar={webinar} isLive={true} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Webinars */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Upcoming Webinars
            </h2>
            <p className="text-lg text-gray-600">
              Don't miss out on these exciting upcoming sessions
            </p>
          </motion.div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {webinars.map((webinar) => (
                <WebinarCard key={webinar.id} webinar={webinar} />
              ))}
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link to="/webinars" className="btn-primary text-lg px-8">
              View All Webinars
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose WebinarHub?
            </h2>
            <p className="text-lg text-gray-600">
              Experience the best in online learning with our platform
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Video,
                title: 'Live Interactive Sessions',
                description: 'Engage with instructors in real-time, ask questions, and collaborate with peers.',
                color: 'primary'
              },
              {
                icon: Users,
                title: 'Expert Instructors',
                description: 'Learn from industry experts and thought leaders with years of experience.',
                color: 'secondary'
              },
              {
                icon: Calendar,
                title: 'Flexible Scheduling',
                description: 'Choose from various time slots and learn at your own pace with recordings.',
                color: 'accent'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center group"
              >
                <div className={`w-20 h-20 bg-${feature.color}-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-10 h-10 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
