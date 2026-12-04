import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getStudentById, updateStudent } from "../../services/studentService";
import examService from "../../services/examService";
import { getResultsByStudentId } from "../../services/resultService";
import { getSnapshotsByExamAndUser } from "../../services/snapshotService";
import { toast } from "react-toastify";

// Add Bootstrap icons CDN in your index.html or use react-icons for icons

const getInitials = (name) => {
    if (!name) return "";
    const parts = name.split(" ");
    return parts.map(p => p[0]).join("").toUpperCase();
};

const StudentDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [student, setStudent] = useState(null);
    const [results, setResults] = useState([]);
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSnapshots, setShowSnapshots] = useState(false);
    const [snapshots, setSnapshots] = useState([]);
    const [snapshotLoading, setSnapshotLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        mobile: "",
        dob: "",
        university: "",
        course: "",
        semester: ""
    });

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const studentData = await getStudentById(id);
                setStudent(studentData);

                const resultsData = await getResultsByStudentId(id);
                setResults(resultsData);

                const examsData = await examService.getExams(id);
                setExams(examsData);
            } catch (error) {
                console.error("Error fetching student details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    useEffect(() => {
        if (student) {
            setEditForm({
                name: student.name || "",
                email: student.email || "",
                mobile: student.mobile || "",
                dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : "",
                university: student.studentDetails?.university || "",
                course: student.studentDetails?.course || "",
                semester: student.studentDetails?.semester || ""
            });
        }
    }, [student]);

    const handleResultClick = async (examId) => {
        setSnapshotLoading(true);
        setShowSnapshots(true);
        try {
            const data = await getSnapshotsByExamAndUser(examId, id);
            setSnapshots(data);
        } catch (error) {
            setSnapshots([]);
        } finally {
            setSnapshotLoading(false);
        }
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleEditClick = () => setIsEditing(true);

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditForm({
            name: student.name || "",
            email: student.email || "",
            mobile: student.mobile || "",
            dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : "",
            university: student.studentDetails?.university || "",
            course: student.studentDetails?.course || "",
            semester: student.studentDetails?.semester || ""
        });
    };

    const handleSaveEdit = async () => {
        try {
            const updatedData = {
                name: editForm.name,
                email: editForm.email,
                mobile: editForm.mobile,
                dob: editForm.dob,
                studentDetails: {
                    university: editForm.university,
                    course: editForm.course,
                    semester: editForm.semester
                }
            };
            const updatedStudent = await updateStudent(id, updatedData);
            setStudent(updatedStudent);
            setIsEditing(false);
            toast.success("Student details updated!");
        } catch (error) {
            toast.error("Failed to update student details");
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;
    if (!student) return <div>Student not found</div>;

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
                        {getInitials(student.name)}
                    </div>
                    <div className="flex-grow-1">
                        <h2 className="mb-1">{student.name}{" "}
                            <span className="badge bg-info text-dark ms-2" style={{ fontSize: 14 }}>
                                Student
                            </span>
                        </h2>
                        <div className="text-muted mb-1" style={{ fontSize: 15 }}>
                            <i className="bi bi-envelope me-1"></i>{student.email}
                        </div>
                        <div className="text-muted" style={{ fontSize: 15 }}>
                            <i className="bi bi-telephone me-1"></i>{student.mobile}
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
                            <div className="col-md-4">
                                <label className="form-label">University</label>
                                <input type="text" name="university" value={editForm.university} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Course</label>
                                <input type="text" name="course" value={editForm.course} onChange={handleEditChange} className="form-control" />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Semester</label>
                                <input type="text" name="semester" value={editForm.semester} onChange={handleEditChange} className="form-control" />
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
                                <div><strong>DOB:</strong> {student.dob ? new Date(student.dob).toLocaleDateString() : "NA"}</div>
                                <div><strong>University:</strong> {student.studentDetails.university}</div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="bg-light rounded p-3 h-100">
                                <div><strong>Course:</strong> {student.studentDetails.course}</div>
                                <div><strong>Semester:</strong> {student.studentDetails.semester}</div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="bg-light rounded p-3 h-100">
                                <div><strong>Email:</strong> {student.email}</div>
                                <div><strong>Mobile:</strong> {student.mobile}</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <hr className="my-4" />
            <h3 className="mb-3"><i className="bi bi-bar-chart-line me-2"></i>Results</h3>
            <div className="card shadow-sm mb-4">
                <div className="card-body p-0">
                    <table className="table table-striped table-hover mb-0">
                        <thead className="table-primary">
                            <tr>
                                <th>Exam</th>
                                <th>Score</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map(result => {
                                const exam = exams.find(exam => exam._id === result.exam);
                                return (
                                    <tr key={result._id} style={{ cursor: "pointer" }} onClick={() => handleResultClick(result.exam)}>
                                        <td>
                                            <span className="fw-semibold">{exam ? exam.name : result.exam}</span>
                                        </td>
                                        <td>
                                            <span className="badge bg-success" style={{ fontSize: 15 }}>{result.score}</span>
                                        </td>
                                        <td>{result?.createdAt ? new Date(result.createdAt).toLocaleDateString() : "NA"}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Snapshots Modal */}
            {showSnapshots && (
                <div style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    background: "rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 1000
                }}
                    onClick={() => setShowSnapshots(false)}
                >
                    <div
                        style={{
                            background: "#fff",
                            padding: 30,
                            borderRadius: 16,
                            maxWidth: 900,
                            maxHeight: "80vh",
                            overflowY: "auto",
                            boxShadow: "0 0 30px #0002"
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        <h4 className="mb-3"><i className="bi bi-camera me-2"></i>Snapshots</h4>
                        {snapshotLoading ? (
                            <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
                        ) : snapshots.length === 0 ? (
                            <div className="text-muted">No snapshots found.</div>
                        ) : (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                                {snapshots.map((snap, idx) => (
                                    <img
                                        key={idx}
                                        src={snap.image}
                                        alt={`Snapshot ${idx + 1}`}
                                        style={{
                                            width: 140,
                                            height: 110,
                                            objectFit: "cover",
                                            border: "2px solid #dee2e6",
                                            borderRadius: 8,
                                            cursor: "pointer",
                                            transition: "transform 0.2s",
                                        }}
                                        onClick={() => setSelectedImage(snap.image)}
                                    />
                                ))}
                            </div>
                        )}
                        <button className="btn btn-outline-secondary mt-4" onClick={() => setShowSnapshots(false)}>
                            <i className="bi bi-x-lg me-1"></i>Close
                        </button>
                    </div>
                </div>
            )}

            {/* Fullscreen Image Modal */}
            {selectedImage && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.85)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 2000
                    }}
                    onClick={() => setSelectedImage(null)}
                >
                    <img
                        src={selectedImage}
                        alt="Fullscreen Snapshot"
                        style={{ maxWidth: "90vw", maxHeight: "90vh", borderRadius: 12, boxShadow: "0 0 30px #000" }}
                        onClick={e => e.stopPropagation()}
                    />
                    <button
                        className="btn btn-light"
                        style={{ position: "absolute", top: 30, right: 40, fontSize: 28, fontWeight: "bold", borderRadius: "50%" }}
                        onClick={() => setSelectedImage(null)}
                    >
                        &times;
                    </button>
                </div>
            )}
        </div>
    );
};

export default StudentDetails; 