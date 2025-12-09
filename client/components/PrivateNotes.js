import { useState, useEffect } from 'react';
import { notesAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { FiLock, FiTrash2, FiCalendar, FiRefreshCw } from 'react-icons/fi';

export default function PrivateNotes({ user, refreshTrigger, activeTab }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'private') {
      setLoading(true);
      fetchPrivateNotes();
    }
  }, [refreshTrigger, activeTab]);

  const fetchPrivateNotes = async () => {
    try {
      setLoading(true);
      const response = await notesAPI.getPrivateNotes();
      if (response.data.success) {
        setNotes(response.data.notes || []);
      } else {
        setNotes([]);
      }
    } catch (error) {
      console.error('Failed to fetch private notes:', error);
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const response = await notesAPI.deleteNote(noteId);
      if (response.data.success) {
        setNotes(notes.filter(note => note.id !== noteId));
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
      alert('Failed to delete note');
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
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">My Private Notes</h2>
          <p className="text-gray-600 dark:text-gray-400">Your personal notes - only visible to you</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            fetchPrivateNotes();
          }}
          className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Refresh notes"
        >
          <FiRefreshCw className={`text-xl ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <FiLock className="mx-auto text-4xl text-gray-400 dark:text-gray-500 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No private notes yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:hover:shadow-xl transition-all transform hover:scale-[1.02]"
            >
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  {note.title && (
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex-1">{note.title}</h3>
                  )}
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="ml-2 p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete note"
                  >
                    <FiTrash2 />
                  </button>
                </div>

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
    </div>
  );
}

