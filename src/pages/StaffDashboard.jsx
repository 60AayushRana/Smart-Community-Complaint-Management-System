import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { userService } from '../services/userService';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ComplaintCard from '../components/ComplaintCard';
import SearchInput from '../components/SearchInput';
import Tabs from '../components/Tabs';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import {
  ClipboardDocumentCheckIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  UserIcon,
  BellIcon
} from '@heroicons/react/24/outline';

function StaffDashboard() {
  // Stats state
  const [stats, setStats] = useState({
    totalAssigned: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0
  });
  
  // Staff profile state
  const [staffProfile, setStaffProfile] = useState(null);
  
  // Complaints state
  const [complaints, setComplaints] = useState([]);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Loading and error states
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [complaintsError, setComplaintsError] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  // Fetch staff profile
  useEffect(() => {
    const fetchStaffProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError(null);
        
        const userData = await userService.getCurrentUser();
        setStaffProfile(userData);
      } catch (err) {
        setProfileError(err.message || 'Failed to load staff profile');
      } finally {
        setProfileLoading(false);
      }
    };
    
    fetchStaffProfile();
  }, []);

  // Fetch staff stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(null);
        
        // Get staff-specific stats
        const staffStats = await userService.getStaffWorkload();
        
        setStats({
          totalAssigned: staffStats.total || 0,
          pendingComplaints: staffStats.pending || 0,
          inProgressComplaints: staffStats.inProgress || 0,
          resolvedComplaints: staffStats.resolved || 0
        });
      } catch (err) {
        setStatsError(err.message || 'Failed to load dashboard statistics');
      } finally {
        setStatsLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  // Fetch assigned complaints
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setComplaintsLoading(true);
        setComplaintsError(null);
        
        // Build query parameters
        const params = {
          page: currentPage,
          limit: itemsPerPage,
          assignedTo: 'me', // Special parameter to get complaints assigned to current staff
          sortBy: 'createdAt',
          sortOrder: 'desc'
        };
        
        // Add search query if present
        if (searchQuery) {
          params.search = searchQuery;
        }
        
        // Add status filter if not 'all'
        if (statusFilter !== 'all') {
          params.status = statusFilter;
        }
        
        const data = await complaintService.getComplaints(params);
        
        setComplaints(data.complaints || []);
        setTotalComplaints(data.total || 0);
      } catch (err) {
        setComplaintsError(err.message || 'Failed to load assigned complaints');
      } finally {
        setComplaintsLoading(false);
      }
    };
    
    fetchComplaints();
  }, [currentPage, itemsPerPage, searchQuery, statusFilter]);

  // Handle search input change with debounce
  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on new search
  };

  // Handle status filter change
  const handleStatusChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Staff Profile Section */}
      <div className="mb-8">
        {profileLoading ? (
          <div className="flex justify-center py-4">
            <LoadingSpinner size="md" text="Loading profile..." />
          </div>
        ) : profileError ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading profile</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{profileError}</p>
                </div>
              </div>
            </div>
          </div>
        ) : staffProfile && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center">
                <UserIcon className="h-10 w-10 text-gray-400 bg-gray-100 rounded-full p-2" />
                <div className="ml-4">
                  <h1 className="text-xl font-bold text-gray-900">{staffProfile.name}</h1>
                  <p className="text-sm text-gray-500">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Staff
                    </span>
                    {staffProfile.department && (
                      <span className="ml-2">{staffProfile.department}</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Assigned"
          value={stats.totalAssigned}
          icon={<ClipboardDocumentListIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
        />
        
        <StatsCard
          title="Pending"
          value={stats.pendingComplaints}
          icon={<ExclamationTriangleIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="warning"
        />
        
        <StatsCard
          title="In Progress"
          value={stats.inProgressComplaints}
          icon={<ClockIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="info"
        />
        
        <StatsCard
          title="Resolved"
          value={stats.resolvedComplaints}
          icon={<CheckCircleIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="success"
        />
      </div>
      
      {/* Assigned Complaints Section */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Assigned Complaints</h2>
        </div>
        
        {/* Filters and Search */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="w-full md:w-1/3">
              <SearchInput
                placeholder="Search complaints..."
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            
            <div>
              <Tabs
                tabs={[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'in-progress', label: 'In Progress' },
                  { id: 'resolved', label: 'Resolved' }
                ]}
                activeTab={statusFilter}
                onChange={handleStatusChange}
                variant="pills"
                size="sm"
              />
            </div>
          </div>
        </div>
        
        {/* Complaints List */}
        <div className="p-4">
          {complaintsLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner text="Loading complaints..." />
            </div>
          ) : complaintsError ? (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error loading complaints</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{complaintsError}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : complaints.length === 0 ? (
            <EmptyState
              title="No complaints assigned"
              description={searchQuery ? `No complaints match "${searchQuery}"` : `You don't have any ${statusFilter !== 'all' ? statusFilter : ''} complaints assigned to you.`}
              icon={<ClipboardDocumentListIcon className="h-12 w-12" />}
            />
          ) : (
            <div>
              <div className="space-y-4">
                {complaints.map(complaint => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    showActions={true}
                  />
                ))}
              </div>
              
              {/* Pagination */}
              {totalComplaints > itemsPerPage && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(totalComplaints / itemsPerPage)}
                    onPageChange={handlePageChange}
                    totalItems={totalComplaints}
                    itemsPerPage={itemsPerPage}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Links */}
      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/complaints"
            className="bg-white rounded-lg shadow overflow-hidden hover:bg-gray-50 transition-colors duration-200"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <ClipboardDocumentListIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">All Complaints</h4>
                  <p className="text-sm text-gray-500">View all complaints in the system</p>
                </div>
              </div>
            </div>
          </Link>
          
          <Link
            to="/profile"
            className="bg-white rounded-lg shadow overflow-hidden hover:bg-gray-50 transition-colors duration-200"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                  <UserIcon className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">My Profile</h4>
                  <p className="text-sm text-gray-500">Update your profile information</p>
                </div>
              </div>
            </div>
          </Link>
          
          <Link
            to="/notifications"
            className="bg-white rounded-lg shadow overflow-hidden hover:bg-gray-50 transition-colors duration-200"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                  <BellIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-medium text-gray-900">Notifications</h4>
                  <p className="text-sm text-gray-500">View your notifications</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;