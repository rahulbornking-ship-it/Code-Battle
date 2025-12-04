import axios from 'axios';

const API_BASE = `${process.env.REACT_APP_BACKEND_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Problems
export const getProblems = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await axios.get(`${API_BASE}/problems?${params}`);
  return response.data;
};

export const getProblem = async (problemId) => {
  const response = await axios.get(`${API_BASE}/problems/${problemId}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const createProblem = async (problemData) => {
  const response = await axios.post(`${API_BASE}/problems`, problemData, {
    headers: getAuthHeader()
  });
  return response.data;
};

// Contests
export const getContests = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await axios.get(`${API_BASE}/contests?${params}`);
  return response.data;
};

export const getContest = async (contestId) => {
  const response = await axios.get(`${API_BASE}/contests/${contestId}`);
  return response.data;
};

export const createContest = async (contestData) => {
  const response = await axios.post(`${API_BASE}/contests`, contestData, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const registerContest = async (contestId) => {
  const response = await axios.post(
    `${API_BASE}/contests/register`,
    { contest_id: contestId },
    { headers: getAuthHeader() }
  );
  return response.data;
};

export const getLeaderboard = async (contestId) => {
  const response = await axios.get(`${API_BASE}/contests/${contestId}/leaderboard`);
  return response.data;
};

// Submissions
export const submitCode = async (submissionData) => {
  const response = await axios.post(`${API_BASE}/submissions`, submissionData, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const getSubmissions = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await axios.get(`${API_BASE}/submissions?${params}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const getSubmission = async (submissionId) => {
  const response = await axios.get(`${API_BASE}/submissions/${submissionId}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

// Users
export const getUserProfile = async (userId) => {
  const response = await axios.get(`${API_BASE}/users/${userId}`);
  return response.data;
};

export const getUserSubmissions = async (userId) => {
  const response = await axios.get(`${API_BASE}/users/${userId}/submissions`);
  return response.data;
};

// Discussions
export const getDiscussions = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await axios.get(`${API_BASE}/discussions?${params}`);
  return response.data;
};

export const createDiscussion = async (discussionData) => {
  const response = await axios.post(`${API_BASE}/discussions`, discussionData, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const upvoteDiscussion = async (discussionId) => {
  const response = await axios.post(
    `${API_BASE}/discussions/${discussionId}/upvote`,
    {},
    { headers: getAuthHeader() }
  );
  return response.data;
};

// Seasons
export const getSeasons = async () => {
  const response = await axios.get(`${API_BASE}/seasons`);
  return response.data;
};

export const getSeason = async (seasonId) => {
  const response = await axios.get(`${API_BASE}/seasons/${seasonId}`);
  return response.data;
};
