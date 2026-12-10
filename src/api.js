// API client - connects to mock backend (ready to swap for real FastAPI)
// In production, change API_BASE to your FastAPI server URL

const API_BASE = '/api';

// Upload a single image
export async function uploadImage(blob, submissionId, angleKey) {
  const formData = new FormData();
  formData.append('file', blob, `${angleKey}.jpg`);
  formData.append('submission_id', submissionId);
  formData.append('angle', angleKey);
  
  const response = await fetch(`${API_BASE}/upload-image`, {
    method: 'POST',
    body: formData
  });
  
  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`);
  }
  
  return response.json();
}

// Upload voice recording
export async function uploadVoice(blob, submissionId) {
  const formData = new FormData();
  formData.append('file', blob, 'voice.webm');
  formData.append('submission_id', submissionId);
  
  const response = await fetch(`${API_BASE}/upload-voice`, {
    method: 'POST',
    body: formData
  });
  
  if (!response.ok) {
    throw new Error(`Voice upload failed: ${response.status}`);
  }
  
  return response.json();
}

// Submit product details
export async function submitProduct(submission) {
  const response = await fetch(`${API_BASE}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submission)
  });
  
  if (!response.ok) {
    throw new Error(`Submission failed: ${response.status}`);
  }
  
  return response.json();
}

// Check if server is reachable (for queue retry)
export async function checkConnection() {
  try {
    const response = await fetch(`${API_BASE}/health`, { 
      method: 'GET',
      cache: 'no-store'
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Full upload flow with progress callback
export async function uploadSubmission(submission, onProgress) {
  const { id, photos, voice, dimensions } = submission;
  const totalSteps = Object.keys(photos).length + (voice ? 1 : 0) + 1;
  let completed = 0;
  
  // Upload each photo
  for (const [angle, blob] of Object.entries(photos)) {
    await uploadImage(blob, id, angle);
    completed++;
    onProgress?.(Math.round((completed / totalSteps) * 100));
  }
  
  // Upload voice if present
  if (voice) {
    await uploadVoice(voice, id);
    completed++;
    onProgress?.(Math.round((completed / totalSteps) * 100));
  }
  
  // Submit product details
  const result = await submitProduct({
    id,
    dimensions: dimensions || null,
    photoAngles: Object.keys(photos),
    hasVoice: !!voice,
    submittedAt: new Date().toISOString()
  });
  
  onProgress?.(100);
  return result;
}
