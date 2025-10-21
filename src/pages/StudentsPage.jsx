import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    student_number: '',
    first_name: '',
    last_name: '',
    course: '',
    year_level: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year_level' ? parseInt(value) || '' : value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.student_number || !formData.first_name || !formData.last_name || !formData.course || !formData.year_level) {
      alert('Please fill in all fields');
      return;
    }
    
    try {
      if (editingStudent) {
        const { error } = await supabase
          .from('students')
          .update(formData)
          .eq('id', editingStudent.id);

        if (error) throw error;
        alert('Student updated successfully!');
      } else {
        const { error } = await supabase
          .from('students')
          .insert([formData]);

        if (error) throw error;
        alert('Student added successfully!');
      }

      closeModal();
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
      alert('Failed to save student: ' + error.message);
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({
      student_number: student.student_number,
      first_name: student.first_name,
      last_name: student.last_name,
      course: student.course,
      year_level: student.year_level
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('Student deleted successfully!');
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Failed to delete student: ' + error.message);
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      student_number: '',
      first_name: '',
      last_name: '',
      course: '',
      year_level: ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingStudent(null);
    setFormData({
      student_number: '',
      first_name: '',
      last_name: '',
      course: '',
      year_level: ''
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
              className="text-red-400"
            >
              Students
            </Link>
          </li>
          <li>
            <Link
              to="/subjects"
              className="hover:text-red-400 transition-colors"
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
            <h1 className="text-4xl font-extrabold text-orange-300 tracking-wider">Students Management</h1>
            <button
              onClick={openAddModal}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 font-medium transition-colors border border-orange-500 shadow-lg"
            >
              Add Student
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 bg-black bg-opacity-40 border border-orange-700">
              <div className="text-orange-200 text-lg">Loading students...</div>
            </div>
          ) : (
            <div className="bg-black bg-opacity-40 shadow-2xl border border-orange-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-orange-900 bg-opacity-60">
                    <tr>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">ID</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Student Number</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">First Name</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Last Name</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Course</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Year Level</th>
                      <th className="text-left py-4 px-6 font-bold text-orange-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-12 text-orange-200 text-lg">
                          No students found. Click "Add Student" to get started.
                        </td>
                      </tr>
                    ) : (
                      students.map((student) => (
                        <tr key={student.id} className="border-b border-orange-800 hover:bg-orange-900 hover:bg-opacity-20 transition-colors">
                          <td className="py-4 px-6 text-gray-200">{student.id}</td>
                          <td className="py-4 px-6 text-gray-200">{student.student_number}</td>
                          <td className="py-4 px-6 text-gray-200">{student.first_name}</td>
                          <td className="py-4 px-6 text-gray-200">{student.last_name}</td>
                          <td className="py-4 px-6 text-gray-200">{student.course}</td>
                          <td className="py-4 px-6 text-gray-200">{student.year_level}</td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleEdit(student)}
                              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 mr-2 text-sm font-medium transition-colors border border-orange-500"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(student.id)}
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
              {editingStudent ? 'Edit Student' : 'Add New Student'}
            </h2>
            
            <div>
              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  Student Number
                </label>
                <input
                  type="text"
                  name="student_number"
                  value={formData.student_number}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="mb-4">
                <label className="block text-orange-200 font-medium mb-2">
                  Course
                </label>
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="mb-6">
                <label className="block text-orange-200 font-medium mb-2">
                  Year Level
                </label>
                <input
                  type="number"
                  name="year_level"
                  value={formData.year_level}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-black bg-opacity-50 border border-orange-600 text-orange-100 placeholder-orange-300 placeholder-opacity-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  min="1"
                  max="5"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 font-medium transition-colors border border-orange-500"
                >
                  {editingStudent ? 'Update' : 'Add'} Student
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