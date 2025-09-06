import React, { useState, useEffect } from 'react';
import api from '../apiConfig/api';
import { 
  Plus, 
  FileText, 
  Download,
  X,
  Pencil,
  Trash2
} from 'lucide-react';

const CircularsPage = () => {
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    dateOfUpload: '',
    nameTamil: '',
    nameEnglish: '',
    fileTamil: null,
    fileEnglish: null
  });

  useEffect(() => {
    fetchCirculars();
  }, []);

  const fetchCirculars = async () => {
    try {
      setLoading(true);
      const response = await api.get('/listWhatsNew');
      setCirculars(response.data.results || []);
    } catch (error) {
      console.error('Error fetching circulars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (circular) => {
    setEditId(circular.id);
    setFormData({
      dateOfUpload: circular.dateOfUpload.split('T')[0],
      nameTamil: circular.nameTamil,
      nameEnglish: circular.nameEnglish,
      fileTamil: null,
      fileEnglish: null
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this circular?')) {
      try {
        await api.delete(`/deleteWhatsnew?id=${id}`);
        // Refresh the circulars list after successful deletion
        fetchCirculars();
      } catch (error) {
        console.error('Error deleting circular:', error);
        // Optionally add user feedback for error
        alert('Failed to delete circular');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });

      if (isEditing) {
        await api.put(`/editWhatsNew?id=${editId}`, formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } else {
        await api.post('/addWhatsNew', formDataToSend, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      setIsModalOpen(false);
      setIsEditing(false);
      setEditId(null);
      setFormData({
        dateOfUpload: '',
        nameTamil: '',
        nameEnglish: '',
        fileTamil: null,
        fileEnglish: null
      });
      fetchCirculars();
    } catch (error) {
      console.error('Error saving circular:', error);
    }
  };

  const handleFileChange = (e, field) => {
    setFormData({
      ...formData,
      [field]: e.target.files[0]
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Circulars</h1>
            <p className="mt-2 text-gray-600">Manage all circulars and notifications</p>
          </div>
          <button
            onClick={() => {
              setIsEditing(false);
              setEditId(null);
              setFormData({
                dateOfUpload: '',
                nameTamil: '',
                nameEnglish: '',
                fileTamil: null,
                fileEnglish: null
              });
              setIsModalOpen(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus size={20} />
            Add New Circular
          </button>
        </div>

        {/* Circulars List */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title (English)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title (Tamil)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">English File</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tamil File</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {circulars.map((circular) => (
                  <tr key={circular.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(circular.dateOfUpload).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">{circular.nameEnglish}</td>
                    <td className="px-6 py-4">{circular.nameTamil}</td>
                    <td className="px-6 py-4">
                      {circular.fileEnglish && (
                        <a
                          href={`${api.defaults.baseURL.split('/api')[0]}/${circular.fileEnglish}`}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download size={18} />
                          <span>English PDF</span>
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {circular.fileTamil && (
                        <a
                          href={`${api.defaults.baseURL.split('/api')[0]}/${circular.fileTamil}`}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download size={18} />
                          <span>Tamil PDF</span>
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEdit(circular)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(circular.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Circular Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-xl w-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{isEditing ? 'Edit Circular' : 'Add New Circular'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date of Upload</label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfUpload}
                    onChange={(e) => setFormData({ ...formData, dateOfUpload: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Title (English)</label>
                  <input
                    type="text"
                    required
                    value={formData.nameEnglish}
                    onChange={(e) => setFormData({ ...formData, nameEnglish: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Title (Tamil)</label>
                  <input
                    type="text"
                    required
                    value={formData.nameTamil}
                    onChange={(e) => setFormData({ ...formData, nameTamil: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">File (English)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileChange(e, 'fileEnglish')}
                    className="mt-1 block w-full"
                    {...(isEditing ? {} : { required: true })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">File (Tamil)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileChange(e, 'fileTamil')}
                    className="mt-1 block w-full"
                    {...(isEditing ? {} : { required: true })}
                  />
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    {isEditing ? 'Save Changes' : 'Add Circular'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CircularsPage;