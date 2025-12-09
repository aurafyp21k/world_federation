import { useState, useEffect } from 'react';
import { userAPI } from '../lib/api';
import { getFileUrl } from '../lib/config';
import { FiUser, FiMail, FiPhone, FiGlobe, FiUpload, FiSave } from 'react-icons/fi';

export default function Profile({ user, profileData, onUpdate }) {
  const [formData, setFormData] = useState({
    phone: profileData?.phone || '',
    email: profileData?.email || '',
    nationality: profileData?.nationality || '',
    profile_picture: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preview, setPreview] = useState(
    profileData?.profile_picture ? getFileUrl(profileData.profile_picture) : null
  );

  const handleChange = (e) => {
    if (e.target.name === 'profile_picture') {
      const file = e.target.files[0];
      if (file) {
        setFormData({ ...formData, profile_picture: file });
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result);
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  useEffect(() => {
    if (profileData?.profile_picture && !formData.profile_picture) {
      setPreview(getFileUrl(profileData.profile_picture));
    }
  }, [profileData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const data = new FormData();
      data.append('phone', formData.phone);
      data.append('email', formData.email);
      data.append('nationality', formData.nationality);
      if (formData.profile_picture) {
        data.append('profile_picture', formData.profile_picture);
      }

      const response = await userAPI.updateProfile(data);
      if (response.data.success) {
        setSuccess('Profile updated successfully!');
        // Update preview with new profile picture
        if (response.data.user.profile_picture) {
          setPreview(getFileUrl(response.data.user.profile_picture));
        }
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">My Profile</h2>
        <p className="text-gray-600 dark:text-gray-400">Update your profile information</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-colors">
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

        {/* Profile Picture */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            {preview ? (
              <img
                src={preview}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-primary-200"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-4xl font-semibold border-4 border-primary-200 dark:border-primary-800 ring-4 ring-primary-100 dark:ring-primary-900">
                {(user?.name && user.name.charAt(0)) || 'U'}
              </div>
            )}
            <label className="absolute bottom-0 right-0 bg-gradient-to-r from-primary-600 to-primary-700 text-white p-2 rounded-full cursor-pointer hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl">
              <FiUpload />
              <input
                type="file"
                name="profile_picture"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Click to upload profile picture</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <FiUser className="mr-2" />
              Name
            </label>
            <input
              type="text"
              value={user?.name || ''}
              disabled
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Name cannot be changed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <FiMail className="mr-2" />
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <FiPhone className="mr-2" />
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
              <FiGlobe className="mr-2" />
              Nationality
            </label>
            <input
              type="text"
              name="nationality"
              value={formData.nationality}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your nationality"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            <FiSave />
            <span>{loading ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

