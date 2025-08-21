import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  UserPlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowPathIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [unassignedComplaints, setUnassignedComplaints] = useState([]);
  const [selectedComplaints, setSelectedComplaints] = useState([]);
  const [staffWorkload, setStaffWorkload] = useState({});

  const itemsPerPage = 10;

  useEffect(() => {
    fetchStaff();
    fetchStaffWorkload();
  }, [currentPage, departmentFilter, sortBy]);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      // TODO: Implement actual API call
      const response = await fetch(
        `/api/admin/staff?page=${currentPage}&limit=${itemsPerPage}&department=${departmentFilter}&sort=${sortBy}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch staff');
      }

      const data = await response.json();
      setStaff(data.staff);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffWorkload = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch('/api/admin/staff/workload', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch staff workload');
      }

      const data = await response.json();
      setStaffWorkload(data.workload);
    } catch (err) {
      console.error('Error fetching staff workload:', err);
    }
  };

  const fetchUnassignedComplaints = async () => {
    try {
      // TODO: Implement actual API call
      const response = await fetch('/api/admin/complaints/unassigned', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch unassigned complaints');
      }

      const data = await response.json();
      setUnassignedComplaints(data.complaints);
    } catch (err) {
      console.error('Error fetching unassigned complaints:', err);
      alert('Failed to fetch unassigned complaints: ' + err.message);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStaff();
  };

  const handleAssignComplaints = (staffMember) => {
    setSelectedStaff(staffMember);
    setSelectedComplaints([]);
    fetchUnassignedComplaints();
    setIsAssignModalOpen(true);
  };

  const handleComplaintSelection = (complaintId) => {
    setSelectedComplaints((prev) => {
      if (prev.includes(complaintId)) {
        return prev.filter((id) => id !== complaintId);
      } else {
        return [...prev, complaintId];
      }
    });
  };

  const handleAssignSubmit = async () => {
    if (selectedComplaints.length === 0) {
      alert('Please select at least one complaint to assign');
      return;
    }

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/staff/${selectedStaff.id}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ complaintIds: selectedComplaints }),
      });

      if (!response.ok) {
        throw new Error('Failed to assign complaints');
      }

      // Close modal and refresh data
      setIsAssignModalOpen(false);
      fetchStaff();
      fetchStaffWorkload();
      alert(`Successfully assigned ${selectedComplaints.length} complaint(s) to ${selectedStaff.name}`);
    } catch (err) {
      console.error('Error assigning complaints:', err);
      alert('Failed to assign complaints: ' + err.message);
    }
  };

  const handleReassignAll = async (staffId) => {
    if (!window.confirm('Are you sure you want to reassign all complaints from this staff member? This will mark all their assigned complaints as unassigned.')) {
      return;
    }

    try {
      // TODO: Implement actual API call
      const response = await fetch(`/api/admin/staff/${staffId}/reassign-all`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to reassign complaints');
      }

      // Refresh data
      fetchStaff();
      fetchStaffWorkload();
      alert('Successfully reassigned all complaints');
    } catch (err) {
      console.error('Error reassigning complaints:', err);
      alert('Failed to reassign complaints: ' + err.message);
    }
  };

  const getWorkloadColor = (count) => {
    if (count <= 3) return 'bg-green-500';
    if (count <= 7) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const filteredStaff = staff.filter((staffMember) => {
    return (
      staffMember.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staffMember.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staffMember.department.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  if (loading && staff.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error && staff.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-red-600">Error</h2>
        <p className="mt-2 text-gray-600">{error}</p>
        <button onClick={fetchStaff} className="mt-4 btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Staff Management
          </h2>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <button
            type="button"
            onClick={() => window.location.href = '/admin/users'}
            className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <UserPlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
            Manage Users
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mt-6 bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row sm:items-center">
            <div className="relative rounded-md shadow-sm w-full sm:max-w-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              </div>
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Search staff"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="mt-3 sm:mt-0 sm:ml-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                id="department-filter"
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                <option value="maintenance">Maintenance</option>
                <option value="security">Security</option>
                <option value="sanitation">Sanitation</option>
                <option value="administration">Administration</option>
              </select>
              <select
                id="sort-by"
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Name</option>
                <option value="email">Email</option>
                <option value="department">Department</option>
                <option value="workload">Workload</option>
              </select>
            </div>
            <button
              type="submit"
              className="mt-3 sm:mt-0 sm:ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              Search
            </button>
          </form>
        </div>

        {/* Staff Workload Overview */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <ChartBarIcon className="h-5 w-5 mr-2 text-gray-500" />
            Staff Workload Overview
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(staffWorkload).length > 0 ? (
              Object.entries(staffWorkload).map(([department, count]) => (
                <div key={department} className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className={`h-10 w-10 rounded-md flex items-center justify-center ${department === 'maintenance' ? 'bg-blue-500' : department === 'security' ? 'bg-red-500' : department === 'sanitation' ? 'bg-green-500' : 'bg-purple-500'} text-white`}>
                          {department.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate capitalize">
                            {department}
                          </dt>
                          <dd>
                            <div className="text-lg font-medium text-gray-900">{count} staff</div>
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-4 text-gray-500">
                No workload data available
              </div>
            )}
          </div>
        </div>

        {/* Staff Table */}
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
                  Department
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Workload
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                    No staff found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staffMember) => (
                  <tr key={staffMember.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {staffMember.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {staffMember.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="inline-flex rounded-full px-2 text-xs font-semibold leading-5 bg-blue-100 text-blue-800">
                        {staffMember.department.charAt(0).toUpperCase() + staffMember.department.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <div className="mr-2">
                          <span className="font-medium">{staffMember.activeComplaints || 0}</span> active
                        </div>
                        <div className="w-24 bg-gray-200 rounded-full h-2.5">
                          <div
                            className={`h-2.5 rounded-full ${getWorkloadColor(staffMember.activeComplaints || 0)}`}
                            style={{ width: `${Math.min(((staffMember.activeComplaints || 0) / 10) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleAssignComplaints(staffMember)}
                        className="text-primary hover:text-primary/90 mr-4"
                      >
                        Assign Complaints
                      </button>
                      <button
                        onClick={() => handleReassignAll(staffMember.id)}
                        className="text-red-600 hover:text-red-900"
                        disabled={!staffMember.activeComplaints}
                      >
                        <ArrowPathIcon className="h-5 w-5 inline mr-1" aria-hidden="true" />
                        Reassign All
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, staff.length)}
                </span>{' '}
                of <span className="font-medium">{staff.length}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Previous</span>
                  <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`relative inline-flex items-center px-4 py-2 border ${currentPage === page
                      ? 'z-10 bg-primary border-primary text-white'
                      : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-50'
                      } text-sm font-medium`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Next</span>
                  <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Assign Complaints Modal */}
      {isAssignModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Assign Complaints to {selectedStaff?.name}
                    </h3>
                    <div className="mt-4">
                      {unassignedComplaints.length === 0 ? (
                        <p className="text-sm text-gray-500">No unassigned complaints available.</p>
                      ) : (
                        <div className="max-h-60 overflow-y-auto">
                          <ul className="divide-y divide-gray-200">
                            {unassignedComplaints.map((complaint) => (
                              <li key={complaint.id} className="py-3">
                                <div className="flex items-center">
                                  <input
                                    type="checkbox"
                                    id={`complaint-${complaint.id}`}
                                    checked={selectedComplaints.includes(complaint.id)}
                                    onChange={() => handleComplaintSelection(complaint.id)}
                                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                                  />
                                  <label
                                    htmlFor={`complaint-${complaint.id}`}
                                    className="ml-3 block text-sm font-medium text-gray-700 cursor-pointer"
                                  >
                                    <div className="font-medium">{complaint.title}</div>
                                    <div className="text-xs text-gray-500">
                                      Category: {complaint.category} | Priority: {complaint.priority} | ID: {complaint.id}
                                    </div>
                                  </label>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleAssignSubmit}
                  disabled={unassignedComplaints.length === 0 || selectedComplaints.length === 0}
                >
                  Assign
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setIsAssignModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffManagement;