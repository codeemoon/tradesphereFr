import { fetchApi } from './api';

export const employeeService = {
  // 1. Get all employees: GET http://localhost:8080/api/employees/all
  getAllEmployees: async () => {
    return await fetchApi('/employees/all');
  },

  // 2. Get by employee ID: GET http://localhost:8080/api/employees/id/{employeeId}
  getEmployeeById: async (employeeId) => {
    return await fetchApi(`/employees/id/${encodeURIComponent(employeeId)}`);
  },

  // 3. Get by user name: GET http://localhost:8080/api/employees/{userName}
  getEmployeeByUserName: async (userName) => {
    return await fetchApi(`/employees/${encodeURIComponent(userName)}`);
  },

  // 4. Get by email ID: GET http://localhost:8080/api/employees/email/{email}
  getEmployeeByEmail: async (email) => {
    return await fetchApi(`/employees/email/${encodeURIComponent(email)}`);
  },

  // Create new employee: POST http://localhost:8080/api/employees/create
  createEmployee: async (employeeData) => {
    return await fetchApi('/employees/create', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    });
  },

  // Update employee: PUT http://localhost:8080/api/employees/update/{employeeId}
  updateEmployee: async (employeeId, employeeData) => {
    return await fetchApi(`/employees/update/${encodeURIComponent(employeeId)}`, {
      method: 'PUT',
      body: JSON.stringify(employeeData),
    });
  },

  // Delete employee: DELETE http://localhost:8080/api/employees/del/{employeeId}
  deleteEmployee: async (employeeId) => {
    return await fetchApi(`/employees/del/${encodeURIComponent(employeeId)}`, {
      method: 'DELETE',
    });
  },
};

