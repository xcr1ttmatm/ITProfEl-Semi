import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function GradesPage() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [gradeInputs, setGradeInputs] = useState({});

  useEffect(() => {
    fetchSubjects();
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchGrades();
    }
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    try {
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('subject_name', { ascending: true });

      if (error) throw error;
      setSubjects(data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      alert('Failed to fetch subjects');
    }
  };

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('last_name', { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('Failed to fetch students');
    }
  };

  const fetchGrades = async () => {
    if (!selectedSubject) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('grades')
        .select('*')
        .eq('subject_id', selectedSubject);

      if (error) throw error;
      
      const gradesMap = {};
      (data || []).forEach(grade => {
        gradesMap[grade.student_id] = {
          id: grade.id,
          prelim: grade.prelim || '',
          midterm: grade.midterm || '',
          semifinal: grade.semifinal || '',
          final: grade.final || ''
        };
      });
      
      setGrades(data || []);
      setGradeInputs(gradesMap);
    } catch (error) {
      console.error('Error fetching grades:', error);
      alert('Failed to fetch grades');
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (studentId, term, value) => {
    setGradeInputs(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [term]: value === '' ? '' : parseFloat(value) || ''
      }
    }));
  };

  const calculateAverage = (studentId) => {
    const gradeData = gradeInputs[studentId];
    if (!gradeData) return '';

    const values = [
      gradeData.prelim,
      gradeData.midterm,
      gradeData.semifinal,
      gradeData.final
    ].filter(v => v !== '' && v !== null && v !== undefined).map(Number);

    if (values.length === 0) return '';
    const sum = values.reduce((acc, val) => acc + val, 0);
    return (sum / values.length).toFixed(2);
  };

  const handleSaveGrades = async (studentId) => {
    if (!selectedSubject) {
      alert('Please select a subject first');
      return;
    }

    const gradeData = gradeInputs[studentId];
    if (!gradeData) return;

    try {
      const existingGrade = grades.find(g => g.student_id === studentId);

      const payload = {
        student_id: studentId,
        subject_id: parseInt(selectedSubject),
        prelim: gradeData.prelim === '' ? null : gradeData.prelim,
        midterm: gradeData.midterm === '' ? null : gradeData.midterm,
        semifinal: gradeData.semifinal === '' ? null : gradeData.semifinal,
        final: gradeData.final === '' ? null : gradeData.final
      };

      if (existingGrade) {
        const { error } = await supabase
          .from('grades')
          .update(payload)
          .eq('id', existingGrade.id);

        if (error) throw error;
        alert('Grades updated successfully!');
      } else {
        const { error } = await supabase
          .from('grades')
          .insert([payload]);

        if (error) throw error;
        alert('Grades saved successfully!');
      }

      fetchGrades();
    } catch (error) {
      console.error('Error saving grades:', error);
      alert('Failed to save grades: ' + error.message);
    }
  };

  const getStudentFullName = (student) => {
    return `${student.first_name} ${student.last_name}`;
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
              className="hover:text-red-400 transition-colors"
            >
              Subjects
            </Link>
          </li>
          <li>
            <Link
              to="/grades"
              className="text-red-400"
            >
              Grades
            </Link>
          </li>
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1 px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-4xl font-extrabold text-orange-300 tracking-wider mb-6">Grades Management</h1>
            
            <div className="bg-black bg-opacity-40 border border-orange-700 p-6 mb-6">
              <label className="block text-orange-200 font-medium mb-3 text-lg">
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full md:w-96 px-4 py-3 bg-black bg-opacity-50 border border-orange-600 text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">-- Choose a subject --</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subject_code} - {subject.subject_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSubject && (
            loading ? (
              <div className="text-center py-12 bg-black bg-opacity-40 border border-orange-700">
                <div className="text-orange-200 text-lg">Loading grades...</div>
              </div>
            ) : (
              <div className="bg-black bg-opacity-40 shadow-2xl border border-orange-700 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-orange-900 bg-opacity-60">
                      <tr>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Student ID</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Student Name</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Prelims</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Midterm</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Semifinal</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Final</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Average</th>
                        <th className="text-left py-4 px-6 font-bold text-orange-300">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-12 text-orange-200 text-lg">
                            No students found.
                          </td>
                        </tr>
                      ) : (
                        students.map((student) => {
                          const average = calculateAverage(student.id);
                          
                          return (
                            <tr key={student.id} className="border-b border-orange-800 hover:bg-orange-900 hover:bg-opacity-20 transition-colors">
                              <td className="py-4 px-6 text-gray-200">{student.student_number}</td>
                              <td className="py-4 px-6 text-gray-200">{getStudentFullName(student)}</td>
                              <td className="py-4 px-6">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1.0"
                                  max="5.0"
                                  value={gradeInputs[student.id]?.prelim || ''}
                                  onChange={(e) => handleGradeChange(student.id, 'prelim', e.target.value)}
                                  className="w-20 px-2 py-1 bg-black bg-opacity-50 border border-orange-600 text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  placeholder="0.0"
                                />
                              </td>
                              <td className="py-4 px-6">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1.0"
                                  max="5.0"
                                  value={gradeInputs[student.id]?.midterm || ''}
                                  onChange={(e) => handleGradeChange(student.id, 'midterm', e.target.value)}
                                  className="w-20 px-2 py-1 bg-black bg-opacity-50 border border-orange-600 text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  placeholder="0.0"
                                />
                              </td>
                              <td className="py-4 px-6">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1.0"
                                  max="5.0"
                                  value={gradeInputs[student.id]?.semifinal || ''}
                                  onChange={(e) => handleGradeChange(student.id, 'semifinal', e.target.value)}
                                  className="w-20 px-2 py-1 bg-black bg-opacity-50 border border-orange-600 text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  placeholder="0.0"
                                />
                              </td>
                              <td className="py-4 px-6">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1.0"
                                  max="5.0"
                                  value={gradeInputs[student.id]?.final || ''}
                                  onChange={(e) => handleGradeChange(student.id, 'final', e.target.value)}
                                  className="w-20 px-2 py-1 bg-black bg-opacity-50 border border-orange-600 text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  placeholder="0.0"
                                />
                              </td>
                              <td className="py-4 px-6 text-orange-100 font-semibold">
                                {average || '-'}
                              </td>
                              <td className="py-4 px-6">
                                <button
                                  onClick={() => handleSaveGrades(student.id)}
                                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 text-sm font-medium transition-colors border border-orange-500"
                                >
                                  Save
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {!selectedSubject && (
            <div className="text-center py-12 bg-black bg-opacity-40 border border-orange-700">
              <div className="text-orange-200 text-lg">Please select a subject to view and manage grades.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}