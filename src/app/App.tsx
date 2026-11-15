import { Routes, Route } from 'react-router-dom';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';

import { AppLayout } from './AppLayout';
import { PhotosListPage } from '../pages/PhotosListPage';
import { PhotoDetailsPage } from '../pages/PhotoDetailsPage';
import { PhotoUploadPage } from '../pages/PhotoUploadPage';
import { PhotoEditPage } from '../pages/PhotoEditPage';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { NotFoundPage } from '../pages/NotFoundPage';

import { AuthProvider } from '../features/auth/AuthContext';
import { ProtectedRoute } from '../features/auth/ProtectedRoute'; // <--- Импорт

export default function App() {
  return (
    <AuthProvider>
      <Notifications position="top-right" />
      <Routes>
        <Route element={<AppLayout />}>
          {/* Публичные маршруты */}
          <Route index element={<PhotosListPage />} />
          <Route path="photos/:id" element={<PhotoDetailsPage />} />
          <Route path="login" element={<LoginPage />} />

          {/* Защищенные маршруты (только для авторизованных) */}
          <Route element={<ProtectedRoute />}>
            <Route path="photos/upload" element={<PhotoUploadPage />} />
            <Route path="photos/:id/edit" element={<PhotoEditPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}