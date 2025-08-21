import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // TODO: Implement actual API calls
      const statsResponse = await fetch('/api/complaints/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const statsData = await statsResponse.json();

      const complaintsResponse = await fetch('/api/complaints/recent', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const complaintsData = await complaintsResponse.json();

      setStats(statsData);
      setRecentComplaints(complaintsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50';
      case 'in progress':
        return 'text-blue-600 bg-blue-50';
      case 'resolved':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Dashboard
          </h2>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <Link
            to="/complaints/new"
            className="btn-primary"
          >
            New Complaint
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <dt className="text-base font-normal text-gray-900">Total Complaints</dt>
          <dd className="mt-1 flex items-baseline justify-between md:block lg:flex">
            <div className="flex items-baseline text-2xl font-semibold text-primary">
              {stats.total}
            </div>
          </dd>
        </div>

        <div className="card">
          <dt className="text-base font-normal text-gray-900">Pending</dt>
          <dd className="mt-1 flex items-baseline justify-between md:block lg:flex">
            <div className="flex items-baseline text-2xl font-semibold text-yellow-600">
              {stats.pending}
            </div>
          </dd>
        </div>

        <div className="card">
          <dt className="text-base font-normal text-gray-900">In Progress</dt>
          <dd className="mt-1 flex items-baseline justify-between md:block lg:flex">
            <div className="flex items-baseline text-2xl font-semibold text-blue-600">
              {stats.inProgress}
            </div>
          </dd>
        </div>

        <div className="card">
          <dt className="text-base font-normal text-gray-900">Resolved</dt>
          <dd className="mt-1 flex items-baseline justify-between md:block lg:flex">
            <div className="flex items-baseline text-2xl font-semibold text-green-600">
              {stats.resolved}
            </div>
          </dd>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="card">
        <h3 className="text-base font-semibold leading-6 text-gray-900">Recent Complaints</h3>
        <div className="mt-6 flow-root">
          <ul className="-my-5 divide-y divide-gray-200">
            {recentComplaints.map((complaint) => (
              <li key={complaint.id} className="py-5">
                <div className="relative focus-within:ring-2 focus-within:ring-primary">
                  <h4 className="text-sm font-semibold text-gray-900">
                    <Link to={`/complaints/${complaint.id}`} className="hover:underline focus:outline-none">
                      {complaint.title}
                      <span className="absolute inset-0" aria-hidden="true" />
                    </Link>
                  </h4>
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">{complaint.description}</p>
                  <div className="mt-2 flex items-center gap-x-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${getStatusColor(
                        complaint.status
                      )}`}
                    >
                      {complaint.status}
                    </span>
                    <span className="text-sm text-gray-500">{complaint.category}</span>
                    <span className="text-sm text-gray-500">{new Date(complaint.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6">
          <Link
            to="/complaints"
            className="flex w-full items-center justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-primary shadow-sm ring-1 ring-inset ring-primary hover:bg-gray-50"
          >
            View all
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;