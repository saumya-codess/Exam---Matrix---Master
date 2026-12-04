import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getTeacherById, updateTeacher } from "../../services/teacherService";
import examService from "../../services/examService";  
import { toast } from "react-toastify";

// Add Bootstrap icons CDN in your index.html or use react-icons for icons

const getInitials = (name) => {
    if (!name) return "";
    const parts = name.split(" ");
    return parts.map(p => p[0]).join("").toUpperCase();
};

const TeacherDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [teacher, setTeacher] = useState(null); 
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSnapshots, setShowSnapshots] = useState(false);   
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        mobile: "",
        dob: "",
        department: "",
        designation: "",
        expertise: ""
    });
    const [selectedExam, setSelectedExam] = useState(null);
    const [showExamModal, setShowExamModal] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            try {       
                const teacherData = await getTeacherById(id);
                setTeacher(teacherData); 

                const examsData = await examService.getExamById(id); 
                setExams(examsData);
            } catch (error) {
                console.error("Error fetching teacher details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    useEffect(() => {
        if (teacher) {
            setEditForm({
                name: teacher.name || "",
                email: teacher.email || "",
                mobile: teacher.mobile || "",
                dob: teacher.dob ? new Date(teacher.dob).toISOString().split('T')[0] : "",
                department: teacher.teacherDetails?.department || "",
                designation: teacher.teacherDetails?.designation || "",
                expertise: Array.isArray(teacher.expertise) ? teacher.expertise.join(", ") : ""
            });
        }
    }, [teacher]);

     
    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEditClick = () => setIsEditing(true);

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm({
            name: teacher.name || "",
            email: teacher.email || "",
            mobile: teacher.mobile || "",
            dob: teacher.dob ? new Date(teacher.dob).toISOString().split('T')[0] : "",
            department: teacher.teacherDetails?.department || "",
            designation: teacher.teacherDetails?.designation || "",
            expertise: teacher.teacherDetails?.expertise || "",
        });
    };

    const handleSaveEdit = async () => {
        try {
            const updatedData = {
                name: editForm.name,
                email: editForm.email,
                mobile: editForm.mobile,
                dob: editForm.dob,
                teacherDetails: {
                    department: editForm.department,
                    designation: editForm.designation,
                    expertise: editForm.expertise.split(",").map(exp => exp.trim())
                }
            };
            const updatedTeacher = await updateTeacher(id, updatedData);
            setTeacher(updatedTeacher);
            setIsEditing(false);
            toast.success("Teacher details updated!");
        } catch (error) {
            toast.error("Failed to update teacher details");
        }
    };

    const handleExamClick = (exam) => {
        setSelectedExam(exam);
        setShowExamModal(true);
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;
    if (!teacher) return <div>Teacher not found</div>;

    return (
        <div className="container mt-4" style={{ maxWidth: 900 }}>
            <button
                onClick={() => navigate(-1)}
                className="btn btn-outline-secondary fw-semibold rounded-pill px-4 py-2 mb-3"
            >
                <i className="bi bi-arrow-left"></i> Go Back
            </button>
            <div className="card shadow-sm mb-4" style={{ borderRadius: 18 }}>
                <div className="card-body d-flex align-items-center">
                    <div
                        className="d-flex align-items-center justify-content-center me-4"
                        style={{
                            width: 80,
                            height: 80,
                            borderRadius: "50%",
                            background: "#e9ecef",
                            fontSize: 32,
                            fontWeight: "bold",
                            color: "#6c757d"
                        }}
                    >
                        {getInitials(teacher.name)}
                    </div>
                    <div className="flex-grow-1">
                        <h2 className="mb-1">{teacher.name}{" "}
                            <span className="badge bg-info text-dark ms-2" style={{ fontSize: 14 }}>
                                Teacher
                            </span>
                        </h2>
                        <div className="text-muted mb-1" style={{ fontSize: 15 }}>
                            <i className="bi bi-envelope me-1"></i>{teacher.email}
                        </div>
                        <div className="text-muted" style={{ fontSize: 15 }}>
                            <i className="bi bi-telephone me-1"></i>{teacher.mobile}
                        </div>
                    </div>
                    {!isEditing && (
                        <button className="btn btn-primary btn-sm ms-3" onClick={handleEditClick}>
                            <i className="bi bi-pencil-square"></i> Edit
                        </button>
                    )}
                </div>
            </div>
            <div className="mb-4">
                {isEditing ? (
                    <div className="card card-body mb-3 shadow-sm">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label">Name</label>
                                <input type="text" name="name" value={editForm.name} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Email</label>
                                <input type="email" name="email" value={editForm.email} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Mobile</label>
                                <input type="text" name="mobile" value={editForm.mobile} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">DOB</label>
                                <input type="date" name="dob" value={editForm.dob} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Department</label>
                                <input type="text" name="department" value={editForm.department} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Expertise</label>
                                <input type="text" name="expertise" value={editForm.expertise} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Designation</label>
                                <input type="text" name="designation" value={editForm.designation} onChange={handleEditChange} className="form-control" />
                            </div>
                        </div>
                        <div className="mt-3 d-flex gap-2">
                            <button className="btn btn-success" onClick={handleSaveEdit}>
                                <i className="bi bi-check-circle me-1"></i>Save
                            </button>
                            <button className="btn btn-secondary" onClick={handleCancelEdit}>
                                <i className="bi bi-x-circle me-1"></i>Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="row g-3">
                        <div className="col-md-4">
                            <div className="bg-light rounded p-3 h-100">
                                <div><strong>DOB:</strong> {teacher.dob ? new Date(teacher.dob).toLocaleDateString() : "NA"}</div>
                                <div><strong>Department:</strong> {teacher.teacherDetails?.department || "NA"}</div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="bg-light rounded p-3 h-100">
                                <div><strong>Designation:</strong> {teacher.teacherDetails?.designation || "Not Provided"}</div>
                                <div><strong>Expertise:</strong> {teacher.teacherDetails?.expertise || "Not Provided"}</div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="bg-light rounded p-3 h-100">
                                <div><strong>Email:</strong> {teacher.email}</div>
                                <div><strong>Mobile:</strong> {teacher.mobile}</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <hr className="my-4" />
            <h3 className="mb-3"><i className="bi bi-bar-chart-line me-2"></i>Exams</h3>
            <div className="card shadow-sm mb-4">
                <div className="card-body p-0">
                    <table className="table table-striped table-hover mb-0">
                        <thead className="table-primary">
                            <tr>
                                <th>Exam</th> 
                                <th>Created At</th>
                                <th>Last Update</th>
                            </tr>
                        </thead>
                        <tbody>
                            {exams.length > 0 ? (
                                exams.map((exam) => (
                                    <tr key={exam._id} style={{ cursor: "pointer" }} onClick={() => handleExamClick(exam)}>
                                        <td>{exam.name}</td>
                                        <td>{new Date(exam.createdAt).toLocaleDateString()}</td>
                                        <td>{new Date(exam.updatedAt).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center">No exams found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {showExamModal && selectedExam && (
                <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{selectedExam.name} Details</h5>
                                <button type="button" className="btn-close" onClick={() => setShowExamModal(false)}></button>
                            </div>
                            <div className="modal-body"> 
                                <h6>Questions:</h6>
                                {selectedExam.questions && selectedExam.questions.length > 0 ? (
                                    <div className="container-fluid">
                                        {Array.from({ length: Math.ceil(selectedExam.questions.length / 3) }).map((_, rowIdx) => (
                                            <div className="row mb-3" key={rowIdx}>
                                                {selectedExam.questions.slice(rowIdx * 3, rowIdx * 3 + 3).map((q, idx) => (
                                                    <div className="col-md-4" key={q._id || idx}>
                                                        <div className="border rounded p-2 h-100">
                                                            <div><strong>Q{rowIdx * 3 + idx + 1}:</strong> {q.question}</div>
                                                            <ol type='i'>
                                                                {q.choices && q.choices.map((choice, cidx) => (
                                                                    <li key={cidx}>
                                                                        {choice}
                                                                        {choice === q.correct && (
                                                                            <span className="badge bg-success ms-2">Correct</span>
                                                                        )}
                                                                    </li>
                                                                ))}
                                                            </ol>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div>No questions found for this exam.</div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={() => setShowExamModal(false)}>Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDetails;