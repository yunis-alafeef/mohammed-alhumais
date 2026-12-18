import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { SiteProvider } from './context/SiteContext';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { SocialPage } from './pages/SocialPage';
import { VideosPage } from './pages/VideosPage';
import { GalleryPage } from './pages/GalleryPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { ContactPage, GuestbookPage, InterestsPage, JourneyPage } from './pages/ExtraPages';
import { DigitalCardPage } from './pages/DigitalCardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <BrowserRouter>
          <Routes>
            {/* Standalone Admin Routes (independent from public chrome) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/*" element={<AdminDashboardPage />} />

            {/* Public Personal Website Routes */}
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
            <Route path="/social" element={<PublicLayout><SocialPage /></PublicLayout>} />
            <Route path="/videos" element={<PublicLayout><VideosPage /></PublicLayout>} />
            <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
            <Route path="/blog" element={<PublicLayout><BlogPage /></PublicLayout>} />
            <Route path="/blog/:slug" element={<PublicLayout><BlogPostPage /></PublicLayout>} />
            <Route path="/journey" element={<PublicLayout><JourneyPage /></PublicLayout>} />
            <Route path="/interests" element={<PublicLayout><InterestsPage /></PublicLayout>} />
            <Route path="/guestbook" element={<PublicLayout><GuestbookPage /></PublicLayout>} />
            <Route path="/card" element={<PublicLayout><DigitalCardPage /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteProvider>
    </MotionConfig>
  );
}
