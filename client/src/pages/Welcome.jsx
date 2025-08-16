import React from 'react';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col items-center px-4">
      <div className="mt-12 mb-6 animate-bounce">
        <img src="/chart-icon.svg" alt="Logo" className="w-20 h-20" />
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-blue-800 text-center mb-4">Welcome to Excel Analytics</h1>
      <p className="text-lg text-gray-600 text-center max-w-xl mb-8">
        Upload Excel files, generate beautiful charts, export insights, and analyze data smarter than ever.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-12">
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-lg"
          onClick={() => navigate('/signup')}
        >
          Login
        </button>
        <button
          className="bg-gray-100 hover:bg-gray-200 text-blue-700 px-6 py-3 rounded-lg text-lg"
          onClick={() => navigate('/dashboard')}
        >
          Try Demo
        </button>
      </div>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-center max-w-6xl mb-16">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-blue-600 font-semibold mb-2">📊 Smart Charts</h3>
          <p className="text-sm text-gray-600">Line, Bar, Pie, and Doughnut charts instantly from your Excel sheets.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-blue-600 font-semibold mb-2">🧾 Export Reports</h3>
          <p className="text-sm text-gray-600">Save your insights as downloadable PDF summaries.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-blue-600 font-semibold mb-2">🔐 Role Based Access</h3>
          <p className="text-sm text-gray-600">Separate dashboards for Admins and Users.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-blue-600 font-semibold mb-2">📁 Excel Upload</h3>
          <p className="text-sm text-gray-600">Drag & drop Excel sheets to begin analyzing in seconds.</p>
        </div>
      </section>

      <section className="bg-white shadow-inner rounded-lg p-8 w-full max-w-4xl mb-16 text-center">
        <h2 className="text-2xl font-semibold text-blue-700 mb-4">What our users say</h2>
        <div className="grid sm:grid-cols-2 gap-6 text-gray-700">
          <div className="p-4 border-l-4 border-blue-500">
            <p>“This platform simplified our reporting process by 80%. Love it!”</p>
            <p className="text-sm mt-2 text-blue-600">– Priya S., Data Analyst</p>
          </div>
          <div className="p-4 border-l-4 border-blue-500">
            <p>“I created beautiful visualizations within minutes from Excel.”</p>
            <p className="text-sm mt-2 text-blue-600">– Arjun R., Business Head</p>
          </div>
        </div>
      </section>

      <footer className="text-gray-500 text-sm mb-6">
        &copy; 2025 Excel Analytics Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default Welcome;
