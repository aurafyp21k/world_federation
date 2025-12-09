import { useState, useEffect } from 'react';
import { userAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { FiX, FiUser, FiMail, FiPhone, FiGlobe, FiCalendar } from 'react-icons/fi';

export default function UserProfileModal({ userId, isOpen, onClose }) {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserProfile();
    }
  }, [isOpen, userId]);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getUserById(userId);
      if (response.data.success) {
        setUserProfile(response.data.user);
      }
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 dark:bg-opacity-70 p-2 sm:p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-2xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative p-4 sm:p-6">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation"
          >
            <FiX className="text-lg sm:text-xl" />
          </button>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : userProfile ? (
            <>
              {/* Profile Picture */}
              <div className="flex flex-col items-center mb-4 sm:mb-6">
                {userProfile.profile_picture ? (
                  <img
                    src={getFileUrl(userProfile.profile_picture)}
                    alt={userProfile.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-primary-200 dark:ring-primary-800 mb-3 sm:mb-4"
                  />
                ) : (
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-semibold ring-4 ring-primary-200 dark:ring-primary-800 mb-3 sm:mb-4">
                    {(userProfile?.name && userProfile.name.charAt(0)) || 'U'}
                  </div>
                )}
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">{userProfile?.name || 'User'}</h2>
              </div>

              {/* Profile Information */}
              <div className="space-y-4">
                {userProfile.email && (
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <FiMail className="text-primary-600 dark:text-primary-400 text-xl" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                      <p className="text-gray-800 dark:text-white font-medium">{userProfile.email}</p>
                    </div>
                  </div>
                )}

                {userProfile.phone && (
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <FiPhone className="text-primary-600 dark:text-primary-400 text-xl" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                      <p className="text-gray-800 dark:text-white font-medium">{userProfile.phone}</p>
                    </div>
                  </div>
                )}

                {userProfile.nationality && (
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <FiGlobe className="text-primary-600 dark:text-primary-400 text-xl" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Nationality</p>
                      <p className="text-gray-800 dark:text-white font-medium">{userProfile.nationality}</p>
                    </div>
                  </div>
                )}

                {userProfile.created_at && (
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <FiCalendar className="text-primary-600 dark:text-primary-400 text-xl" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Member Since</p>
                      <p className="text-gray-800 dark:text-white font-medium">
                        {new Date(userProfile.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">Failed to load profile</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

