import { useState, useEffect } from 'react';
import ComplaintCard from './ComplaintCard';
import SearchInput from './SearchInput';
import Pagination from './Pagination';
import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';
import { 
  FunnelIcon, 
  ArrowsUpDownIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

function ComplaintList({
  complaints = [],
  categories = [],
  onStatusChange,
  onAssign,
  onDelete,
  isLoading = false,
  error = null,
  onSearch,
  onFilter,
  onSort,
  totalComplaints = 0,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  itemsPerPage = 10,
  showFilters = true,
  className = '',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  // Handle search
  const handleSearch = (value) => {
    setSearchTerm(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  // Handle status filter change
  const handleStatusFilterChange = (e) => {
    const status = e.target.value;
    setStatusFilter(status);
    if (onFilter) {
      onFilter({ status, category: categoryFilter });
    }
  };

  // Handle category filter change
  const handleCategoryFilterChange = (e) => {
    const category = e.target.value;
    setCategoryFilter(category);
    if (onFilter) {
      onFilter({ status: statusFilter, category });
    }
  };

  // Handle sort change
  const handleSortChange = (e) => {
    const sort = e.target.value;
    setSortBy(sort);
    if (onSort) {
      onSort(sort);
    }
  };

  // Reset filters
  const resetFilters = () => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
    if (onFilter) {
      onFilter({ status: 'all', category: 'all' });
    }
    if (onSort) {
      onSort('newest');
    }
  };

  return (
    <div className={className}>
      {/* Search and Filters */}
      <div className="mb-6 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="w-full sm:w-1/2 md:w-1/3">
          <SearchInput
            placeholder="Search complaints..."
            value={searchTerm}
            onChange={handleSearch}
            onClear={() => handleSearch('')}
          />
        </div>
        
        {showFilters && (
          <div className="flex items-center space-x-2">
            <div className="relative">
              <button
                type="button"
                className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
              >
                <FunnelIcon className="-ml-0.5 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                Filters
              </button>
              
              {showFilterMenu && (
                <div className="absolute right-0 z-10 mt-2 w-72 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="p-4 space-y-4">
                    <div>
                      <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={handleStatusFilterChange}
                        className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-primary sm:text-sm sm:leading-6"
                      >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700">
                        Category
                      </label>
                      <select
                        id="category-filter"
                        value={categoryFilter}
                        onChange={handleCategoryFilterChange}
                        className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-primary sm:text-sm sm:leading-6"
                      >
                        <option value="all">All Categories</option>
                        {categories.map((category) => (
                          <option key={category.id || category} value={category.value || category}>
                            {category.label || category}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="sort-by" className="block text-sm font-medium text-gray-700">
                        Sort By
                      </label>
                      <select
                        id="sort-by"
                        value={sortBy}
                        onChange={handleSortChange}
                        className="mt-1 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-primary sm:text-sm sm:leading-6"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="priority-high">Highest Priority</option>
                        <option value="priority-low">Lowest Priority</option>
                        <option value="status">By Status</option>
                      </select>
                    </div>
                    
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        className="text-sm text-gray-500 hover:text-gray-700"
                        onClick={resetFilters}
                      >
                        Reset Filters
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="hidden sm:block">
              <select
                value={sortBy}
                onChange={handleSortChange}
                className="rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-primary sm:text-sm sm:leading-6"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority-high">Highest Priority</option>
                <option value="priority-low">Lowest Priority</option>
                <option value="status">By Status</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Complaints List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner text="Loading complaints..." />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 my-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationCircleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading complaints</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints found"
          description={searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' ? 
            "Try adjusting your search or filter criteria" : 
            "There are no complaints to display"}
          icon={<FunnelIcon className="h-12 w-12 text-gray-400" />}
        />
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onStatusChange={onStatusChange}
              onAssign={onAssign}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && complaints.length > 0 && totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            totalItems={totalComplaints}
            itemsPerPage={itemsPerPage}
          />
        </div>
      )}
    </div>
  );
}

export default ComplaintList;