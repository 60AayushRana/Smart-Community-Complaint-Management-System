import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { complaintService } from '../services/complaintService';
import ComplaintList from '../components/ComplaintList';
import StatsCard from '../components/StatsCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  PlusIcon, 
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  UserIcon
} from '@heroicons/react/24/outline';

function Dashboard() {
  const { currentUser } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ status: 'all', category: 'all' });
  const [sortBy, setSortBy] = useState('newest');
  const itemsPerPage = 5;

  // Fetch user complaints and stats
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch categories
        const categoriesData = await complaintService.getCategories();
        setCategories(categoriesData);
        
        // Fetch user complaints with pagination, search, filters, and sorting
        const complaintsData = await complaintService.getUserComplaints({
          page: currentPage,
          limit: itemsPerPage,
          search: searchTerm,
          status: filters.status !== 'all' ? filters.status : undefined,
          category: filters.category !== 'all' ? filters.category : undefined,
          sortBy,
        });
        
        setComplaints(complaintsData.complaints);
        setTotalPages(complaintsData.totalPages);
        
        // Fetch user stats
        const statsData = await complaintService.getUserStats();
        setStats(statsData);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [currentPage, searchTerm, filters, sortBy]);

  // Handle search
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to first page on new search
  };

  // Handle filter change
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Handle sort change
  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1); // Reset to first page on sort change
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4 md:mb-0">
          Welcome, {currentUser?.name || 'User'}!
        </h1>
        
        <Link
          to="/complaints/new"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
          New Complaint
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Complaints"
          value={stats.total}
          icon={<ClipboardDocumentListIcon className="h-6 w-6" />}
          loading={loading}
        />
        
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={<ExclamationTriangleIcon className="h-6 w-6" />}
          loading={loading}
          color="yellow"
        />
        
        <StatsCard
          title="In Progress"
          value={stats.inProgress}
          icon={<ClockIcon className="h-6 w-6" />}
          loading={loading}
          color="blue"
        />
        
        <StatsCard
          title="Resolved"
          value={stats.resolved}
          icon={<CheckCircleIcon className="h-6 w-6" />}
          loading={loading}
          color="green"
        />
      </div>

      {/* Recent Complaints */}
      <div className="bg-white shadow-sm rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Complaints</h2>
        
        {loading && complaints.length === 0 ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner text="Loading your complaints..." />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading complaints</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        ) : stats.total === 0 ? (
          <EmptyState
            title="No complaints yet"
            description="You haven't submitted any complaints yet. Click the button below to create your first complaint."
            icon={<ClipboardDocumentListIcon className="h-12 w-12 text-gray-400" />}
            primaryAction={{
              text: 'New Complaint',
              href: '/complaints/new',
            }}
          />
        ) : (
          <ComplaintList
            complaints={complaints}
            categories={categories}
            isLoading={loading && complaints.length > 0}
            error={error}
            onSearch={handleSearch}
            onFilter={handleFilterChange}
            onSort={handleSortChange}
            totalComplaints={stats.total}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>

      {/* Quick Links */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Links</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/complaints/new"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="flex-shrink-0 bg-primary/10 p-2 rounded-full">
              <PlusIcon className="h-6 w-6 text-primary" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900">New Complaint</h3>
              <p className="text-sm text-gray-500">Submit a new complaint</p>
            </div>
          </Link>
          
          <Link
            to="/complaints"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="flex-shrink-0 bg-blue-100 p-2 rounded-full">
              <ClipboardDocumentListIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900">All Complaints</h3>
              <p className="text-sm text-gray-500">View all your complaints</p>
            </div>
          </Link>
          
          <Link
            to="/profile"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="flex-shrink-0 bg-purple-100 p-2 rounded-full">
              <UserIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-900">Profile</h3>
              <p className="text-sm text-gray-500">Manage your profile</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;