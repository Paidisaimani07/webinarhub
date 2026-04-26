// Mock data service for standalone frontend development

// Mock webinars data
const mockWebinars = [
  {
    id: 1,
    title: "Introduction to React Development",
    description: "Learn the fundamentals of React including components, props, state, and hooks. This comprehensive workshop covers everything you need to get started with modern React development.",
    instructorName: "Sarah Johnson",
    startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    endTime: new Date(Date.now() + 86400000 + 7200000).toISOString(), // Tomorrow + 2 hours
    status: "UPCOMING",
    videoUrl: null,
    thumbnailUrl: "https://picsum.photos/seed/react-intro/800/450.jpg",
    maxParticipants: 100,
    currentParticipants: 45,
    isPaid: false,
    price: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "Advanced JavaScript Patterns",
    description: "Deep dive into advanced JavaScript patterns and best practices for building scalable applications.",
    instructorName: "Michael Chen",
    startTime: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
    endTime: new Date(Date.now() + 172800000 + 7200000).toISOString(),
    status: "UPCOMING",
    videoUrl: null,
    thumbnailUrl: "https://picsum.photos/seed/js-patterns/800/450.jpg",
    maxParticipants: 75,
    currentParticipants: 62,
    isPaid: true,
    price: 29.99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "CSS Grid and Flexbox Mastery",
    description: "Master modern CSS layout techniques with Grid and Flexbox. Create responsive, beautiful layouts with ease.",
    instructorName: "Emily Davis",
    startTime: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    endTime: new Date(Date.now() - 86400000 + 7200000).toISOString(),
    status: "COMPLETED",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnailUrl: "https://picsum.photos/seed/css-mastery/800/450.jpg",
    maxParticipants: 50,
    currentParticipants: 50,
    isPaid: false,
    price: 0,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 4,
    title: "Node.js Backend Development",
    description: "Build robust backend applications with Node.js, Express, and MongoDB. Learn RESTful API design and authentication.",
    instructorName: "David Wilson",
    startTime: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    endTime: new Date(Date.now() - 3600000 + 7200000).toISOString(),
    status: "LIVE",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnailUrl: "https://picsum.photos/seed/nodejs-backend/800/450.jpg",
    maxParticipants: 80,
    currentParticipants: 78,
    isPaid: true,
    price: 49.99,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  }
];

// Mock user data
const mockUser = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  role: "USER",
  enabled: true
};

// Mock registrations
const mockRegistrations = [
  {
    id: 1,
    user: mockUser,
    webinar: mockWebinars[0],
    registeredAt: new Date().toISOString(),
    status: "REGISTERED",
    attendedAt: null,
    emailSent: true
  },
  {
    id: 2,
    user: mockUser,
    webinar: mockWebinars[2],
    registeredAt: new Date(Date.now() - 172800000).toISOString(),
    status: "ATTENDED",
    attendedAt: new Date(Date.now() - 86400000).toISOString(),
    emailSent: true
  }
];

// Mock resources
const mockResources = [
  {
    id: 1,
    name: "React Cheat Sheet",
    description: "Quick reference guide for React concepts",
    fileUrl: "#",
    fileType: "PDF",
    fileSize: 1024000,
    originalFileName: "react-cheatsheet.pdf",
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    type: "DOCUMENT",
    isPublic: true,
    webinarId: 1
  },
  {
    id: 2,
    name: "JavaScript Patterns Examples",
    description: "Code examples from the workshop",
    fileUrl: "#",
    fileType: "ZIP",
    fileSize: 2048000,
    originalFileName: "js-patterns-examples.zip",
    uploadedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    type: "CODE",
    isPublic: true,
    webinarId: 2
  }
];

// Mock API functions
const mockService = {
  // Authentication
  async loginUser(credentials) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (credentials.email === "john.doe@example.com" && credentials.password === "password") {
      return {
        token: "mock-jwt-token",
        type: "Bearer",
        user: mockUser
      };
    }
    throw new Error("Invalid credentials");
  },

  async registerUser(userData) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      token: "mock-jwt-token",
      type: "Bearer",
      user: {
        id: Date.now(),
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role: "USER",
        enabled: true
      }
    };
  },

  async getUserByEmail(email) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockUser;
  },

  // Webinars
  async getWebinars(page = 0, size = 10) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      content: mockWebinars,
      totalElements: mockWebinars.length,
      totalPages: 1,
      size: size,
      number: page
    };
  },

  async getWebinarById(id) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const webinar = mockWebinars.find(w => w.id === parseInt(id));
    if (!webinar) {
      throw new Error("Webinar not found");
    }
    return webinar;
  },

  async getUpcomingWebinars() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockWebinars.filter(w => w.status === "UPCOMING");
  },

  async getPastWebinars() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockWebinars.filter(w => w.status === "COMPLETED");
  },

  async getLiveWebinars() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockWebinars.filter(w => w.status === "LIVE");
  },

  async searchWebinars(query) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockWebinars.filter(w => 
      w.title.toLowerCase().includes(query.toLowerCase()) ||
      w.description.toLowerCase().includes(query.toLowerCase())
    );
  },

  // Registrations
  async registerForWebinar(webinarId) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const webinar = mockWebinars.find(w => w.id === parseInt(webinarId));
    if (!webinar) {
      throw new Error("Webinar not found");
    }
    
    webinar.currentParticipants += 1;
    
    return {
      id: Date.now(),
      user: mockUser,
      webinar: webinar,
      registeredAt: new Date().toISOString(),
      status: "REGISTERED",
      attendedAt: null,
      emailSent: true
    };
  },

  async cancelRegistration(webinarId) {
    await new Promise(resolve => setTimeout(resolve, 500));
    const webinar = mockWebinars.find(w => w.id === parseInt(webinarId));
    if (!webinar) {
      throw new Error("Webinar not found");
    }
    
    webinar.currentParticipants = Math.max(0, webinar.currentParticipants - 1);
    return true;
  },

  async getUserRegistrations() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockRegistrations;
  },

  // Resources
  async getPublicResources(webinarId) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockResources.filter(r => r.webinarId === parseInt(webinarId) && r.isPublic);
  },

  async getDownloadUrl(resourceId) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return "#"; // Mock download URL
  }
};

export default mockService;
