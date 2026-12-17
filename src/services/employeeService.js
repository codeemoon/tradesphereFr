import { fetchApi } from './api';

const mapUserToEmployee = (emp) => {
  if (!emp) return null;
  return {
    ...emp,
    employeeId: emp.id,
    employeeName: emp.fullName || emp.userName || 'Unnamed Employee',
  };
};

export const employeeService = {
  // 1. Get all employees: GET /api/users
  getAllEmployees: async () => {
    try {
      const list = await fetchApi('/users');
      if (!Array.isArray(list)) return [];
      return list.map(mapUserToEmployee);
    } catch {
      return [];
    }
  },

  getActiveEmployees: async () => {
    const list = await fetchApi('/users?status=ACTIVE&limit=500');
    if (!Array.isArray(list)) {
      throw new Error('The user list response was not valid.');
    }
    return list.map(mapUserToEmployee);
  },

  // 2. Get by employee ID: GET /api/users/{userId}
  getEmployeeById: async (employeeId) => {
    try {
      const result = await fetchApi(`/users/${encodeURIComponent(employeeId)}`);
      return mapUserToEmployee(result);
    } catch {
      return null;
    }
  },

  // 3. Get by user name: GET /api/users?keyword={userName}
  getEmployeeByUserName: async (userName) => {
    try {
      const list = await fetchApi(`/users?keyword=${encodeURIComponent(userName)}`);
      if (!Array.isArray(list) || list.length === 0) return null;
      return mapUserToEmployee(list[0]);
    } catch {
      return null;
    }
  },

  // 4. Get by email ID: GET /api/users?keyword={email}
  getEmployeeByEmail: async (email) => {
    try {
      const list = await fetchApi(`/users?keyword=${encodeURIComponent(email)}`);
      if (!Array.isArray(list) || list.length === 0) return null;
      return mapUserToEmployee(list[0]);
    } catch {
      return null;
    }
  },

  // Create new employee: POST /api/users/create
  createEmployee: async (employeeData) => {
    return await fetchApi('/users/create', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    });
  },

  // Update employee: PUT /api/users/{userId}
  updateEmployee: async (employeeId, employeeData) => {
    return await fetchApi(`/users/${encodeURIComponent(employeeId)}`, {
      method: 'PUT',
      body: JSON.stringify(employeeData),
    });
  },

  // Delete employee: PATCH /api/users/{userId}/status
  deleteEmployee: async (employeeId) => {
    return await fetchApi(`/users/${encodeURIComponent(employeeId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'DEACTIVATED', statusReason: 'Deactivated via dashboard' }),
    });
  },

  // Get my team: GET /api/users/team
  getMyTeam: async () => {
    const list = await fetchApi('/users/team');
    if (!Array.isArray(list)) return [];
    return list.map(mapUserToEmployee);
  },

  // Get full team hierarchy: GET /api/users/team/hierarchy
  getMyTeamHierarchy: async () => {
    const list = await fetchApi('/users/team/hierarchy');
    if (!Array.isArray(list)) return [];
    return list.map(mapUserToEmployee);
  },

  // Update user status: PATCH /api/users/{userId}/status
  updateUserStatus: async (userId, status, remarks) => {
    return await fetchApi(`/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks }),
    });
  },
};

