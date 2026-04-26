import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  Video, 
  Calendar, 
  FileText, 
  TrendingUp,
  BarChart3,
  Plus,
  Search,
  Filter,
  Download,
  Mail,
  Settings,
  Eye,
  Edit,
  Trash2,
  Check,
  X,
  Clock,
  Star,
  Award,
  UserPlus
} from 'lucide-react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWebinars: 0,
    totalRegistrations: 0,
    totalResources: 0,
    totalAdmins: 0,
    pendingNotifications: 0
  });
  const [webinars, setWebinars] = useState([]);
  const [users, setUsers] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [webinarsData, usersData, registrationsData] = await Promise.all([
        authService.getWebinars(0, 10),
        authService.getAllUsers(),
        authService.getAllRegistrations()
      ]);
      
      setWebinars(webinarsData.content || []);
      setUsers(usersData);
      setRegistrations(registrationsData);
      
      setStats({
        totalUsers: usersData.length,
        totalWebinars: webinarsData.totalElements || 0,
        totalRegistrations: registrationsData.length,
        totalResources: 0, // Would need separate endpoint
        totalAdmins: usersData.filter(u => u.role === 'ADMIN').length,
        pendingNotifications: 0 // Would calculate from notifications
      });
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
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

  const handleDeleteWebinar = async (webinarId) => {
    if (window.confirm('Are you sure you want to delete this webinar?')) {
      try {
        await authService.deleteWebinar(webinarId);
        setWebinars(webinars.filter(w => w.id !== webinarId));
        toast.success('Webinar deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete webinar');
      }
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      await authService.updateUserRole(userId, newRole);
      setUsers(users.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      ));
      toast.success('User role updated successfully!');
    } catch (error) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await authService.deleteUser(userId);
        setUsers(users.filter(u => u.id !== userId));
        toast.success('User deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleCreateAdmin = async (adminData) => {
    try {
      await authService.createAdmin(adminData);
      const newAdmin = { ...adminData, id: Date.now(), role: 'ADMIN' };
      setUsers([...users, newAdmin]);
      toast.success('Admin created successfully!');
      setShowCreateAdminModal(false);
    } catch (error) {
      toast.error('Failed to create admin');
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        await authService.deleteUser(adminId);
        setUsers(users.filter(u => u.id !== adminId));
        toast.success('Admin deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete admin');
      }
    }
  };

  const handleFileUpload = async (event) => {
    const files = event.target.files;
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await authService.uploadFile(formData);
        return { ...response.data, fileName: file.name };
      });
      
      const uploadedResults = await Promise.all(uploadPromises);
      setUploadedFiles([...uploadedFiles, ...uploadedResults]);
      
      // Add notification for users
      const newNotification = {
        id: Date.now(),
        type: 'info',
        title: 'New Resource Available',
        message: `New ${files[0].type.includes('pdf') ? 'PDF' : 'Document'} uploaded: ${files[0].name}`,
        timestamp: new Date().toISOString(),
        read: false
      };
      setNotifications([newNotification, ...notifications]);
      
      toast.success('Files uploaded successfully!');
      setShowUploadModal(false);
    } catch (error) {
      toast.error('Failed to upload files');
    }
  };

  const handleScheduleWebinar = async (webinarData) => {
    try {
      const response = await authService.createWebinar(webinarData);
      
      // Parse the created webinar title (either from formData or direct object)
      let title = "New Webinar";
      if (webinarData instanceof FormData) {
          try {
              const dataStr = webinarData.get('webinarData');
              const parsed = JSON.parse(dataStr);
              title = parsed.title;
          } catch(e) {}
      } else {
          title = webinarData.title;
      }
      
      const newWebinar = response; // use the response directly since it returns the saved entity
      setWebinars([...webinars, newWebinar]);
      
      // Notify admin that users were notified
      toast.success(`Webinar "${title}" scheduled successfully! All users have been notified.`);
      
      // Add notification to admin dashboard
      const newNotification = {
        id: Date.now(),
        type: 'success',
        title: 'New Webinar Created',
        message: `Webinar "${title}" has been published. Notifications sent to all registered users.`,
        timestamp: new Date().toISOString(),
        read: false
      };
      setNotifications([newNotification, ...notifications]);
      
      setShowCreateModal(false);
    } catch (error) {
      toast.error('Failed to schedule webinar');
    }
  };

  const markNotificationAsRead = (notificationId) => {
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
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

  const StatCard = ({ icon: Icon, label, value, color, change }) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`bg-gradient-to-br from-${color}-50 to-${color}-100 rounded-2xl p-6 border border-${color}-200`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-${color}-500 rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change && (
          <div className={`flex items-center text-${change > 0 ? 'success' : 'danger'}-600 text-sm font-medium`}>
            <TrendingUp className={`w-4 h-4 mr-1 ${change < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(change)}%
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
                Admin Dashboard
              </h1>
              <p className="text-gray-600">
                Manage your webinar platform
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
              <Link to="/calendar" className="btn-secondary">
                <Calendar className="w-4 h-4 mr-2" />
                Calendar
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
            icon={Users}
            label="Total Users"
            value={stats.totalUsers}
            color="primary"
            change={12}
          />
          <StatCard
            icon={Award}
            label="Total Admins"
            value={stats.totalAdmins}
            color="secondary"
            change={2}
          />
          <StatCard
            icon={Video}
            label="Total Webinars"
            value={stats.totalWebinars}
            color="secondary"
            change={8}
          />
          <StatCard
            icon={Calendar}
            label="Total Registrations"
            value={stats.totalRegistrations}
            color="accent"
            change={15}
          />
          <StatCard
            icon={FileText}
            label="Total Resources"
            value={stats.totalResources}
            color="success"
            change={5}
          />
          <StatCard
            icon={Mail}
            label="Pending Notifications"
            value={stats.pendingNotifications}
            color="accent"
            change={3}
          />
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Content Area */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Management</h2>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  {['overview', 'webinars', 'users', 'registrations', 'resources', 'notifications', 'admins'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
                        activeTab === tab
                          ? 'bg-white text-primary-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="space-y-4">
                {activeTab === 'webinars' && (
                  <>
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search webinars..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="input-field pl-10"
                        />
                      </div>
                      <button className="btn-secondary">
                        <Filter className="w-4 h-4 mr-2" />
                        Filter
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {webinars.map((webinar) => (
                        <div key={webinar.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-grow">
                              <h3 className="font-semibold text-gray-900 mb-2">{webinar.title}</h3>
                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center">
                                  <Calendar className="w-4 h-4 mr-1" />
                                  {formatDateTime(webinar.startTime)}
                                </span>
                                <span className="flex items-center">
                                  <Users className="w-4 h-4 mr-1" />
                                  {webinar.currentParticipants}/{webinar.maxParticipants}
                                </span>
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  webinar.status === 'LIVE' ? 'bg-red-100 text-red-700' :
                                  webinar.status === 'UPCOMING' ? 'bg-blue-100 text-blue-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {webinar.status}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Link to={`/webinar/${webinar.id}`} className="text-primary-600 hover:text-primary-700">
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleSendReminder(webinar.id)}
                                className="text-secondary-600 hover:text-secondary-700"
                              >
                                <Mail className="w-4 h-4" />
                              </button>
                              <button className="text-accent-600 hover:text-accent-700">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteWebinar(webinar.id)}
                                className="text-danger-600 hover:text-danger-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'users' && (
                  <div className="space-y-3">
                    {users.map((user) => (
                      <div key={user.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center">
                              <span className="text-white font-semibold">
                                {user.firstName?.[0]}{user.lastName?.[0]}
                              </span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {user.firstName} {user.lastName}
                              </h3>
                              <p className="text-sm text-gray-600">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              user.role === 'ADMIN' ? 'bg-secondary-100 text-secondary-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {user.role}
                            </span>
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                              className="text-sm border border-gray-300 rounded px-2 py-1"
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'resources' && (
                  <>
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search resources..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="input-field pl-10"
                        />
                      </div>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="btn-primary"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Upload Resource
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex-grow">
                              <h3 className="font-semibold text-gray-900 mb-2">{file.fileName}</h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span className="flex items-center">
                                  <FileText className="w-4 h-4 mr-1" />
                                  {file.type || 'Document'}
                                </span>
                                <span className="flex items-center">
                                  <Clock className="w-4 h-4 mr-1" />
                                  {new Date(file.uploadDate).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button className="text-primary-600 hover:text-primary-700">
                                <Download className="w-4 h-4" />
                              </button>
                              <button className="text-danger-600 hover:text-danger-700">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'notifications' && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search notifications..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="input-field pl-10"
                        />
                      </div>
                      <button
                        onClick={() => setNotifications([])}
                        className="btn-secondary"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Mark All Read
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {notifications.map((notification) => (
                        <div key={notification.id} className={`border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors ${
                          notification.read ? 'bg-gray-50' : 'bg-blue-50'
                        }`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-grow">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  notification.type === 'info' ? 'bg-blue-500' :
                                  notification.type === 'success' ? 'bg-green-500' :
                                  notification.type === 'warning' ? 'bg-yellow-500' :
                                  'bg-red-500'
                                }`}></div>
                                <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                                <span className="text-xs text-gray-500">
                                  {new Date(notification.timestamp).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-gray-700">{notification.message}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {!notification.read && (
                                <button
                                  onClick={() => markNotificationAsRead(notification.id)}
                                  className="text-primary-600 hover:text-primary-700"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              <button className="text-danger-600 hover:text-danger-700">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'admins' && (
                  <>
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search admins..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="input-field pl-10"
                        />
                      </div>
                      <button
                        onClick={() => setShowCreateAdminModal(true)}
                        className="btn-primary"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create Admin
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {users.filter(u => u.role === 'ADMIN').map((admin) => (
                        <div key={admin.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-gradient-to-r from-secondary-400 to-secondary-600 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold">
                                  {admin.firstName?.[0]}{admin.lastName?.[0]}
                                </span>
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900">
                                  {admin.firstName} {admin.lastName}
                                </h3>
                                <p className="text-sm text-gray-600">{admin.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button className="text-secondary-600 hover:text-secondary-700">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteAdmin(admin.id)}
                                className="text-danger-600 hover:text-danger-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-primary-900 mb-4">Recent Activity</h3>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                          <span className="text-sm text-primary-700">New user registration</span>
                          <span className="text-xs text-primary-600">2 hours ago</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                          <span className="text-sm text-primary-700">Webinar created</span>
                          <span className="text-xs text-primary-600">5 hours ago</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                          <span className="text-sm text-primary-700">Resource uploaded</span>
                          <span className="text-xs text-primary-600">1 day ago</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-secondary-900 mb-4">Quick Actions</h3>
                      <div className="space-y-3">
                        <button className="w-full text-left p-3 bg-white rounded-lg hover:bg-secondary-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <Plus className="w-5 h-5 text-secondary-600" />
                            <span className="text-secondary-900">Create New Webinar</span>
                          </div>
                        </button>
                        <button className="w-full text-left p-3 bg-white rounded-lg hover:bg-secondary-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <Mail className="w-5 h-5 text-secondary-600" />
                            <span className="text-secondary-900">Send Reminders</span>
                          </div>
                        </button>
                        <button className="w-full text-left p-3 bg-white rounded-lg hover:bg-secondary-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <Download className="w-5 h-5 text-secondary-600" />
                            <span className="text-secondary-900">Export Reports</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Live Webinars</span>
                  <span className="font-semibold text-primary-600">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Upcoming</span>
                  <span className="font-semibold text-secondary-600">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-semibold text-success-600">45</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Revenue</span>
                  <span className="font-semibold text-accent-600">$12,450</span>
                </div>
              </div>
            </motion.div>

            {/* Upcoming Webinars */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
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
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webinar Title</label>
                <input type="text" className="input-field" placeholder="Enter webinar title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea className="input-field" rows="3" placeholder="Enter webinar description"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Thumbnail Image</label>
                <input type="file" id="thumbnailInput" accept="image/*" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instructor</label>
                <input type="text" className="input-field" placeholder="Enter instructor name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                  <input type="datetime-local" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                  <input type="datetime-local" className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Participants</label>
                  <input type="number" className="input-field" placeholder="Enter max participants" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                  <input type="number" step="0.01" className="input-field" placeholder="Enter price (0 for free)" />
                </div>
              </div>
              <div className="flex items-center">
                <input type="checkbox" className="mr-2" />
                <label className="text-sm text-gray-700">Paid Webinar</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select className="input-field">
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="LIVE">LIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const fileInput = document.getElementById('thumbnailInput');
                    const file = fileInput && fileInput.files.length > 0 ? fileInput.files[0] : null;
                    const webinarData = {
                      title: document.querySelector('input[placeholder="Enter webinar title"]').value,
                      description: document.querySelector('textarea[placeholder="Enter webinar description"]').value,
                      instructorName: document.querySelector('input[placeholder="Enter instructor name"]').value,
                      startTime: document.querySelector('input[type="datetime-local"]').value,
                      endTime: document.querySelectorAll('input[type="datetime-local"]')[1].value,
                      maxParticipants: parseInt(document.querySelector('input[placeholder="Enter max participants"]').value),
                      price: parseFloat(document.querySelector('input[step="0.01"]').value) || 0,
                      isPaid: document.querySelector('input[type="checkbox"]').checked,
                      status: document.querySelector('select').value
                    };
                    
                    const formData = new FormData();
                    if (file) {
                        formData.append('image', file);
                    }
                    formData.append('webinarData', JSON.stringify(webinarData));
                    handleScheduleWebinar(formData);
                  }}
                  className="btn-primary"
                >
                  Schedule Webinar
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Create Admin Modal */}
      {showCreateAdminModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowCreateAdminModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Admin</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input type="text" className="input-field" placeholder="Enter first name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input type="text" className="input-field" placeholder="Enter last name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" className="input-field" placeholder="Enter email" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input type="password" className="input-field" placeholder="Enter password" />
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  onClick={() => setShowCreateAdminModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleCreateAdmin({
                    firstName: document.querySelector('input[placeholder="Enter first name"]').value,
                    lastName: document.querySelector('input[placeholder="Enter last name"]').value,
                    email: document.querySelector('input[placeholder="Enter email"]').value,
                    password: document.querySelector('input[placeholder="Enter password"]').value
                  })}
                  className="btn-primary"
                >
                  Create Admin
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Upload File Modal */}
      {showUploadModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowUploadModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload Resources</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Files</label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="text-sm text-gray-600">
                <p>Accepted formats: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX</p>
                <p>Maximum file size: 10MB per file</p>
              </div>
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
