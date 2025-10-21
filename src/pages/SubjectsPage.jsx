import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    subject_code: '',
    subject_name: '',
    instructor: ''
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setSubjects(data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      alert('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.subject_code || !formData.subject_name || !formData.instructor) {
      alert('Please fill in all fields');
      return;
    }
    
    try {
      if (editingSubject) {
        const { error } = await supabase
          .from('subjects')
          .update(formData)
          .eq('id', editingSubject.id);

        if (error) throw error;
        alert('Subject updated successfully!');
      } else {
        const { error } = await supabase
          .from('subjects')
          .insert([formData]);

        if (error) throw error;
        alert('Subject added successfully!');
      }

      closeModal();
      fetchSubjects();
    } catch (error) {
      console.error('Error saving subject:', error);
      alert('Failed to save subject: ' + error.message);
    }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setFormData({
      subject_code: subject.subject_code,
      subject_name: subject.subject_name,
      instructor: subject.instructor
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;

    try {
      const { error } = await supabase
        .from('subjects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('Subject deleted successfully!');
      fetchSubjects();
    } catch (error) {
      console.error('Error deleting subject:', error);
      alert('Failed to delete subject: ' + error.message);
    }
  };

  const openAddModal = () => {
    setEditingSubject(null);
    setFormData({
      subject_code: '',
      subject_name: '',
      instructor: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSubject(null);
    setFormData({
      subject_code: '',
      subject_name: '',
      instructor: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-orange-800 to-black flex flex-col">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-4 bg-black bg-opacity-40 shadow-md">
        <h1 className="text-2xl font-bold text-orange-300 tracking-wider">
          Student Portal
        </h1>
        <ul className="flex space-x-6 text-orange-200 font-medium">
          <li>
            <Link
              to="/"
              className="hover:text-red-400 transition-colors"
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/students"
              className="hover:text-red-400 transition-colors"
            >
              Students
            </Link>
          </li>
          <li>
            <Link
              to="/subjects"
              className="text-red-400"
            >
              Subjects
            </Link>
          </li>
          <li>
            <Link
              to="/grades"
              className="hover:text-red-400 transition-colors"
            >
              Grades
            </Link>
          </li>
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1 px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-extrabold text-orange-300 tracking-wider">Subjects Management</h1>
            <button
              onClick={openAddModal}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 font-medium transition-colors border border-orange-500 shadow-lg"
            >
              Add Subject
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 bg-black bg-opacity-40 border border-orange-700">
              <div className="text-orange-200 text-lg">Loading subjects...</div>
            </div>
          ) : (
            <div className="bg-black bg-opacity-40 shadow-2xl border border-orange-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-orange-900 bg-opacity-60">
                    <tr>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">ID</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Subject Code</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Subject Name</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Instructor</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-12 text-orange-200 text-lg">
                          No subjects found. Click "Add Subject" to get started.
                        </td>
                      </tr>
                    ) : (
                      subjects.map((subject) => (
                        <tr key={subject.id} className="border-b border-orange-800 hover:bg-orange-900 hover:bg-opacity-20 transition-colors">
                          <td className="py-4 px-6 text-gray-200">{subject.id}</td>
                          <td className="py-4 px-6 text-gray-200">{subject.subject_code}</td>
                          <td className="py-4 px-6 text-gray-200">{subject.subject_name}</td>
                          <td className="py-4 px-6 text-gray-200">{subject.instructor}</td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleEdit(subject)}
                              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 mr-2 text-sm font-medium transition-colors border border-orange-500"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(subject.id)}
                              className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 text-sm font-medium transition-colors border border-red-600"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-b from-red-900 to-orange-900 border-2 border-orange-600 shadow-2xl max-w-md w-full p-8">
            <h2 className="text-3xl font-extrabold mb-6 text-orange-300 tracking-wide">
              {editingSubject ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            
            <div>
              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  Subject Code
                </label>
                <input
                  type="text"
                  name="subject_code"
                  value={formData.subject_code}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., CC99"
                />
              </div>

              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  name="subject_name"
                  value={formData.subject_name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., IT Prof El"
                />
              </div>

              <div className="mb-6">
                <label className="block text-orange-200 font-medium mb-2">
                  Instructor
                </label>
                <input
                  type="text"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., Azzy"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 font-medium transition-colors border border-orange-500"
                >
                  {editingSubject ? 'Update' : 'Add'} Subject
                </button>
                <button
                  onClick={closeModal}
                  className="flex-1 bg-gray-700 hover:bg-gray-800 text-orange-100 py-3 font-medium transition-colors border border-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}