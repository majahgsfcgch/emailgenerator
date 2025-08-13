import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Mail, User, FileText, Send, Sparkles, CheckCircle } from 'lucide-react';
import Navbar from './Navbar';
function Email() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setlasttName] = useState('');
  const [email, setEmail] = useState('');
  const [admissionNumber, setAdmissionNumber] = useState('');
  const [generateEmail, setGenerateEmail] = useState('');
  const [control, setControl] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await axios.post("http://localhost:3000/email/post", {
        firstName: firstName,
        lastName: lastName,
        email: email,
        admissionNumber: admissionNumber
      })
      .then((res) => console.log(res.data));
      
      setGenerateEmail(`${firstName.toLowerCase()}.${lastName.toLowerCase()}@jkuat.ac.ke`);
      setControl(true);
      setFirstName('');
      setlasttName('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <><Navbar /><div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative max-w-2xl mx-auto pt-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl shadow-xl mb-6 transform hover:scale-105 transition-transform duration-300">
            <Mail className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-4">
            Email Generator
          </h1>
          <p className="text-xl text-gray-600 max-w-md mx-auto">
            Create institutional email addresses for students with ease
          </p>
        </div>

        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
          <div className="flex items-center space-x-3 mb-8">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-2xl">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Student Information</h2>
              <p className="text-gray-600">Fill in the details to generate email address</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                First Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                </div>
                <input
                  type="text"
                  placeholder="Enter first name"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 placeholder-gray-500 hover:border-blue-300"
                  required />
              </div>
            </div>

            {/* Last Name */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Last Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                </div>
                <input
                  type="text"
                  placeholder="Enter last name"
                  value={lastName}
                  onChange={e => setlasttName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 placeholder-gray-500 hover:border-blue-300"
                  required />
              </div>
            </div>

            {/* Current Email */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Current Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                </div>
                <input
                  type="email"
                  placeholder="Enter current email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 placeholder-gray-500 hover:border-blue-300"
                  required />
              </div>
            </div>

            {/* Admission Number */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Admission Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FileText className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                </div>
                <input
                  type="text"
                  value={admissionNumber}
                  placeholder="Enter admission number"
                  onChange={e => setAdmissionNumber(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 placeholder-gray-500 hover:border-blue-300 font-mono"
                  required />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="relative group w-full px-8 py-4 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <div className="flex items-center justify-center space-x-3">
                  {isLoading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send className="w-6 h-6" />
                  )}
                  <span className="text-lg">
                    {isLoading ? 'Generating Email...' : 'Generate Email Address'}
                  </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300 -z-10"></div>
              </button>
            </div>
          </form>
        </div>

        {/* Generated Email Result */}
        {control && (
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full shadow-lg mb-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>

              <div className="bg-gradient-to-r from-green-100 via-emerald-50 to-teal-50 rounded-2xl p-6 border border-green-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  ✅ Email Generated Successfully!
                </h2>

                <div className="bg-white rounded-xl p-4 shadow-sm border border-green-100">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Generated Email Address:</p>
                  <p className="text-2xl font-mono font-bold text-green-700 break-all">
                    {generateEmail}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-center space-x-2 text-green-600">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-medium">Ready to use for institutional access</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div></>
  );
}

export default Email;