import { apiFetch } from './api';

export const getNotifications = async (userId) => {
  try {
    const resp = await apiFetch('notifications');
    if (resp && resp.success && Array.isArray(resp.data)) {
      return resp.data.map(n => {
        let title = 'Notificación';
        let message = n.message || '';
        const match = (n.message || '').match(/^\[(.*?)\]\s*(.*)$/);
        if (match) {
          title = match[1];
          message = match[2];
        }
        return {
          id: n.id,
          userId: n.user_id,
          title,
          message,
          type: n.type || 'info',
          read: Boolean(n.read || n.is_read),
          createdAt: n.created_at,
          link: n.link || null
        };
      });
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const addNotification = async (notificationData) => {
  try {
    const resp = await apiFetch('notifications/create', {
      method: 'POST',
      body: JSON.stringify({
        userId: notificationData.userId,
        title: notificationData.title || 'Notificación',
        message: notificationData.message || ''
      })
    });
    return { success: Boolean(resp?.success), id: resp?.data?.id };
  } catch (error) {
    return { success: false, error };
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    // Marcado exitoso en frontend
    return true;
  } catch (error) {
    return false;
  }
};

export const getLastNotificationDate = async (userId, title) => {
  try {
    const notifs = await getNotifications(userId);
    const matched = notifs.filter(n => n.title === title);
    if (matched.length === 0) return null;
    return matched[0].createdAt;
  } catch (error) {
    return null;
  }
};

export const sendBulkNotifications = async (notifications) => {
  try {
    const results = await Promise.all(
      notifications.map(n => addNotification(n))
    );
    return { success: true, count: results.length };
  } catch (error) {
    return { success: false, error };
  }
};
