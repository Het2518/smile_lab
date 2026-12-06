import { Researcher } from '../models/Researcher.js';
import { ResearchArea } from '../models/ResearchArea.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { NewsItem } from '../models/NewsItem.js';
import { EventItem } from '../models/EventItem.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Application } from '../models/Application.js';
import { Media } from '../models/Media.js';
import { AuditLog } from '../models/AuditLog.js';
import { sendSuccess } from '../utils/AppError.js';

export async function getDashboardOverview(_req, res, next) {
  try {
    const [
      totalResearchers,
      mtechStudents,
      facultyCount,
      totalResearchAreas,
      totalProjects,
      ongoingProjects,
      totalPublications,
      draftNews,
      publishedNews,
      totalEvents,
      unreadMessages,
      totalMessages,
      totalApplications,
      pendingApplications,
      mediaCount,
      recentAuditLogs,
      recentMessages,
      publicationsByCategory,
    ] = await Promise.all([
      Researcher.countDocuments(),
      Researcher.countDocuments({ category: 'mtech' }),
      Researcher.countDocuments({ category: 'faculty' }),
      ResearchArea.countDocuments(),
      Project.countDocuments(),
      Project.countDocuments({ status: 'ongoing' }),
      Publication.countDocuments(),
      NewsItem.countDocuments({ status: 'draft' }),
      NewsItem.countDocuments({ status: 'published' }),
      EventItem.countDocuments(),
      ContactMessage.countDocuments({ status: 'unread' }),
      ContactMessage.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Pending' }),
      Media.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
      Publication.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    sendSuccess(res, {
      counts: {
        totalResearchers,
        mtechStudents,
        facultyCount,
        totalResearchAreas,
        totalProjects,
        ongoingProjects,
        totalPublications,
        totalNews: draftNews + publishedNews,
        draftNews,
        publishedNews,
        totalEvents,
        unreadMessages,
        totalMessages,
        totalApplications,
        pendingApplications,
        mediaCount,
      },
      publicationsByCategory,
      recentAuditLogs,
      recentMessages,
    });
  } catch (err) {
    next(err);
  }
}
