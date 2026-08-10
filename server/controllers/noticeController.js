import { db } from '../config/db.js';
import { sendParentSmsAlert } from '../utils/notificationService.js';

export const getNotices = (req, res) => {
  try {
    const { targetRole } = req.query;
    let notices = db.getCollection('notices') || [];

    if (targetRole) {
      notices = notices.filter(n => n.targetRole === 'ALL' || n.targetRole.toUpperCase() === targetRole.toUpperCase());
    }

    notices.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    res.json({ notices });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch official announcements.' });
  }
};

export const createNotice = (req, res) => {
  try {
    const { title, content, category, targetRole } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const authorName = req.user?.name ? `${req.user.name} (${req.user.role})` : 'Administration';

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    const notice = db.insert('notices', {
      title,
      content,
      category: category || 'Official Announcement',
      targetRole: targetRole || 'ALL',
      date: todayStr,
      author: authorName
    });

    res.status(201).json({ message: 'Official announcement published successfully', notice });
  } catch (err) {
    res.status(500).json({ message: 'Failed to publish official announcement.' });
  }
};

export const deleteNotice = (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = db.deleteById('notices', id);

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Announcement not found.' });
    }

    res.json({ message: 'Announcement deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete announcement.' });
  }
};

export const clearAllNotices = (req, res) => {
  try {
    db.clearCollection('notices');
    res.json({ message: 'All official announcements cleared successfully.' });
  } catch (err) {
    console.error('Failed to clear notices:', err);
    res.status(500).json({ message: 'Failed to clear announcements.' });
  }
};

// Official Gateway Broadcast Controller for Admin & Principal
export const broadcastNoticeSMS = async (req, res) => {
  try {
    const { title, message } = req.body;

    const students = db.getCollection('students') || [];
    let count = 0;

    for (const s of students) {
      if (s.parentPhone) {
        await sendParentSmsAlert({
          parentPhone: s.parentPhone,
          studentName: s.name,
          rollNo: s.rollNo,
          message: `[OFFICIAL ANNOUNCEMENT - ${title}]: ${message}`,
          type: 'ANNOUNCEMENT'
        });
        count++;
      }
    }

    res.json({
      message: `Official School Gateway broadcast dispatched to ${count} parent phone numbers.`,
      dispatchedCount: count
    });
  } catch (err) {
    console.error('Broadcast error:', err);
    res.status(500).json({ message: 'Failed to send gateway broadcast.' });
  }
};

// Get & Update Gateway Config Settings
export const getGatewayConfig = (req, res) => {
  try {
    const settings = db.getCollection('settings');
    let gateway = settings.find(s => s.type === 'GATEWAY_CONFIG');

    if (!gateway) {
      gateway = {
        type: 'GATEWAY_CONFIG',
        provider: 'Twilio / WhatsApp Business Cloud API',
        senderHeader: 'EDUPILOT-OFFICIAL',
        officialPhone: '+1 800 555 EDUPILOT',
        privacyMasking: 'ENABLED (Personal Staff Numbers Masked 100%)',
        status: 'ACTIVE'
      };
      db.insert('settings', gateway);
    }

    res.json({ gateway });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch gateway configuration.' });
  }
};

export const updateGatewayConfig = (req, res) => {
  try {
    const { provider, senderHeader, officialPhone } = req.body;
    const settings = db.getCollection('settings');
    let gateway = settings.find(s => s.type === 'GATEWAY_CONFIG');

    if (gateway) {
      db.updateById('settings', gateway.id, {
        provider: provider || gateway.provider,
        senderHeader: senderHeader || gateway.senderHeader,
        officialPhone: officialPhone || gateway.officialPhone
      });
    } else {
      gateway = db.insert('settings', {
        type: 'GATEWAY_CONFIG',
        provider: provider || 'Twilio / WhatsApp Business Cloud API',
        senderHeader: senderHeader || 'EDUPILOT-OFFICIAL',
        officialPhone: officialPhone || '+1 800 555 EDUPILOT',
        privacyMasking: 'ENABLED (Personal Staff Numbers Masked 100%)',
        status: 'ACTIVE'
      });
    }

    res.json({ message: 'Official Gateway Configuration Updated Successfully', gateway });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update gateway configuration.' });
  }
};
