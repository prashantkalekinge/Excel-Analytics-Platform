
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/admin/stats').then(res => setStats(res.data));
  }, []);

  if (!stats) return <p className="p-6">Loading admin stats...</p>;

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">Admin Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 shadow rounded">
          <p className="text-sm text-gray-500">Total Uploads</p>
          <p className="text-xl font-semibold">{stats.totalUploads}</p>
        </div>
        <div className="bg-white p-4 shadow rounded">
          <p className="text-sm text-gray-500">Top Chart Type</p>
          <p className="text-xl font-semibold">{stats.topChartType}</p>
        </div>
        <div className="bg-white p-4 shadow rounded">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-xl font-semibold">{stats.totalUsers}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow mt-4">
        <h3 className="text-lg font-medium mb-2">Users</h3>
        <ul className="space-y-1">
          {stats.users.map((email, idx) => (
            <li key={idx} className="text-sm border-b py-1">{email}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminDashboard;
