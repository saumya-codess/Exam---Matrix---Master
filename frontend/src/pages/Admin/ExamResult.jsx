import React from 'react';

const ExamResult = ({ result = {}, onRestart, onReturn, isSaving }) => {  
  const { 
    score = 0,  
    totalQuestions = 0, 
    savedAnswers = [], 
    answers = [], // fallback
    attempts = [], 
    timeSpent = 0, 
    totalTime = 0,
    status = 'completed',
    terminationReason = null, 
    isNormalCompletion = true,
    exam = { questions: [] }
  } = result;

  // Use savedAnswers if available, otherwise answers
  const userAnswers = (savedAnswers && savedAnswers.length) ? savedAnswers : answers;

  // Defensive: If exam.questions is missing, fallback to score
  let correctAnswers = 0;
  if (exam.questions && exam.questions.length && userAnswers && userAnswers.length) {
    correctAnswers = userAnswers.filter((answer, index) => 
      (attempts[index] || attempts.length === 0) && answer === exam.questions[index]?.correct
    ).length;
  } else {
    correctAnswers = score;
  }

  const attemptedQuestions = attempts && attempts.length ? attempts.filter(a => a).length : userAnswers.filter(a => a !== null && a !== undefined).length;
  const wrongAnswers = attemptedQuestions - correctAnswers;
  const skipped = totalQuestions - attemptedQuestions;

  // Use correctAnswers for all percentage and bar calculations
  const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const accuracy = attemptedQuestions > 0 ? Math.round((correctAnswers / attemptedQuestions) * 100) : 0;

  // Debug log for troubleshooting
  console.log('userAnswers:', userAnswers);
  console.log('exam.questions:', exam.questions);

  const questionResults = (exam.questions || []).map((question, index) => ({
    question: question.question,
    userAnswer: userAnswers && userAnswers[index] != null ? userAnswers[index] : 'Not Attempted',
    correctAnswer: question.correct,
    isCorrect: userAnswers && userAnswers[index] === question.correct,
    attempted: attempts[index]
  }));

  const progressVariant = (value) => {
    if (value >= 70) return 'bg-success';
    if (value >= 50) return 'bg-warning';
    return 'bg-danger';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (isSaving) {
    return (
      <div className="container mt-4">
        <div className="card">
          <div className="card-body text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Saving your results...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="card mb-4">
        <div className={`card-header ${status === 'failed' ? 'bg-danger' : 'bg-primary'} text-white`}>
          <h2 className="mb-0">Exam Results: {exam.name}</h2>
        </div>
        <div className="card-body">
          {status === 'failed' && (
            <div className="alert alert-danger mb-4">
              <h4 className="alert-heading">Exam Terminated</h4>
              <p className="mb-0">{terminationReason}</p>
            </div>
          )}

          <div className="row mb-4">
            <div className="col-md-6">
              <h4>Summary</h4>
              <ul className="list-group list-group-flush">
                <li className="list-group-item">
                  <strong>Total Questions:</strong> {totalQuestions}
                </li>
                <li className="list-group-item">
                  <strong>Attempted:</strong> {attemptedQuestions}
                </li>
                <li className="list-group-item text-success">
                  <strong>Correct Answers:</strong> {correctAnswers}
                </li>
                <li className="list-group-item text-danger">
                  <strong>Wrong Answers:</strong> {wrongAnswers}
                </li>
                <li className="list-group-item">
                  <strong>Skipped:</strong> {skipped}
                </li>
                <li className="list-group-item">
                  <strong>Time Spent:</strong> {formatTime(timeSpent)} / {formatTime(totalTime)}
                </li>
              </ul>
            </div>

            <div className="col-md-6">
              <h4>Performance Metrics</h4>
              <div className="mb-3">
                <h5>Score</h5>
                <div className="progress">
                  <div
                    className={`progress-bar ${progressVariant(percentage)}`}
                    role="progressbar"
                    style={{ width: `${percentage}%` }}
                    aria-valuenow={percentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    {percentage}%
                  </div>
                </div>
                <small className="text-muted">({score} out of {totalQuestions} questions)</small>
              </div>
              <div className="mb-3">
                <h5>Accuracy</h5>
                <div className="progress">
                  <div
                    className={`progress-bar ${progressVariant(accuracy)}`}
                    role="progressbar"
                    style={{ width: `${accuracy}%` }}
                    aria-valuenow={accuracy}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    {accuracy}%
                  </div>
                </div>
                <small className="text-muted">(Correct answers from attempted questions)</small>
              </div>
            </div>
          </div>

          <h4>Question Details</h4>
          <ul className="list-group mb-4">
            {questionResults.map((qr, index) => (
              <li
                key={index}
                className={`list-group-item ${qr.attempted ? (qr.isCorrect ? 'list-group-item-success' : 'list-group-item-danger') : ''}`}
              >
                <div className="d-flex justify-content-between">
                  <strong>Q{index + 1}: {qr.question}</strong>
                  <span>
                    {!qr.attempted ? (
                      <span className="text-muted">Skipped</span>
                    ) : qr.isCorrect ? (
                      <span className="text-success">✓ Correct</span>
                    ) : (
                      <span className="text-danger">✗ Wrong</span>
                    )}
                  </span>
                </div>
                {qr.attempted && (
                  <div className="mt-2">
                    <p className="mb-1"><strong>Your answer:</strong> {qr.userAnswer}</p>
                    {!qr.isCorrect && (
                      <p className="mb-0"><strong>Correct answer:</strong> {qr.correctAnswer}</p>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <div className="d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={onReturn}>
              Back to Exams
            </button>
            <div>
              <button className="btn btn-outline-primary me-2" onClick={() => window.print()}>
                Print Results
              </button>
              {status !== 'failed' && (
                <button className="btn btn-primary" onClick={onRestart}>
                  Retake Exam
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamResult;