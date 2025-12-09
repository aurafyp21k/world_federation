import { useState, useEffect } from 'react';
import { userAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { FiUser, FiPhone, FiMail, FiGlobe, FiChevronDown, FiChevronUp, FiSearch, FiMessageCircle } from 'react-icons/fi';

export default function UserDirectory({ user, refreshTrigger, activeTab }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedUsers, setExpandedUsers] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (activeTab === 'directory') {
      fetchUsers();
    }
  }, [refreshTrigger, activeTab]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAllUsers();
      if (response.data.success) {
        setUsers(response.data.users || []);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = (userId) => {
    setExpandedUsers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const openWhatsApp = (phoneNumber) => {
    if (!phoneNumber) {
      alert('Phone number not available');
      return;
    }
    
    // Remove spaces and special characters, keep only digits and +
    const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
    
    // WhatsApp URL format: https://wa.me/PHONENUMBER
    const whatsappUrl = `https://wa.me/${cleanPhone}`;
    window.open(whatsappUrl, '_blank');
  };

  // Filter users based on search query
  const filteredUsers = users.filter(u => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query) ||
      u.phone?.includes(query) ||
      u.nationality?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">User Directory</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Find and connect with community members</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, phone, or nationality..."
          className="w-full pl-10 pr-4 py-2.5 sm:py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Users List */}
      {filteredUsers.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <FiUser className="mx-auto text-4xl text-gray-400 dark:text-gray-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery ? 'No users found matching your search' : 'No users found'}
          </p>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          {filteredUsers.map((u) => {
            const isExpanded = expandedUsers.has(u.id);
            const hasDetails = u.email || u.nationality;
            
            return (
              <div
                key={u.id}
                className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all hover:shadow-md"
              >
                {/* Main User Info */}
                <div
                  className={`p-3 sm:p-4 ${hasDetails ? 'cursor-pointer' : ''}`}
                  onClick={() => hasDetails && toggleUser(u.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      {/* Profile Picture */}
                      {u.profile_picture ? (
                        <img
                          src={getFileUrl(u.profile_picture)}
                          alt={u.name}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover flex-shrink-0 ring-2 ring-primary-200 dark:ring-primary-800"
                        />
                      ) : (
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-lg sm:text-xl font-semibold flex-shrink-0 ring-2 ring-primary-200 dark:ring-primary-800">
                          {(u.name && u.name.charAt(0)) || 'U'}
                        </div>
                      )}
                      
                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base truncate">
                          {u.name || 'Unknown User'}
                        </h3>
                        {u.phone && (
                          <div className="flex items-center space-x-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                            <FiPhone className="flex-shrink-0" />
                            <span className="truncate">{u.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expand/Collapse Button */}
                    {hasDetails && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleUser(u.id);
                        }}
                        className="ml-2 p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation"
                      >
                        {isExpanded ? (
                          <FiChevronUp className="text-lg sm:text-xl" />
                        ) : (
                          <FiChevronDown className="text-lg sm:text-xl" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && hasDetails && (
                  <div className="border-t border-gray-200 dark:border-gray-700 p-3 sm:p-4 bg-gray-50 dark:bg-gray-700/50">
                    <div className="space-y-3">
                      {u.email && (
                        <div className="flex items-center space-x-3">
                          <FiMail className="text-primary-600 dark:text-primary-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                            <p className="text-sm sm:text-base text-gray-800 dark:text-white break-all">{u.email}</p>
                          </div>
                        </div>
                      )}

                      {u.nationality && (
                        <div className="flex items-center space-x-3">
                          <FiGlobe className="text-primary-600 dark:text-primary-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500 dark:text-gray-400">Nationality</p>
                            <p className="text-sm sm:text-base text-gray-800 dark:text-white">{u.nationality}</p>
                          </div>
                        </div>
                      )}

                      {/* WhatsApp Button */}
                      {u.phone && (
                        <button
                          onClick={() => openWhatsApp(u.phone)}
                          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors touch-manipulation font-medium"
                        >
                          <FiMessageCircle className="text-lg" />
                          <span>Chat on WhatsApp</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Total Users Count */}
      <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-2">
        Showing {filteredUsers.length} of {users.length} users
      </div>
    </div>
  );
}

