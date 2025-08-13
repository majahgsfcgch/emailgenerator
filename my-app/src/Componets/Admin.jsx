import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { Mail, Users, CheckCircle, Clock, Download, Send, Sparkles, Filter, Search } from 'lucide-react';
import Navbar from './Navbar';

function Admin() {
  const [data, setData] = useState([]);
  const [generate, setGenerate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get("http://localhost:3000/excel");
        setData(res.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Memoized filtered and sorted data for performance
  const filteredData = useMemo(() => {
    return data.filter(student => {
      const matchesSearch = !searchTerm || 
        student.FirstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.LastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.AdmissionNumber?.toString().includes(searchTerm);
      
      const matchesFilter = filterStatus === 'all' || 
        (filterStatus === 'active' && student.Status === 'Active') ||
        (filterStatus === 'pending' && student.Status === 'Pending');
      
      return matchesSearch && matchesFilter;
    });
  }, [data, searchTerm, filterStatus]);

  // Memoized statistics for performance
  const stats = useMemo(() => {
    const active = data.filter(s => s.Status === "Active").length;
    const pending = data.filter(s => s.Status === "Pending").length;
    const generated = generate ? data.length : 0;
    
    return { active, pending, generated };
  }, [data, generate]);

  // Optimized email generation function
const handleGenerate = useCallback(async (e) => {
  e.preventDefault();
  setIsGenerating(true);

  try {
    // Generate emails from data
    const processedData = data.map((student) => {
      const firstName = student.FirstName?.trim().toLowerCase() || '';
      const lastName = student.LastName?.trim().toLowerCase() || '';
      const email = `${firstName}.${lastName}@jkuat.ac.ke`;

      return {
        ...student,
        firstName: firstName,
        lastName: lastName,
        email: email,
        generatedEmail: email
      };
    });

    // Prepare bulk email data from processedData
    const emailData = processedData.map(student => ({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      admissionNumber: student.AdmissionNumber,
    }));

    // Send bulk data to backend
    await axios.post("http://localhost:3000/email/bulk", emailData);

    setData(processedData);
    setGenerate(true);
    console.log(`✅ Successfully generated ${emailData.length} emails`);

  } catch (error) {
    console.error('❌ Error generating emails:', error);
  } finally {
    setIsGenerating(false);
  }
}, [data]);


  // Optimized send emails function
  const handleSendEmails = useCallback(async () => {
    if (!generate) return;
    
    setIsLoading(true);
    try {
      const emailData = data.map(student => ({
        username: student.username,
        admissionNumber: student.AdmissionNumber,
        email: student.Email
      }));
      
      const response = await axios.post("http://localhost:3000/email/bulk", emailData);
      console.log("✅ Emails sent successfully", response.data);
      
    } catch (error) {
      console.error('❌ Error sending emails:', error);
    } finally {
      setIsLoading(false);
    }
  }, [data, generate]);

  // Optimized export function
  const handleExportData = useCallback(() => {
    if (!data.length) return;
    
    const csvContent = [
      ['First Name', 'Last Name', 'Admission Number', 'Status', 'Email'].join(','),
      ...data.map(student => [
        student.FirstName?.trim() || '',
        student.LastName?.trim() || '',
        student.AdmissionNumber || '',
        student.Status || 'Pending',
        student.Email || ''
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [data]);

  return (
    <><Navbar /><div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
          {/* Animated Background Elements */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
              <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
              <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>
          </div>

          {/* Header */}
          <div className="relative bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between py-6">
                      <div className="flex items-center space-x-4">
                          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 p-4 rounded-2xl shadow-xl transform hover:scale-105 transition-transform duration-300">
                              <Users className="w-8 h-8 text-white" />
                          </div>
                          <div>
                              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                                  Student Admin Portal
                              </h1>
                              <p className="text-gray-600 mt-2 text-lg">Manage student accounts with elegance</p>
                          </div>
                      </div>
                      <div className="flex items-center space-x-4">
                          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-3 rounded-full border border-emerald-200 shadow-sm">
                              <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                  <span className="text-emerald-700 font-semibold">System Online</span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {/* Stats Dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                      <div className="flex items-center justify-between">
                          <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">Total Students</p>
                              <p className="text-3xl font-bold text-gray-900">{data.length}</p>
                          </div>
                          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
                              <Users className="w-6 h-6 text-white" />
                          </div>
                      </div>
                  </div>

                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                      <div className="flex items-center justify-between">
                          <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">Active Status</p>
                              <p className="text-3xl font-bold text-emerald-600">{stats.active}</p>
                          </div>
                          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
                              <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                      </div>
                  </div>

                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                      <div className="flex items-center justify-between">
                          <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">Pending</p>
                              <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
                          </div>
                          <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-3 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
                              <Clock className="w-6 h-6 text-white" />
                          </div>
                      </div>
                  </div>

                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                      <div className="flex items-center justify-between">
                          <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">Emails Generated</p>
                              <p className="text-3xl font-bold text-purple-600">{stats.generated}</p>
                          </div>
                          <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-3 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
                              <Mail className="w-6 h-6 text-white" />
                          </div>
                      </div>
                  </div>
              </div>

              {/* Control Panel */}
              <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8 mb-8">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-4 lg:space-y-0 mb-6">
                      <div className="flex items-center space-x-3">
                          <Sparkles className="w-6 h-6 text-purple-600" />
                          <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>
                      </div>

                      <div className="flex items-center space-x-4">
                          <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                              <input
                                  type="text"
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                  placeholder="Search students..."
                                  className="pl-10 pr-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 w-64" />
                          </div>
                          <select
                              value={filterStatus}
                              onChange={(e) => setFilterStatus(e.target.value)}
                              className="px-4 py-3 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                          >
                              <option value="all">All Status</option>
                              <option value="active">Active</option>
                              <option value="pending">Pending</option>
                          </select>
                      </div>
                  </div>

                  <form onSubmit={handleGenerate}>
                      <div className="overflow-hidden rounded-2xl shadow-lg">
                          <table className="min-w-full">
                              <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                                  <tr>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">First Name</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Last Name</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Admission Number</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Status</th>
                                      {generate && <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Generated Email</th>}
                                  </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-100">
                                  {filteredData.map((student, index) => (
                                      <tr key={student.AdmissionNumber || index} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 group">
                                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 group-hover:text-blue-900">
                                              {student.FirstName?.trim()}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 group-hover:text-blue-800">
                                              {student.LastName?.trim()}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 group-hover:text-blue-800 font-mono">
                                              {student.AdmissionNumber}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap">
                                              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${student.Status === "Active"
                                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                                      : "bg-amber-100 text-amber-800 border border-amber-200"}`}>
                                                  {student.Status || 'Pending'}
                                              </span>
                                          </td>
                                          {generate && (
                                              <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-mono group-hover:text-blue-800">
                                                  {student.Email}
                                              </td>
                                          )}
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>

                      <div className="flex items-center justify-between mt-8">
                          <div className="text-sm text-gray-600">
                              Showing {filteredData.length} of {data.length} students
                          </div>
                          <div className="flex space-x-4">
                              <button
                                  type="submit"
                                  disabled={isGenerating || isLoading}
                                  className="relative group px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                              >
                                  <div className="flex items-center space-x-3">
                                      {isGenerating ? (
                                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                      ) : (
                                          <Sparkles className="w-5 h-5" />
                                      )}
                                      <span>{isGenerating ? 'Generating...' : 'Generate Emails'}</span>
                                  </div>
                                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300 -z-10"></div>
                              </button>

                              {generate && (
                                  <button
                                      type="button"
                                      onClick={handleSendEmails}
                                      disabled={isLoading}
                                      className="relative group px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                  >
                                      <div className="flex items-center space-x-3">
                                          {isLoading ? (
                                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                          ) : (
                                              <Send className="w-5 h-5" />
                                          )}
                                          <span>{isLoading ? 'Sending...' : 'Send All Emails'}</span>
                                      </div>
                                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300 -z-10"></div>
                                  </button>
                              )}

                              <button
                                  type="button"
                                  onClick={handleExportData}
                                  disabled={!data.length}
                                  className="relative group px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                              >
                                  <div className="flex items-center space-x-3">
                                      <Download className="w-5 h-5" />
                                      <span>Export Data</span>
                                  </div>
                                  <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-gray-700 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300 -z-10"></div>
                              </button>
                          </div>
                      </div>
                  </form>
              </div>

              {/* Generated Emails Section */}
              {generate && (
                  <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
                      <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center space-x-3">
                              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-3 rounded-2xl">
                                  <Mail className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                  <h3 className="text-2xl font-bold text-gray-900">Generated Email Addresses</h3>
                                  <p className="text-gray-600">Review the generated email addresses below</p>
                              </div>
                          </div>
                          <div className="bg-gradient-to-r from-green-100 to-emerald-100 px-4 py-2 rounded-full border border-green-200">
                              <span className="text-green-700 font-semibold text-sm">✓ {data.length} Emails Generated</span>
                          </div>
                      </div>

                      <div className="overflow-hidden rounded-2xl shadow-lg">
                          <table className="min-w-full">
                              <thead className="bg-gradient-to-r from-green-50 to-emerald-50">
                                  <tr>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">First Name</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Last Name</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Generated Email</th>
                                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 tracking-wider">Status</th>
                                  </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-100">
                                  {data.map((item, index) => (
                                      <tr key={index} className="hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-300 group">
                                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 group-hover:text-green-900">
                                              {item.FirstName?.trim()}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 group-hover:text-green-800">
                                              {item.LastName?.trim()}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-mono group-hover:text-blue-800">
                                              {item.Email}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap">
                                              <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                                                  ✓ Ready to Send
                                              </span>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  </div>
              )}
          </div>
      </div></>
  );
}

export default Admin;
