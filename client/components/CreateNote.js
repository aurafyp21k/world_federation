import { useState, useRef, useEffect } from 'react';
import { notesAPI } from '../lib/api';
import { FiUpload, FiX, FiCamera, FiVideo, FiMic, FiStopCircle, FiImage } from 'react-icons/fi';

export default function CreateNote({ user, onNoteCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_public: true,
    file: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Media capture states
  const [captureMode, setCaptureMode] = useState(null); // 'photo' | 'video' | 'audio' | null
  const [stream, setStream] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  
  // Refs
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      setStream(mediaStream);
      setCaptureMode('photo');
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      alert('Could not access camera. Please check permissions.');
      console.error('Camera error:', err);
    }
  };

  const startVideoRecording = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: true 
      });
      setStream(mediaStream);
      setCaptureMode('video');
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      const mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        if (blob && blob.size > 0) {
          const file = new File([blob], `video-${Date.now()}.webm`, { type: 'video/webm' });
          setFormData({ ...formData, file });
          setRecordedBlob(URL.createObjectURL(blob));
        } else {
          console.error('Failed to create video blob');
        }
        stopMedia();
      };
      
      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      alert('Could not access camera/microphone. Please check permissions.');
      console.error('Video recording error:', err);
    }
  };

  const startAudioRecording = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(mediaStream);
      setCaptureMode('audio');
      
      const mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (blob && blob.size > 0) {
          const file = new File([blob], `audio-${Date.now()}.webm`, { type: 'audio/webm' });
          setFormData({ ...formData, file });
          setRecordedBlob(URL.createObjectURL(blob));
        } else {
          console.error('Failed to create audio blob');
        }
        stopMedia();
      };
      
      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      alert('Could not access microphone. Please check permissions.');
      console.error('Audio recording error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      
      // Check if video has valid dimensions
      if (canvas.width === 0 || canvas.height === 0) {
        console.error('Invalid video dimensions');
        alert('Camera not ready. Please wait a moment and try again.');
        return;
      }
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob && blob.size > 0) {
          const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
          setFormData({ ...formData, file });
          setRecordedBlob(URL.createObjectURL(blob));
          stopMedia();
        } else {
          console.error('Failed to create image blob');
          alert('Failed to capture photo. Please try again.');
        }
      }, 'image/jpeg', 0.9);
    }
  };

  const stopMedia = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCaptureMode(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleChange = (e) => {
    if (e.target.name === 'file') {
      setFormData({ ...formData, file: e.target.files[0] });
      setRecordedBlob(null);
    } else if (e.target.name === 'is_public') {
      setFormData({ ...formData, is_public: e.target.checked });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = new FormData();
      
      // Always append these fields, even if empty
      data.append('title', formData.title || '');
      data.append('content', formData.content || '');
      data.append('is_public', formData.is_public ? 'true' : 'false');
      
      if (formData.file) {
        data.append('file', formData.file);
      }
      
      console.log('Creating note with data:', {
        title: formData.title,
        content: formData.content ? formData.content.substring(0, 50) + '...' : '(empty)',
        is_public: formData.is_public,
        hasFile: !!formData.file,
        fileName: formData.file?.name
      });

      const response = await notesAPI.createNote(data);
      if (response.data.success) {
        setSuccess('Note created successfully!');
        setFormData({ title: '', content: '', is_public: true, file: null });
        setRecordedBlob(null);
        stopMedia();
        // Immediately trigger refresh
        if (onNoteCreated) {
          onNoteCreated();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create note');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFormData({ ...formData, file: null });
    setRecordedBlob(null);
    stopMedia();
  };

  const getPreviewFile = () => {
    if (recordedBlob) {
      return recordedBlob;
    }
    if (formData.file) {
      if (formData.file.type && formData.file.type.startsWith('image/')) {
        try {
          return URL.createObjectURL(formData.file);
        } catch (error) {
          console.error('Error creating object URL:', error);
          return null;
        }
      }
    }
    return null;
  };
  
  const previewFile = getPreviewFile();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-1 sm:mb-2">Create New Note</h2>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Share your experiences, learnings, or moments with the community</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-300 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-300 rounded-lg">
            {success}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title (Optional)
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Give your note a title..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Content (Text Note)
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={6}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-y"
              placeholder="Write your note here..."
            />
          </div>

          {/* Media Capture Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Capture Media
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {!captureMode && (
                <>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex items-center justify-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors touch-manipulation text-sm sm:text-base"
                  >
                    <FiCamera className="text-base sm:text-lg" />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={startVideoRecording}
                    className="flex items-center justify-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors touch-manipulation text-sm sm:text-base"
                  >
                    <FiVideo className="text-base sm:text-lg" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={startAudioRecording}
                    className="flex items-center justify-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors touch-manipulation text-sm sm:text-base"
                  >
                    <FiMic className="text-base sm:text-lg" />
                    <span>Audio</span>
                  </button>
                </>
              )}
              
              {captureMode === 'photo' && (
                <div className="w-full space-y-2">
                  <div className="relative bg-black rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full max-h-64"
                    />
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-6 py-3 bg-white rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <FiCamera className="text-2xl text-gray-800" />
                      </button>
                      <button
                        type="button"
                        onClick={stopMedia}
                        className="px-6 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <FiX />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {captureMode === 'video' && (
                <div className="w-full space-y-2">
                  <div className="relative bg-black rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full max-h-64"
                    />
                    <div className="absolute top-4 left-4">
                      {recording && (
                        <div className="flex items-center space-x-2 bg-red-500 text-white px-3 py-1 rounded-full">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                          <span className="text-sm">Recording...</span>
                        </div>
                      )}
                    </div>
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-6 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <FiStopCircle className="text-2xl" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {captureMode === 'audio' && (
                <div className="w-full space-y-2">
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-8 text-center">
                    {recording ? (
                      <>
                        <div className="mb-4">
                          <div className="w-16 h-16 bg-red-500 rounded-full mx-auto flex items-center justify-center animate-pulse">
                            <FiMic className="text-2xl text-white" />
                          </div>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">Recording audio...</p>
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="px-6 py-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        >
                          <FiStopCircle className="text-xl inline mr-2" />
                          Stop Recording
                        </button>
                      </>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400">Audio recording stopped</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* File Upload Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Or Upload File
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg hover:border-primary-400 dark:hover:border-primary-500 transition-colors">
              <div className="space-y-1 text-center">
                {formData.file || recordedBlob ? (
                  <div className="space-y-2">
                    {previewFile && (formData.file?.type?.startsWith('image/') || captureMode === 'photo') ? (
                      <img
                        src={previewFile}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded-lg"
                      />
                    ) : formData.file?.type?.startsWith('video/') || captureMode === 'video' ? (
                      <video
                        src={previewFile}
                        controls
                        className="max-h-48 mx-auto rounded-lg"
                      />
                    ) : formData.file?.type?.startsWith('audio/') || captureMode === 'audio' ? (
                      <audio src={previewFile} controls className="w-full" />
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <FiImage className="text-4xl text-gray-400" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">{formData.file?.name || 'File selected'}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={removeFile}
                      className="flex items-center space-x-2 mx-auto px-4 py-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FiX />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <FiUpload className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                    <div className="flex text-sm text-gray-600 dark:text-gray-400">
                      <label className="relative cursor-pointer bg-white dark:bg-gray-700 rounded-md font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          name="file"
                          onChange={handleChange}
                          accept="image/*,video/*,audio/*"
                          className="sr-only"
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG, MP4, MP3 up to 100MB</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_public"
              id="is_public"
              checked={formData.is_public}
              onChange={handleChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded"
            />
            <label htmlFor="is_public" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
              Make this note public (visible to all members)
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || (!formData.content && !formData.file)}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            {loading ? 'Creating...' : 'Create Note'}
          </button>
        </div>
      </form>
    </div>
  );
}
