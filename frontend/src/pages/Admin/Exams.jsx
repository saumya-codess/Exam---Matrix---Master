import React, { useState, useEffect } from 'react';
import ExamBuilder from './ExamBuilder';
import ExamPlayer from './ExamPlayer';
import examService from '../../services/examService'; 
import { toast } from 'react-toastify';
import '../../styles/Exams.css';
 
const Exams = () => { 
  const [exams, setExams] = useState([]);
  const [showExamBuilder, setShowExamBuilder] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [playingExamId, setPlayingExamId] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user'));
  const loggedInUserId = user ? user._id : null;
  const isAdmin = user && user.role === 'admin';

  useEffect(() => { 
    const fetchExams = async () => {
      try {
        const allExams = await examService.getExams(); 
        setExams(Array.isArray(allExams) ? allExams : []);
      } catch (error) {
        toast.error('Failed to load exams');
        setExams([]);
      } finally {
        setLoading(false);
      }
    };
    fetchExams(); 
  }, []);

  const handleAddExam = () => {
    setShowExamBuilder(true);
    setEditingExamId(null);
  };

  const handleEditExam = (id, e) => {
    e.stopPropagation();
    setShowExamBuilder(true);
    setEditingExamId(id);
  };

  const handleDeleteExam = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await examService.deleteExam(id);
        setExams(exams.filter(exam => exam._id !== id));
        toast.success('Exam deleted successfully');
      } catch (error) {
        toast.error('Failed to delete exam');
      }
    }
  };

  const handlePlayExam = (id) => {
    setPlayingExamId(id);
  };

  const handleSaveExam = async (newExam) => {
    try {
      if (editingExamId) {
        await examService.updateExam(editingExamId, newExam);
        setExams(exams.map(exam => 
          exam._id === editingExamId ? { ...exam, ...newExam } : exam
        ));
        toast.success('Exam updated successfully');
      } else {
        const createdExam = await examService.createExam(newExam);
        setExams([...exams, createdExam]);
        toast.success('Exam created successfully');
      }
      setShowExamBuilder(false);
    } catch (error) {
      toast.error('Failed to save exam');
    }
  };

  if (loading) return <div className="text-center mt-4">Loading exams...</div>;

  return (
    <div className="container">
      {showExamBuilder ? (
        <ExamBuilder 
          onSave={handleSaveExam}
          onCancel={() => setShowExamBuilder(false)}
          initialExam={editingExamId ? exams.find(q => q._id === editingExamId) : null}
        />
      ) : playingExamId ? (
        <ExamPlayer 
          exam={exams.find(q => q._id === playingExamId)}
          onReturnToExams={() => setPlayingExamId(null)}
        />
      ) : (
        <> 
          <h2 className="mb-4 text-center fw-bold text-primary">
            {isAdmin ? "All Exams" : "My Exams"}
          </h2>
          <div className="divider mb-4"></div>

          <div className="exam-container">
            <div className="row g-4">
              {(isAdmin ? exams : exams.filter((exam) => exam.createdBy === loggedInUserId))
                .map((exam) => (
                  <div key={exam._id} className="col-md-4 col-sm-6">
                    <div 
                      className="card exam-card shadow-sm h-100 border-0"
                      onClick={() => handlePlayExam(exam._id)}
                      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                    >
                      <div className="card-body d-flex flex-column align-items-center">
                        <div className="fav-icon mb-3">
                          <i className={`fa-solid ${exam.icon || 'fa-code'} fa-2x text-primary`}></i>
                        </div>
                        <h5 className="card-title fw-semibold text-center">{exam.name}</h5>
                        <p className="card-text text-muted mb-1">{exam.questions?.length || 0} question(s)</p>
                        <p className="card-text text-muted">{exam.totalTime} minutes</p>
                        <div className="mt-auto w-100 d-flex justify-content-between">
                          <button 
                            onClick={(e) => handleEditExam(exam._id, e)}
                            className="btn btn-sm btn-outline-primary"
                          >
                            <i className="fa fa-edit me-1"></i>Edit
                          </button>
                          <button  
                            onClick={(e) => handleDeleteExam(exam._id, e)}
                            className="btn btn-sm btn-outline-danger"
                          >
                            <i className="fa fa-trash me-1"></i>Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

              <div className="col-md-4 col-sm-6">
                <div 
                  className="card exam-card add-new-card shadow-sm h-100 border-0 d-flex align-items-center justify-content-center"
                  onClick={handleAddExam}
                  style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #e0e7ff 0%, #fff 100%)' }}
                >
                  <div className="card-body d-flex flex-column justify-content-center align-items-center">
                    <div className="add-new-btn display-4 text-primary mb-2">+</div>
                    <h5 className="add-new-text fw-semibold text-primary">Add New Exam</h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Exams;