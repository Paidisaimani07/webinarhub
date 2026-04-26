import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactPlayer from 'react-player';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  SkipBack, 
  SkipForward,
  ChevronLeft,
  Download,
  Share2,
  BookOpen,
  Clock,
  Users,
  ThumbsUp,
  MessageSquare,
  Star,
  FileText,
  Calendar
} from 'lucide-react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const VideoPlayer = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [webinar, setWebinar] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchWebinarDetails();
  }, [id]);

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
      console.log('Webinar loading error:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleProgress = (progress) => {
    setPlayed(progress.played);
  };

  const handleDuration = (duration) => {
    setDuration(duration);
  };

  const handleSeekChange = (e) => {
    setPlayed(parseFloat(e.target.value));
  };

  const handleSeekMouseDown = (e) => {
    setPlaying(false);
  };

  const handleSeekMouseUp = (e) => {
    setPlaying(true);
  };

  const togglePlay = () => {
    setPlaying(!playing);
  };

  const toggleMute = () => {
    setMuted(!muted);
  };

  const handleVolumeChange = (e) => {
    setVolume(parseFloat(e.target.value));
    setMuted(false);
  };

  const handleFullscreen = () => {
    const player = document.querySelector('.video-player');
    if (player.requestFullscreen) {
      player.requestFullscreen();
    }
  };

  const skipBackward = () => {
    const player = document.querySelector('video');
    if (player) {
      player.currentTime = Math.max(0, player.currentTime - 10);
    }
  };

  const skipForward = () => {
    const player = document.querySelector('video');
    if (player) {
      player.currentTime = Math.min(duration, player.currentTime + 10);
    }
  };

  const formatTime = (seconds) => {
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    }
    return `${mm}:${ss}`;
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

  const handleRating = (newRating) => {
    setRating(newRating);
    toast.success('Thank you for rating!');
  };

  const handleComment = () => {
    if (comment.trim()) {
      const newComment = {
        id: Date.now(),
        user: user,
        text: comment,
        timestamp: new Date().toISOString(),
        likes: 0
      };
      setComments([newComment, ...comments]);
      setComment('');
      toast.success('Comment added!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!webinar || !webinar.videoUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Video not available</h2>
          <p className="text-gray-600 mb-6">This webinar recording is not yet available.</p>
          <Link to={`/webinar/${id}`} className="btn-primary">
            Back to Webinar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Video Player */}
      <div className="relative">
        <div 
          className="video-player relative aspect-video"
          onMouseEnter={() => setShowControls(true)}
          onMouseLeave={() => setShowControls(false)}
        >
          <ReactPlayer
            url={webinar.videoUrl}
            playing={playing}
            volume={volume}
            muted={muted}
            playbackRate={playbackRate}
            width="100%"
            height="100%"
            onProgress={handleProgress}
            onDuration={handleDuration}
            controls={false}
          />

          {/* Custom Controls */}
          <motion.div
            animate={{ opacity: showControls ? 1 : 0 }}
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
          >
            <div className="absolute bottom-0 left-0 right-0 p-4">
              {/* Progress Bar */}
              <div className="mb-4">
                <input
                  type="range"
                  min={0}
                  max={0.999999}
                  step="any"
                  value={played}
                  onMouseDown={handleSeekMouseDown}
                  onChange={handleSeekChange}
                  onMouseUp={handleSeekMouseUp}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-white text-xs mt-1">
                  <span>{formatTime(duration * played)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={skipBackward}
                    className="text-white hover:text-primary-400 transition-colors"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button
                    onClick={togglePlay}
                    className="text-white hover:text-primary-400 transition-colors"
                  >
                    {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </button>
                  <button
                    onClick={skipForward}
                    className="text-white hover:text-primary-400 transition-colors"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleMute}
                      className="text-white hover:text-primary-400 transition-colors"
                    >
                      {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step="any"
                      value={muted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <select
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                    className="bg-gray-700 text-white text-sm px-2 py-1 rounded"
                  >
                    <option value={0.5}>0.5x</option>
                    <option value={0.75}>0.75x</option>
                    <option value={1}>1x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                    <option value={2}>2x</option>
                  </select>
                </div>

                <div className="flex items-center space-x-4">
                  <button className="text-white hover:text-primary-400 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleFullscreen}
                    className="text-white hover:text-primary-400 transition-colors"
                  >
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Video Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Link
                  to={`/webinar/${id}`}
                  className="inline-flex items-center text-gray-400 hover:text-white mb-4 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Back to Webinar
                </Link>
                
                <h1 className="text-3xl font-bold mb-4">{webinar.title}</h1>
                <p className="text-gray-300 mb-6">{webinar.description}</p>
                
                <div className="flex flex-wrap items-center gap-6 text-gray-400">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5" />
                    <span>{webinar.instructorName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5" />
                    <span>{new Date(webinar.startTime).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>{webinar.currentParticipants} participants</span>
                  </div>
                </div>
              </motion.div>

              {/* Rating Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-gray-800 rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold mb-4">Rate this webinar</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRating(star)}
                        className="text-2xl transition-colors"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-600 hover:text-yellow-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-gray-400">
                    {rating > 0 ? `You rated ${rating} stars` : 'Click to rate'}
                  </span>
                </div>
              </motion.div>

              {/* Comments Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-gray-800 rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold mb-4">Comments ({comments.length})</h3>
                
                {isAuthenticated ? (
                  <div className="mb-6">
                    <div className="flex space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold">
                          {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </span>
                      </div>
                      <div className="flex-grow">
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Add a comment..."
                          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 outline-none"
                          rows={3}
                        />
                        <button
                          onClick={handleComment}
                          className="btn-primary mt-2"
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Post Comment
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-700 rounded-lg mb-6">
                    <p className="text-gray-400">
                      <Link to="/login" className="text-primary-400 hover:text-primary-300">
                        Login
                      </Link>{' '}
                      to add a comment
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      No comments yet. Be the first to share your thoughts!
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold">
                            {comment.user?.firstName?.[0]}{comment.user?.lastName?.[0]}
                          </span>
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">
                              {comment.user?.firstName} {comment.user?.lastName}
                            </h4>
                            <span className="text-sm text-gray-400">
                              {new Date(comment.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-300">{comment.text}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <button className="text-gray-400 hover:text-primary-400 transition-colors">
                              <ThumbsUp className="w-4 h-4" />
                              <span className="ml-1 text-sm">{comment.likes}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Resources */}
              {resources.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-gray-800 rounded-2xl p-6"
                >
                  <h3 className="text-xl font-bold mb-4">Resources</h3>
                  <div className="space-y-3">
                    {resources.map((resource) => (
                      <div key={resource.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="w-5 h-5 text-primary-400" />
                          <div>
                            <h4 className="font-medium text-white line-clamp-1">{resource.name}</h4>
                            <p className="text-sm text-gray-400">{resource.fileSize} bytes</p>
                          </div>
                        </div>
                        <button
                          onClick={() => downloadResource(resource.id, resource.originalFileName)}
                          className="text-primary-400 hover:text-primary-300 transition-colors"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Related Webinars */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-gray-800 rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold mb-4">Related Webinars</h3>
                <div className="space-y-3">
                  {/* Placeholder for related webinars */}
                  <div className="text-center py-8 text-gray-400">
                    More webinars coming soon...
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
