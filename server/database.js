const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables!');
  console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY');
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize database tables (run this once to create tables)
const initializeDatabase = async () => {
  try {
    // Note: Tables should be created in Supabase dashboard or via SQL migration
    // This is just a check function
    console.log('Supabase client initialized');
    return true;
  } catch (error) {
    console.error('Error initializing database:', error);
    return false;
  }
};

// Database helper functions
const dbRun = async (table, data) => {
  try {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data)
      .select()
      .single();
    
    if (error) throw error;
    return { id: result.id, ...result };
  } catch (error) {
    throw error;
  }
};

const dbGet = async (table, column, value) => {
  try {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq(column, value)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
    return data;
  } catch (error) {
    throw error;
  }
};

const dbAll = async (table, filters = {}) => {
  try {
    let query = supabase.from(table).select('*');
    
    // Apply filters
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        query = query.eq(key, filters[key]);
      }
    });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
};

const dbUpdate = async (table, column, value, updates) => {
  try {
    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq(column, value)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
};

const dbDelete = async (table, column, value) => {
  try {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq(column, value);
    
    if (error) throw error;
    return { success: true };
  } catch (error) {
    throw error;
  }
};

// Custom query functions for complex joins
const getPublicNotes = async () => {
  try {
    const { data: notes, error: notesError } = await supabase
      .from('notes')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false });
    
    if (notesError) throw notesError;
    if (!notes || notes.length === 0) return [];
    
    // Get unique user IDs
    const userIds = [...new Set(notes.map(note => note.user_id))];
    
    // Fetch users
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .in('id', userIds);
    
    if (usersError) throw usersError;
    
    // Create a map of users
    const userMap = {};
    (users || []).forEach(user => {
      userMap[user.id] = user;
    });
    
    // Combine notes with user data
    return notes.map(note => ({
      ...note,
      name: userMap[note.user_id]?.name,
      nationality: userMap[note.user_id]?.nationality,
      profile_picture: userMap[note.user_id]?.profile_picture
    }));
  } catch (error) {
    throw error;
  }
};

const getPrivateNotes = async (userId) => {
  try {
    const { data: notes, error: notesError } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .eq('is_public', false)
      .order('created_at', { ascending: false });
    
    if (notesError) throw notesError;
    if (!notes || notes.length === 0) return [];
    
    // Get user info
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .eq('id', userId)
      .single();
    
    if (userError) throw userError;
    
    // Combine notes with user data
    return notes.map(note => ({
      ...note,
      name: user?.name,
      nationality: user?.nationality,
      profile_picture: user?.profile_picture
    }));
  } catch (error) {
    throw error;
  }
};

const getChatMessages = async () => {
  try {
    const { data: messages, error: messagesError } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(100);
    
    if (messagesError) throw messagesError;
    if (!messages || messages.length === 0) return [];
    
    // Get unique user IDs
    const userIds = [...new Set(messages.map(msg => msg.user_id))];
    
    // Fetch users
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .in('id', userIds);
    
    if (usersError) throw usersError;
    
    // Create a map of users
    const userMap = {};
    (users || []).forEach(user => {
      userMap[user.id] = user;
    });
    
    // Combine messages with user data
    return messages.map(msg => ({
      ...msg,
      name: userMap[msg.user_id]?.name,
      nationality: userMap[msg.user_id]?.nationality,
      profile_picture: userMap[msg.user_id]?.profile_picture
    }));
  } catch (error) {
    throw error;
  }
};

const createNoteWithUser = async (noteData) => {
  try {
    const { data: note, error: noteError } = await supabase
      .from('notes')
      .insert(noteData)
      .select()
      .single();
    
    if (noteError) throw noteError;
    
    // Get user info
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .eq('id', note.user_id)
      .single();
    
    if (userError) {
      console.error('Error fetching user:', userError);
      // Return note without user info if user fetch fails
      return note;
    }
    
    return {
      ...note,
      name: user?.name,
      nationality: user?.nationality,
      profile_picture: user?.profile_picture
    };
  } catch (error) {
    throw error;
  }
};

const createChatMessageWithUser = async (messageData) => {
  try {
    const { data: message, error: messageError } = await supabase
      .from('chat_messages')
      .insert(messageData)
      .select()
      .single();
    
    if (messageError) throw messageError;
    
    // Get user info
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .eq('id', message.user_id)
      .single();
    
    if (userError) {
      console.error('Error fetching user:', userError);
      // Return message without user info if user fetch fails
      return message;
    }
    
    return {
      ...message,
      name: user?.name,
      nationality: user?.nationality,
      profile_picture: user?.profile_picture
    };
  } catch (error) {
    throw error;
  }
};

// Gallery helper functions
const getGalleryImages = async () => {
  try {
    const { data: images, error: imagesError } = await supabase
      .from('gallery')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (imagesError) throw imagesError;
    if (!images || images.length === 0) return [];
    
    // Get unique user IDs
    const userIds = [...new Set(images.map(img => img.user_id))];
    
    // Fetch users
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .in('id', userIds);
    
    if (usersError) throw usersError;
    
    // Create a map of users
    const userMap = {};
    (users || []).forEach(user => {
      userMap[user.id] = user;
    });
    
    // Combine images with user data
    return images.map(image => ({
      ...image,
      name: userMap[image.user_id]?.name,
      nationality: userMap[image.user_id]?.nationality,
      profile_picture: userMap[image.user_id]?.profile_picture
    }));
  } catch (error) {
    throw error;
  }
};

const createGalleryImageWithUser = async (imageData) => {
  try {
    const { data: image, error: imageError } = await supabase
      .from('gallery')
      .insert(imageData)
      .select()
      .single();
    
    if (imageError) throw imageError;
    
    // Get user info
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, name, nationality, profile_picture')
      .eq('id', image.user_id)
      .single();
    
    if (userError) {
      console.error('Error fetching user:', userError);
      // Return image without user info if user fetch fails
      return image;
    }
    
    return {
      ...image,
      name: user?.name,
      nationality: user?.nationality,
      profile_picture: user?.profile_picture
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  supabase,
  initializeDatabase,
  dbRun,
  dbGet,
  dbAll,
  dbUpdate,
  dbDelete,
  getPublicNotes,
  getPrivateNotes,
  getChatMessages,
  createNoteWithUser,
  createChatMessageWithUser,
  getGalleryImages,
  createGalleryImageWithUser
};
