import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth-context';
import { Loader2, Eye, X, MessageSquare, Search, Star, CheckCircle, AlertCircle } from 'lucide-react';
import SidebarLayout from '../components/SidebarLayout';
import Footer from '../components/Footer';

export default function AdminPanel() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);

  if (!isAdmin) {
    return (
      <SidebarLayout sidebarPosition="left">
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">Unauthorized Access</h1>
            <p className="text-gray-600">You do not have permission to view this page.</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout sidebarPosition="left">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Admin Dashboard</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-gray-600">Admin panel functionality is currently being migrated to Firebase.</p>
          <div className="mt-4 p-4 bg-yellow-50 text-yellow-800 rounded-md">
            <p><strong>Note:</strong> Data migration from Supabase to Firestore is pending.</p>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}