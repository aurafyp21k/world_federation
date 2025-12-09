// Get the base URL for API and file serving
export const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // Client-side: use environment variable or construct from API URL
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    return apiUrl.replace('/api', '');
  }
  // Server-side: use environment variable or default
  return process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
};

// Get full file URL
export const getFileUrl = (filePath) => {
  if (!filePath) return null;
  if (filePath.startsWith('http')) return filePath; // Already a full URL
  const baseUrl = getBaseUrl();
  return `${baseUrl}${filePath}`;
};

