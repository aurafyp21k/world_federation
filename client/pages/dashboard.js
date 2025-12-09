import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { removeToken } from '../lib/auth';
import { userAPI, notesAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { getDarkMode, setDarkMode } from '../lib/darkMode';
import NoteWall from '../components/NoteWall';
import PrivateNotes from '../components/PrivateNotes';
import ChatRoom from '../components/ChatRoom';
import CreateNote from '../components/CreateNote';
import Profile from '../components/Profile';
import Gallery from '../components/Gallery';
import UserDirectory from '../components/UserDirectory';
import { FiHome, FiLock, FiMessageCircle, FiPlus, FiUser, FiLogOut, FiSun, FiMoon, FiImage, FiUsers, FiMenu, FiX } from 'react-icons/fi';

export default function Dashboard({ user, setUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('wall');
  const [profileData, setProfileData] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsDark(getDarkMode());
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuOpen && !event.target.closest('.mobile-menu-container')) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    fetchProfile();
  }, [user, router]);

  const fetchProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      if (response.data.success) {
        setProfileData(response.data.user);
        // Update user object with latest profile data including profile picture
        setUser(prev => ({
          ...prev,
          profile_picture: response.data.user.profile_picture,
          phone: response.data.user.phone,
          email: response.data.user.email,
          nationality: response.data.user.nationality
        }));
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const handleLogout = async () => {
    // Clear token first
    removeToken();
    // Clear user state
    setUser(null);
    // Wait a bit to ensure state is cleared
    await new Promise(resolve => setTimeout(resolve, 100));
    // Redirect to login page
    router.push('/');
  };

  const toggleDarkMode = () => {
    const newDarkMode = !isDark;
    setIsDark(newDarkMode);
    setDarkMode(newDarkMode);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="logo-container">
                <img 
                  src="/wfs.png" 
                  alt="World Federation Logo" 
                  className="logo-image h-8 sm:h-10 md:h-12 w-auto object-contain"
                  style={{
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))',
                  }}
                />
              </div>
              <h1 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-white bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
                <span className="sm:hidden">WF</span>
                <span className="hidden sm:inline">World Federation</span>
              </h1>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="flex items-center space-x-1 sm:space-x-2">
                {profileData?.profile_picture ? (
                  <img
                    src={getFileUrl(profileData.profile_picture)}
                    alt={user?.name || 'User'}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-primary-500"
                  />
                ) : (
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-sm sm:text-base font-semibold ring-2 ring-primary-500">
                    {(user?.name && user.name.charAt(0)) || 'U'}
                  </div>
                )}
                <span className="hidden sm:inline text-gray-700 dark:text-gray-200 font-medium text-sm sm:text-base">{user?.name || 'User'}</span>
              </div>
              <button
                onClick={toggleDarkMode}
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <FiSun className="text-lg sm:text-xl" /> : <FiMoon className="text-lg sm:text-xl" />}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 min-h-[44px] text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation"
              >
                <FiLogOut className="text-base sm:text-lg" />
                <span className="hidden sm:inline text-sm sm:text-base">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 transition-colors mobile-menu-container">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center justify-between py-2">
            <div className="flex space-x-1 overflow-x-auto scrollbar-hide flex-1">
              {/* Primary tabs - icons only on mobile */}
              <button
                onClick={() => { setActiveTab('wall'); setMobileMenuOpen(false); }}
                className={`flex items-center justify-center px-3 py-2 border-b-2 font-medium transition-all min-w-[48px] min-h-[48px] touch-manipulation ${
                  activeTab === 'wall'
                    ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400'
                }`}
                title="Note Wall"
              >
                <FiHome className="text-xl" />
              </button>
              <button
                onClick={() => { setActiveTab('chat'); setMobileMenuOpen(false); }}
                className={`flex items-center justify-center px-3 py-2 border-b-2 font-medium transition-all min-w-[48px] min-h-[48px] touch-manipulation ${
                  activeTab === 'chat'
                    ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400'
                }`}
                title="Chat"
              >
                <FiMessageCircle className="text-xl" />
              </button>
              <button
                onClick={() => { setActiveTab('gallery'); setMobileMenuOpen(false); }}
                className={`flex items-center justify-center px-3 py-2 border-b-2 font-medium transition-all min-w-[48px] min-h-[48px] touch-manipulation ${
                  activeTab === 'gallery'
                    ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400'
                }`}
                title="Gallery"
              >
                <FiImage className="text-xl" />
              </button>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="ml-2 p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="More options"
            >
              {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="py-2 space-y-1">
                <button
                  onClick={() => { setActiveTab('private'); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors touch-manipulation ${
                    activeTab === 'private'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <FiLock className="text-xl" />
                  <span>My Private Notes</span>
                </button>
                <button
                  onClick={() => { setActiveTab('create'); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors touch-manipulation ${
                    activeTab === 'create'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <FiPlus className="text-xl" />
                  <span>Create Note</span>
                </button>
                <button
                  onClick={() => { setActiveTab('directory'); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors touch-manipulation ${
                    activeTab === 'directory'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <FiUsers className="text-xl" />
                  <span>User Directory</span>
                </button>
                <button
                  onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors touch-manipulation ${
                    activeTab === 'profile'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <FiUser className="text-xl" />
                  <span>Profile</span>
                </button>
              </div>
            </div>
          )}

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('wall')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'wall'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiHome className="text-xl" />
              <span>Note Wall</span>
            </button>
            <button
              onClick={() => setActiveTab('private')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'private'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiLock className="text-xl" />
              <span>My Private Notes</span>
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'create'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiPlus className="text-xl" />
              <span>Create Note</span>
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'gallery'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiImage className="text-xl" />
              <span>Gallery</span>
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'chat'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiMessageCircle className="text-xl" />
              <span>Chat Room</span>
            </button>
            <button
              onClick={() => setActiveTab('directory')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'directory'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiUsers className="text-xl" />
              <span>Directory</span>
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center space-x-2 px-4 py-4 border-b-2 font-medium transition-all whitespace-nowrap min-h-[48px] touch-manipulation ${
                activeTab === 'profile'
                  ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <FiUser className="text-xl" />
              <span>Profile</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8">
        {activeTab === 'wall' && <NoteWall user={user} refreshTrigger={refreshTrigger} activeTab={activeTab} />}
        {activeTab === 'private' && <PrivateNotes user={user} refreshTrigger={refreshTrigger} activeTab={activeTab} />}
        {activeTab === 'create' && <CreateNote user={user} onNoteCreated={() => { setRefreshTrigger(prev => prev + 1); setTimeout(() => setActiveTab('wall'), 100); }} />}
        {activeTab === 'gallery' && <Gallery user={user} refreshTrigger={refreshTrigger} activeTab={activeTab} />}
        {activeTab === 'chat' && <ChatRoom user={user} />}
        {activeTab === 'directory' && <UserDirectory user={user} refreshTrigger={refreshTrigger} activeTab={activeTab} />}
        {activeTab === 'profile' && <Profile user={user} profileData={profileData} onUpdate={() => { fetchProfile(); }} />}
      </main>
    </div>
  );
}

