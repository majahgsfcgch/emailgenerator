/**
 * Email System Utilities
 * Optimized utility functions for better performance and maintainability
 */

// Constants for better performance and maintainability
export const EMAIL_DOMAIN = '@jkuat.ac.ke';
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const STUDENT_STATUS = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  INACTIVE: 'Inactive'
};

export const ENDPOINTS = {
  EXCEL_DATA: `${API_BASE_URL}/excel`,
  BULK_EMAIL: `${API_BASE_URL}/email/bulk`
};

/**
 * Generates email address from student name
 * @param {string} firstName - Student's first name
 * @param {string} lastName - Student's last name
 * @returns {string} Generated email address
 */
export const generateEmailAddress = (firstName, lastName) => {
  if (!firstName || !lastName) {
    return '';
  }
  
  const cleanFirstName = firstName.trim().toLowerCase().replace(/[^a-z]/g, '');
  const cleanLastName = lastName.trim().toLowerCase().replace(/[^a-z]/g, '');
  
  return `${cleanFirstName}.${cleanLastName}${EMAIL_DOMAIN}`;
};

/**
 * Generates username from student name
 * @param {string} firstName - Student's first name
 * @param {string} lastName - Student's last name
 * @returns {string} Generated username
 */
export const generateUsername = (firstName, lastName) => {
  if (!firstName || !lastName) {
    return '';
  }
  
  const cleanFirstName = firstName.trim().toLowerCase().replace(/[^a-z]/g, '');
  const cleanLastName = lastName.trim().toLowerCase().replace(/[^a-z]/g, '');
  
  return `${cleanFirstName}.${cleanLastName}`;
};

/**
 * Processes student data for email generation
 * @param {Array} students - Array of student objects
 * @returns {Array} Processed student data with emails and usernames
 */
export const processStudentData = (students) => {
  if (!Array.isArray(students)) {
    return [];
  }
  
  return students.map(student => {
    const email = generateEmailAddress(student.FirstName, student.LastName);
    const username = generateUsername(student.FirstName, student.LastName);
    
    return {
      ...student,
      Email: email,
      username: username,
      generatedEmail: email
    };
  });
};

/**
 * Prepares bulk email data for API request
 * @param {Array} students - Array of processed student objects
 * @returns {Array} Bulk email data for API
 */
export const prepareBulkEmailData = (students) => {
  if (!Array.isArray(students)) {
    return [];
  }
  
  return students
    .filter(student => student.Email && student.AdmissionNumber)
    .map(student => ({
      username: student.username || generateUsername(student.FirstName, student.LastName),
      admissionNumber: student.AdmissionNumber,
      email: student.Email
    }));
};

/**
 * Validates student data
 * @param {Object} student - Student object
 * @returns {Object} Validation result
 */
export const validateStudentData = (student) => {
  const errors = [];
  
  if (!student.FirstName?.trim()) {
    errors.push('First name is required');
  }
  
  if (!student.LastName?.trim()) {
    errors.push('Last name is required');
  }
  
  if (!student.AdmissionNumber?.toString()?.trim()) {
    errors.push('Admission number is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Filters students based on search term and status
 * @param {Array} students - Array of student objects
 * @param {string} searchTerm - Search term
 * @param {string} statusFilter - Status filter
 * @returns {Array} Filtered student data
 */
export const filterStudents = (students, searchTerm = '', statusFilter = 'all') => {
  if (!Array.isArray(students)) {
    return [];
  }
  
  return students.filter(student => {
    // Search filter
    const matchesSearch = !searchTerm || [
      student.FirstName?.toLowerCase(),
      student.LastName?.toLowerCase(),
      student.AdmissionNumber?.toString(),
      student.Email?.toLowerCase()
    ].some(field => field?.includes(searchTerm.toLowerCase()));
    
    // Status filter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && student.Status === STUDENT_STATUS.ACTIVE) ||
      (statusFilter === 'pending' && student.Status === STUDENT_STATUS.PENDING) ||
      (statusFilter === 'inactive' && student.Status === STUDENT_STATUS.INACTIVE);
    
    return matchesSearch && matchesStatus;
  });
};

/**
 * Calculates student statistics
 * @param {Array} students - Array of student objects
 * @param {boolean} hasGenerated - Whether emails have been generated
 * @returns {Object} Statistics object
 */
export const calculateStudentStats = (students, hasGenerated = false) => {
  if (!Array.isArray(students)) {
    return { total: 0, active: 0, pending: 0, inactive: 0, generated: 0 };
  }
  
  const total = students.length;
  const active = students.filter(s => s.Status === STUDENT_STATUS.ACTIVE).length;
  const pending = students.filter(s => s.Status === STUDENT_STATUS.PENDING).length;
  const inactive = students.filter(s => s.Status === STUDENT_STATUS.INACTIVE).length;
  const generated = hasGenerated ? total : 0;
  
  return { total, active, pending, inactive, generated };
};

/**
 * Exports student data to CSV
 * @param {Array} students - Array of student objects
 * @param {string} filename - Optional filename
 */
export const exportStudentsToCSV = (students, filename) => {
  if (!Array.isArray(students) || students.length === 0) {
    console.warn('No student data to export');
    return;
  }
  
  const headers = ['First Name', 'Last Name', 'Admission Number', 'Status', 'Email'];
  const csvContent = [
    headers.join(','),
    ...students.map(student => [
      `"${student.FirstName?.trim() || ''}"`,
      `"${student.LastName?.trim() || ''}"`,
      `"${student.AdmissionNumber || ''}"`,
      `"${student.Status || 'Pending'}"`,
      `"${student.Email || ''}"`
    ].join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.href = url;
  link.download = filename || `students_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Debounce function for search optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Handles API errors consistently
 * @param {Error} error - Error object
 * @returns {string} User-friendly error message
 */
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    switch (error.response.status) {
      case 400:
        return 'Invalid request. Please check your data.';
      case 401:
        return 'Unauthorized access. Please login again.';
      case 403:
        return 'Access forbidden. You don\'t have permission.';
      case 404:
        return 'Resource not found.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return error.response.data?.message || 'An error occurred';
    }
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection.';
  } else {
    // Other error
    return error.message || 'An unexpected error occurred';
  }
};

/**
 * Formats date for display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  try {
    const dateObj = new Date(date);
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
};
