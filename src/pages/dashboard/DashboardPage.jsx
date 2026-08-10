import React, { useState, useEffect, useMemo } from 'react';
import Sidebar, { navItems as sidebarNavItems } from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import EmployeeStats from '../../components/employees/EmployeeStats';
import EmployeeFilterBar from '../../components/employees/EmployeeFilterBar';
import EmployeeTable from '../../components/employees/EmployeeTable';
import EmployeeModal from '../../components/employees/EmployeeModal';
import DeleteConfirmModal from '../../components/employees/DeleteConfirmModal';
import EmployeeViewModal from '../../components/employees/EmployeeViewModal';
import ProductPage from './ProductPage';
import PromoterPage from '../promoters/PromoterPage';
import { employeeService } from '../../services/employeeService';
import { UserPlus, AlertCircle, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('dashboardActiveTab') || sidebarNavItems[0]?.name || 'Employees';
  });
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const storedValue = localStorage.getItem('dashboardSidebarOpen');
    return storedValue === null ? true : storedValue === 'true';
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [searchMode, setSearchMode] = useState('ID'); // 'ID' | 'USERNAME' | 'EMAIL'
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('table');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null); // null = Create, object = Edit

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [employeeToView, setEmployeeToView] = useState(null);

  // Execute targeted backend API finding call
  const handleFindEmployee = async (mode = searchMode, term = searchTerm) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const q = term.trim();
      let data;

      if (!q) {
        // GET http://localhost:8080/api/employees/all
        data = await employeeService.getAllEmployees();
      } else if (mode === 'ID') {
        // GET http://localhost:8080/api/employees/id/{employeeId}
        try {
          const result = await employeeService.getEmployeeById(q);
          data = result ? [result] : [];
        } catch {
          data = await employeeService.getAllEmployees();
        }
      } else if (mode === 'USERNAME') {
        // GET http://localhost:8080/api/employees/{userName}
        try {
          const result = await employeeService.getEmployeeByUserName(q);
          data = result ? [result] : [];
        } catch {
          data = await employeeService.getAllEmployees();
        }
      } else if (mode === 'EMAIL') {
        // GET http://localhost:8080/api/employees/email/{email}
        try {
          const result = await employeeService.getEmployeeByEmail(q);
          data = result ? [result] : [];
        } catch {
          data = await employeeService.getAllEmployees();
        }
      }

      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch employee record:', err);
      try {
        const allData = await employeeService.getAllEmployees();
        setEmployees(Array.isArray(allData) ? allData : []);
      } catch {
        setErrorMsg(err.message || 'Unable to connect to employee backend service.');
        setEmployees([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Persist selected tab across refresh and load employee list
  useEffect(() => {
    localStorage.setItem('dashboardActiveTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('dashboardSidebarOpen', sidebarOpen);
  }, [sidebarOpen]);

  useEffect(() => {
    handleFindEmployee('ID', '');
  }, []);

  // Filtered employees list based on search and selected dropdowns (instant live filtering as user types)
  const filteredEmployees = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return employees.filter((emp) => {
      // Field specific search matching based on "Find Employee By:" selector
      let matchesSearch = true;
      if (query) {
        if (searchMode === 'USERNAME') {
          const uName = (emp.userName || emp.username || '').toLowerCase();
          matchesSearch = uName.includes(query);
        } else if (searchMode === 'EMAIL') {
          const mail = (emp.email || emp.emailId || '').toLowerCase();
          matchesSearch = mail.includes(query);
        } else if (searchMode === 'ID') {
          const idVal = (emp.employeeId || emp.id || '').toLowerCase();
          matchesSearch = idVal.includes(query);
        } else {
          const name = (emp.employeeName || '').toLowerCase();
          const uName = (emp.userName || emp.username || '').toLowerCase();
          const mail = (emp.email || emp.emailId || '').toLowerCase();
          const idVal = (emp.employeeId || emp.id || '').toLowerCase();
          matchesSearch = name.includes(query) || uName.includes(query) || mail.includes(query) || idVal.includes(query);
        }
      }

      // Role filter match
      const matchesRole = !roleFilter || emp.role === roleFilter;

      // Status filter match
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'ACTIVE' && (!emp.employeeStatus || emp.employeeStatus === 'ACTIVE')) ||
        emp.employeeStatus === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [employees, searchTerm, roleFilter, statusFilter, searchMode]);

  // Handle Add New Employee modal
  const handleOpenAddModal = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  // Handle Edit Employee modal
  const handleOpenEditModal = (emp) => {
    setSelectedEmployee(emp);
    setIsModalOpen(true);
  };

  // Handle Save / Update Form Submission
  const handleSaveEmployee = async (formData) => {
    setActionLoading(true);
    try {
      if (selectedEmployee) {
        // Update existing employee
        await employeeService.updateEmployee(formData.employeeId, formData);
      } else {
        // Create new employee
        await employeeService.createEmployee(formData);
      }
      setIsModalOpen(false);
      await handleFindEmployee(searchMode, searchTerm);
    } catch (err) {
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete Employee modal
  const handleOpenDeleteModal = (emp) => {
    setEmployeeToDelete(emp);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!employeeToDelete) return;
    setActionLoading(true);
    try {
      await employeeService.deleteEmployee(employeeToDelete.employeeId || employeeToDelete.id);
      setIsDeleteModalOpen(false);
      setEmployeeToDelete(null);
      await handleFindEmployee(searchMode, searchTerm);
    } catch (err) {
      alert(err.message || 'Failed to delete employee record.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle View Employee detail modal
  const handleOpenViewModal = (emp) => {
    setEmployeeToView(emp);
    setIsViewModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      {/* Sidebar Navigation */}
      <div className={`relative flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${sidebarOpen ? 'w-64' : 'w-0'} h-full`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Header */}
          <Header
            searchVal={searchTerm}
            setSearchVal={setSearchTerm}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />

          {/* Scrollable Content Body */}
          <main className="flex-1 overflow-y-auto p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
              <span>Admin</span>
              <span>&gt;</span>
              <span className="text-slate-700">Employee Directory</span>
            </div>

            {/* Page Heading & CTA Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Employee Directory
                </h1>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                  Manage workforce allocation, roles, and organizational performance across departments.
                </p>
              </div>

              <button
                onClick={handleOpenAddModal}
                className="px-5 py-2.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 self-start sm:self-auto active:scale-95"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Add New Employee</span>
              </button>
            </div>

            {/* Error Banner if API call fails */}
            {errorMsg && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  <div>
                    <span className="font-bold block">Backend Connection Error</span>
                    <span className="text-slate-600">{errorMsg}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleFindEmployee('ALL', '')}
                  className="px-3 py-1.5 bg-white border border-rose-200 text-rose-700 font-bold rounded-xl hover:bg-rose-100 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>Retry All</span>
                </button>
              </div>
            )}

            {/* Top 4 Stat Cards */}
            <EmployeeStats employees={employees} />

            {/* Filter & Control Bar */}
            <EmployeeFilterBar
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              searchMode={searchMode}
              setSearchMode={setSearchMode}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onClearFilters={() => {
                setRoleFilter('');
                setStatusFilter('');
                setSearchTerm('');
                setSearchMode('ID');
              }}
              showingCount={filteredEmployees.length}
              totalCount={employees.length}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />

            {/* Main Employee Table */}
            <EmployeeTable
              employees={filteredEmployees}
              loading={loading}
              onEdit={handleOpenEditModal}
              onDelete={handleOpenDeleteModal}
              onView={handleOpenViewModal}
            />
          </main>
        </div>
      </div>

      {/* Add / Edit Employee Modal */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveEmployee}
        employee={selectedEmployee}
        loading={actionLoading}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        employee={employeeToDelete}
        loading={actionLoading}
      />

      {/* View Detail Modal */}
      <EmployeeViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        employee={employeeToView}
      />
    </div>
  );
}
