import { useState, useEffect } from 'react';
import { notesAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { FiGlobe, FiUser, FiCalendar, FiRefreshCw } from 'react-icons/fi';
import UserProfileModal from './UserProfileModal';

export default function NoteWall({ user, refreshTrigger, activeTab }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    if (activeTab === 'wall') {
      setLoading(true);
      fetchPublicNotes();
    }
  }, [refreshTrigger, activeTab]);

  const fetchPublicNotes = async () => {
    try {
      setLoading(true);
      const response = await notesAPI.getPublicNotes();
      if (response.data.success) {
        const fetchedNotes = response.data.notes || [];
        console.log('Fetched public notes:', fetchedNotes);
        fetchedNotes.forEach(note => {
          console.log(`Note ${note.id}: is_public=${note.is_public}, content="${note.content?.substring(0, 30)}"`);
        });
        setNotes(fetchedNotes);
      } else {
        setNotes([]);
      }
    } catch (error) {
      console.error('Failed to fetch public notes:', error);
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleProfileClick = (userId) => {
    if (userId !== user.id) {
      setSelectedUserId(userId);
      setIsProfileModalOpen(true);
    }
  };

  const renderNoteContent = (note) => {
    console.log('Rendering note content:', note);
    
    if (note.file_type === 'image' && note.file_path) {
      return (
        <img
          src={getFileUrl(note.file_path)}
          alt={note.title || 'Note image'}
          className="w-full rounded-lg object-cover max-h-96"
        />
      );
    } else if (note.file_type === 'video' && note.file_path) {
      return (
        <video
          src={getFileUrl(note.file_path)}
          controls
          className="w-full rounded-lg max-h-96"
        >
          Your browser does not support the video tag.
        </video>
      );
    } else if (note.file_type === 'audio' && note.file_path) {
      return (
        <audio
          src={getFileUrl(note.file_path)}
          controls
          className="w-full"
        >
          Your browser does not support the audio tag.
        </audio>
      );
    }
    
    // Always show content if it exists, even if empty
    if (note.content !== undefined && note.content !== null) {
      return (
        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{note.content || '(Empty note)'}</p>
      );
    }
    
    // If no content and no file, show a message
    if (!note.file_path) {
      return (
        <p className="text-gray-500 dark:text-gray-400 italic">(No content)</p>
      );
    }
    
    return null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
        <div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">Public Note Wall</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Share your experiences and learnings with the community</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            fetchPublicNotes();
          }}
          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation"
          title="Refresh notes"
        >
          <FiRefreshCw className={`text-lg sm:text-xl ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-8 sm:py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <FiGlobe className="mx-auto text-3xl sm:text-4xl text-gray-400 dark:text-gray-500 mb-3 sm:mb-4" />
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">No public notes yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:hover:shadow-xl transition-all"
            >
              <div className="p-3 sm:p-4">
                <div className="flex items-center space-x-3 mb-3">
                  {note.profile_picture ? (
                    <img
                      src={getFileUrl(note.profile_picture)}
                      alt={note.name || 'User'}
                      onClick={() => handleProfileClick(note.user_id)}
                      className={`w-10 h-10 rounded-full object-cover cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all ${
                        note.user_id !== user.id ? 'ring-2 ring-primary-300 dark:ring-primary-700' : ''
                      }`}
                      title={note.user_id !== user.id ? 'Click to view profile' : ''}
                    />
                  ) : (
                    <div
                      onClick={() => handleProfileClick(note.user_id)}
                      className={`w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-semibold ring-2 ring-primary-200 dark:ring-primary-800 transition-all ${
                        note.user_id !== user.id ? 'cursor-pointer hover:ring-primary-500' : ''
                      }`}
                      title={note.user_id !== user.id ? 'Click to view profile' : ''}
                    >
                      {(note.name && note.name.charAt(0)) || 'U'}
                    </div>
                  )}
                  <div className="flex-1">
                    <p 
                      className={`font-semibold text-gray-800 dark:text-white ${
                        note.user_id !== user.id ? 'cursor-pointer hover:underline' : ''
                      }`}
                      onClick={() => handleProfileClick(note.user_id)}
                      title={note.user_id !== user.id ? 'Click to view profile' : ''}
                    >
                      {note.name || 'User'}
                    </p>
                    {note.nationality && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                        <FiUser className="mr-1" />
                        {note.nationality}
                      </p>
                    )}
                  </div>
                </div>

                {note.title && (
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">{note.title}</h3>
                )}

                <div className="mb-3 min-h-[50px]">
                  {renderNoteContent(note) || (
                    <p className="text-gray-500 dark:text-gray-400 italic">(No content to display)</p>
                  )}
                </div>

                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <FiCalendar className="mr-1" />
                  {formatDate(note.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* User Profile Modal */}
      <UserProfileModal
        userId={selectedUserId}
        isOpen={isProfileModalOpen}
        onClose={() => {
          setIsProfileModalOpen(false);
          setSelectedUserId(null);
        }}
      />
    </div>
  );
}

