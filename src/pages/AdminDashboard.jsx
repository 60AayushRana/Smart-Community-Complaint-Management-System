import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { userService } from '../services/userService';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ComplaintCard from '../components/ComplaintCard';
import StaffCard from '../components/StaffCard';
import SearchInput from '../components/SearchInput';
import Tabs from '../components/Tabs';
import EmptyState from '../components/EmptyState';
import {
  UsersIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  UserGroupIcon,
  UserPlusIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

function AdminDashboard() {
  // Stats state
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
    totalUsers: 0,
    totalStaff: 0
  });
  
  // Complaints state
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [complaintsError, setComplaintsError] = useState(null);
  
  // Staff state
  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState(null);
  const [staffSearch, setStaffSearch] = useState('');
  
  // Users state
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  
  // Loading and error states
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  
  // Active tab state
  const [activeTab, setActiveTab] = useState('complaints');

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(null);
        
        // Get complaint stats
        const complaintStats = await complaintService.getStats();
        
        // Get user stats
        const userStats = await userService.getUserStats();
        
        setStats({
          totalComplaints: complaintStats.total || 0,
          pendingComplaints: complaintStats.pending || 0,
          inProgressComplaints: complaintStats.inProgress || 0,
          resolvedComplaints: complaintStats.resolved || 0,
          totalUsers: userStats.totalUsers || 0,
          totalStaff: userStats.totalStaff || 0
        });
      } catch (err) {
        setStatsError(err.message || 'Failed to load dashboard statistics');
      } finally {
        setStatsLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  // Fetch recent complaints
  useEffect(() => {
    const fetchRecentComplaints = async () => {
      try {
        setComplaintsLoading(true);
        setComplaintsError(null);
        
        const data = await complaintService.getComplaints({
          page: 1,
          limit: 5,
          sortBy: 'createdAt',
          sortOrder: 'desc'
        });
        
        setRecentComplaints(data.complaints || []);
      } catch (err) {
        setComplaintsError(err.message || 'Failed to load recent complaints');
      } finally {
        setComplaintsLoading(false);
      }
    };
    
    fetchRecentComplaints();
  }, []);

  // Fetch staff members
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setStaffLoading(true);
        setStaffError(null);
        
        const data = await userService.getStaff();
        setStaff(data || []);
      } catch (err) {
        setStaffError(err.message || 'Failed to load staff members');
      } finally {
        setStaffLoading(false);
      }
    };
    
    if (activeTab === 'staff') {
      fetchStaff();
    }
  }, [activeTab]);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setUsersLoading(true);
        setUsersError(null);
        
        const data = await userService.getUsers();
        setUsers(data || []);
      } catch (err) {
        setUsersError(err.message || 'Failed to load users');
      } finally {
        setUsersLoading(false);
      }
    };
    
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  // Filter staff based on search
  const filteredStaff = staff.filter(staffMember => {
    const searchLower = staffSearch.toLowerCase();
    return (
      staffMember.name.toLowerCase().includes(searchLower) ||
      staffMember.email.toLowerCase().includes(searchLower) ||
      (staffMember.department && staffMember.department.toLowerCase().includes(searchLower))
    );
  });

  // Filter users based on search
  const filteredUsers = users.filter(user => {
    const searchLower = userSearch.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      user.role.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-gray-500">
          Overview of system statistics and management tools
        </p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Total Complaints"
          value={stats.totalComplaints}
          icon={<ClipboardDocumentListIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
        />
        
        <StatsCard
          title="Pending Complaints"
          value={stats.pendingComplaints}
          icon={<ExclamationTriangleIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="warning"
        />
        
        <StatsCard
          title="In Progress"
          value={stats.inProgressComplaints}
          icon={<ClipboardDocumentListIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="info"
        />
        
        <StatsCard
          title="Resolved Complaints"
          value={stats.resolvedComplaints}
          icon={<ClipboardDocumentCheckIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="success"
        />
        
        <StatsCard
          title="Total Users"
          value={stats.totalUsers}
          icon={<UsersIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
        />
        
        <StatsCard
          title="Staff Members"
          value={stats.totalStaff}
          icon={<UserGroupIcon className="h-6 w-6" />}
          loading={statsLoading}
          error={statsError}
          color="info"
        />
      </div>
      
      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            to="/complaints/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PlusIcon className="-ml-1 mr-2 h-4 w-4" />
            New Complaint
          </Link>
          
          <Link
            to="/admin/staff/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <UserPlusIcon className="-ml-1 mr-2 h-4 w-4" />
            Add Staff Member
          </Link>
          
          <Link
            to="/admin/reports"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <ChartBarIcon className="-ml-1 mr-2 h-4 w-4" />
            View Reports
          </Link>
        </div>
      </div>
      
      {/* Tabs for Complaints, Staff, and Users */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Tabs
          tabs={[
            { id: 'complaints', label: 'Recent Complaints' },
            { id: 'staff', label: 'Staff Management' },
            { id: 'users', label: 'User Management' }
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="underline"
        />
        
        <div className="p-4">
          {/* Recent Complaints Tab */}
          {activeTab === 'complaints' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Recent Complaints</h3>
                <Link
                  to="/complaints"
                  className="text-sm font-medium text-blue-600 hover:text-blue-500"
                >
                  View All
                </Link>
              </div>
              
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
              ) : recentComplaints.length === 0 ? (
                <EmptyState
                  title="No complaints yet"
                  description="There are no complaints in the system yet."
                  icon={<ClipboardDocumentListIcon className="h-12 w-12" />}
                  action={{
                    label: 'Create Complaint',
                    href: '/complaints/new'
                  }}
                />
              ) : (
                <div className="space-y-4">
                  {recentComplaints.map(complaint => (
                    <ComplaintCard
                      key={complaint.id}
                      complaint={complaint}
                      showActions={true}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Staff Management Tab */}
          {activeTab === 'staff' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Staff Management</h3>
                <Link
                  to="/admin/staff/new"
                  className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <UserPlusIcon className="-ml-1 mr-1 h-4 w-4" />
                  Add Staff
                </Link>
              </div>
              
              <div className="mb-4">
                <SearchInput
                  placeholder="Search staff by name, email, or department"
                  value={staffSearch}
                  onChange={setStaffSearch}
                />
              </div>
              
              {staffLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner text="Loading staff members..." />
                </div>
              ) : staffError ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error loading staff</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{staffError}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : filteredStaff.length === 0 ? (
                staffSearch ? (
                  <EmptyState
                    title="No matching staff"
                    description={`No staff members match "${staffSearch}"`}
                    icon={<UserGroupIcon className="h-12 w-12" />}
                  />
                ) : (
                  <EmptyState
                    title="No staff members"
                    description="There are no staff members in the system yet."
                    icon={<UserGroupIcon className="h-12 w-12" />}
                    action={{
                      label: 'Add Staff Member',
                      href: '/admin/staff/new'
                    }}
                  />
                )
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredStaff.map(staffMember => (
                    <StaffCard
                      key={staffMember.id}
                      staff={staffMember}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* User Management Tab */}
          {activeTab === 'users' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">User Management</h3>
                <Link
                  to="/admin/users/new"
                  className="inline-flex items-center px-3 py-1.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <UserPlusIcon className="-ml-1 mr-1 h-4 w-4" />
                  Add User
                </Link>
              </div>
              
              <div className="mb-4">
                <SearchInput
                  placeholder="Search users by name, email, or role"
                  value={userSearch}
                  onChange={setUserSearch}
                />
              </div>
              
              {usersLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner text="Loading users..." />
                </div>
              ) : usersError ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error loading users</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{usersError}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : filteredUsers.length === 0 ? (
                userSearch ? (
                  <EmptyState
                    title="No matching users"
                    description={`No users match "${userSearch}"`}
                    icon={<UsersIcon className="h-12 w-12" />}
                  />
                ) : (
                  <EmptyState
                    title="No users"
                    description="There are no users in the system yet."
                    icon={<UsersIcon className="h-12 w-12" />}
                    action={{
                      label: 'Add User',
                      href: '/admin/users/new'
                    }}
                  />
                )
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredUsers.map(user => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-gray-100 rounded-full">
                                <UserCircleIcon className="h-6 w-6 text-gray-400" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                <div className="text-sm text-gray-500">ID: {user.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{user.email}</div>
                            {user.phone && (
                              <div className="text-sm text-gray-500">{user.phone}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {user.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Link
                              to={`/admin/users/${user.id}`}
                              className="text-indigo-600 hover:text-indigo-900 mr-4"
                            >
                              View
                            </Link>
                            <Link
                              to={`/admin/users/${user.id}/edit`}
                              className="text-blue-600 hover:text-blue-900 mr-4"
                            >
                              Edit
                            </Link>
                            <button
                              className="text-red-600 hover:text-red-900"
                              onClick={() => {
                                // Handle delete user
                                if (window.confirm(`Are you sure you want to delete user ${user.name}?`)) {
                                  userService.deleteUser(user.id)
                                    .then(() => {
                                      setUsers(users.filter(u => u.id !== user.id));
                                    })
                                    .catch(err => {
                                      alert(`Failed to delete user: ${err.message}`);
                                    });
                                }
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

// Import UserCircleIcon
import { UserCircleIcon } from '@heroicons/react/24/outline';