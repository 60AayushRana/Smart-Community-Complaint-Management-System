import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import ComplaintList from '../components/ComplaintList';
import LoadingSpinner from '../components/LoadingSpinner';
import { PlusIcon } from '@heroicons/react/24/outline';

function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ status: 'all', category: 'all' });
  const [sortBy, setSortBy] = useState('newest');
  const itemsPerPage = 10;

  // Fetch complaints and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch categories
        const categoriesData = await complaintService.getCategories();
        setCategories(categoriesData);
        
        // Fetch complaints with pagination, search, filters, and sorting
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
        setTotalComplaints(complaintsData.total);
      } catch (err) {
        setError(err.message || 'Failed to load complaints');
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
          Your Complaints
        </h1>
        
        <Link
          to="/complaints/new"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
          New Complaint
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        {loading && complaints.length === 0 ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner text="Loading complaints..." />
          </div>
        ) : (
          <ComplaintList
            complaints={complaints}
            categories={categories}
            isLoading={loading && complaints.length > 0}
            error={error}
            onSearch={handleSearch}
            onFilter={handleFilterChange}
            onSort={handleSortChange}
            totalComplaints={totalComplaints}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>
    </div>
  );
}

export default Complaints;